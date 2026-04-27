import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { MoodCheckin } from "@/types/database";

// Mood score → label mapping (schema stores 1-5 integers)
export const MOOD_LABELS: Record<number, string> = {
  1: "awful",
  2: "bad",
  3: "okay",
  4: "good",
  5: "great",
};

export type MoodLabel = "awful" | "bad" | "okay" | "good" | "great";

export type DayCheckin = {
  date: string;        // 'YYYY-MM-DD'
  dayOfWeek: string;   // 'Mon', 'Tue', …
  score: number | null;
  mood: MoodLabel | null;
};

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

function toDateString(date: Date): string {
  return date.toISOString().split("T")[0];
}

// ─────────────────────────────────────────────────────────────────────────────

export function useMoodCheckins() {
  const [checkins, setCheckins] = useState<MoodCheckin[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const fetchCheckins = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const since = new Date();
    since.setDate(since.getDate() - 30);

    const { data, error: err } = await supabase
      .from("mood_checkins")
      .select("*")
      .eq("user_id", userId)
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false });

    if (err) setError(err.message);
    else setCheckins(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchCheckins(); }, [fetchCheckins]);

  // ── addCheckin ─────────────────────────────────────────────────────────────
  // Inserts a new check-in. `mood` is a 1-5 integer; `energy` is 1-10.
  const addCheckin = useCallback(async (args: {
    mood: number;
    energy: number;
    note?: string;
    tags?: string[];
  }): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase.from("mood_checkins").insert({
      user_id: userId,
      mood:    args.mood,
      energy:  args.energy,
      note:    args.note   ?? "",
      tags:    args.tags   ?? [],
    });

    if (err) { setError(err.message); return false; }
    await fetchCheckins();
    return true;
  }, [fetchCheckins]);

  // ── getWeeklyAverage ───────────────────────────────────────────────────────
  // Returns the average mood score (1-5) across the last 7 days, or null
  // if there are no check-ins in that window.
  const getWeeklyAverage = useCallback((): number | null => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const recent = checkins.filter(c => new Date(c.created_at) >= cutoff);
    if (!recent.length) return null;
    const sum = recent.reduce((acc, c) => acc + c.mood, 0);
    return Math.round((sum / recent.length) * 10) / 10;
  }, [checkins]);

  // ── getStreak ──────────────────────────────────────────────────────────────
  // Counts consecutive calendar days (backwards from today) that each have
  // at least one check-in. Returns 0 if today has no check-in.
  const getStreak = useCallback((): number => {
    const activeDays = new Set(
      checkins.map(c => toDateString(new Date(c.created_at)))
    );
    let streak = 0;
    const cursor = new Date();
    while (activeDays.has(toDateString(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [checkins]);

  // ── getBestDay ─────────────────────────────────────────────────────────────
  // Returns the highest-scored check-in from the last 7 days, or null.
  const getBestDay = useCallback((): {
    date: string;
    mood: MoodLabel;
    score: number;
  } | null => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const recent = checkins.filter(c => new Date(c.created_at) >= cutoff);
    if (!recent.length) return null;
    const best = recent.reduce((a, b) => (b.mood > a.mood ? b : a));
    return {
      date:  toDateString(new Date(best.created_at)),
      mood:  (MOOD_LABELS[best.mood] ?? "okay") as MoodLabel,
      score: best.mood,
    };
  }, [checkins]);

  // ── getCheckinsForLast7Days ────────────────────────────────────────────────
  // Returns an array of 7 entries (oldest → today). Days with no check-in
  // have score: null and mood: null. When a day has multiple check-ins the
  // most recent one wins.
  const getCheckinsForLast7Days = useCallback((): DayCheckin[] => {
    const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Index check-ins by date string, keeping only the latest per day
    const byDate = new Map<string, MoodCheckin>();
    for (const c of checkins) {
      const d = toDateString(new Date(c.created_at));
      const existing = byDate.get(d);
      if (!existing || c.created_at > existing.created_at) byDate.set(d, c);
    }

    const days: DayCheckin[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = toDateString(date);
      const entry = byDate.get(key) ?? null;
      days.push({
        date:      key,
        dayOfWeek: DAY_NAMES[date.getDay()],
        score:     entry?.mood ?? null,
        mood:      entry ? (MOOD_LABELS[entry.mood] as MoodLabel) : null,
      });
    }
    return days;
  }, [checkins]);

  return {
    checkins,
    loading,
    error,
    refetch:                fetchCheckins,
    addCheckin,
    getWeeklyAverage,
    getStreak,
    getBestDay,
    getCheckinsForLast7Days,
  };
}
