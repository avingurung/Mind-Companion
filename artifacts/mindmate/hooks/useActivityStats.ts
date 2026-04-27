import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import type { ActivitySession } from "@/types/database";

export type TypeStats = { count: number; totalMinutes: number };

export type ActivityStatsResult = {
  totalSessions:  number;
  totalMinutes:   number;
  sessionsByType: Record<"breathing" | "body_scan" | "relaxation", TypeStats>;
  currentStreak:  number;
};

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

function toLocalDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Pure function — runs in useMemo, no side effects.
function computeStats(sessions: ActivitySession[]): ActivityStatsResult {
  const byType: Record<"breathing" | "body_scan" | "relaxation", TypeStats> = {
    breathing:  { count: 0, totalMinutes: 0 },
    body_scan:  { count: 0, totalMinutes: 0 },
    relaxation: { count: 0, totalMinutes: 0 },
  };

  let totalSeconds = 0;

  for (const s of sessions) {
    totalSeconds += s.duration_seconds;
    if (s.activity_type === "breathing" || s.activity_type === "body_scan" || s.activity_type === "relaxation") {
      byType[s.activity_type].count++;
      byType[s.activity_type].totalMinutes += Math.round(s.duration_seconds / 60);
    }
  }

  // Only completed sessions count toward streak. Use local calendar date so a
  // session at 11 PM doesn't land on tomorrow's UTC date.
  const completedDays = new Set(
    sessions
      .filter((s) => s.completed_at !== null)
      .map((s) => toLocalDateStr(new Date(s.completed_at!))),
  );

  let streak = 0;
  const cursor = new Date();
  while (completedDays.has(toLocalDateStr(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    totalSessions:  sessions.length,
    totalMinutes:   Math.round(totalSeconds / 60), // sum first, round once — avoids cumulative rounding error
    sessionsByType: byType,
    currentStreak:  streak,
  };
}

export function useActivityStats() {
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("activity_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (err) setError(err.message);
    else setSessions(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const stats = useMemo(() => computeStats(sessions), [sessions]);

  return {
    ...stats,
    loading,
    error,
    refetch: fetchSessions,
  };
}
