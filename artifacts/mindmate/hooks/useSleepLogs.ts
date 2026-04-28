import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { SleepLog } from "@/types/database";

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

// ── Date helpers ─────────────────────────────────────────────────────────────

// Timezone-safe local date string — avoids UTC-offset bugs from toISOString().
export function toLocalDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Bedtime between 00:00–05:59 means the user went to bed after midnight —
// the sleep belongs to the previous calendar night.
export function resolveLogDate(bedtime: string): string {
  const hour = parseInt(bedtime.split(":")[0], 10);
  const date = new Date();
  if (hour < 6) date.setDate(date.getDate() - 1);
  return toLocalDateStr(date);
}

// Postgres `time` columns come back as "HH:MM:SS". Trim to "HH:MM" for display.
export function trimTime(t: string): string {
  return (t ?? "").slice(0, 5);
}

// ── Pure stat helpers (exported for unit-testing) ─────────────────────────────

export function computeSleepStats(logs: SleepLog[]) {
  const count = logs.length;

  const avgSleep: number | null = count
    ? Math.round(
        (logs.reduce((s, l) => s + Number(l.duration_hours), 0) / count) * 10
      ) / 10
    : null;

  // Best night = highest quality; ties broken by longest duration.
  const bestNight: SleepLog | null = count
    ? logs.reduce((best, l) =>
        l.quality > best.quality ||
        (l.quality === best.quality &&
          Number(l.duration_hours) > Number(best.duration_hours))
          ? l
          : best
      )
    : null;

  const sevenDaysAgo = toLocalDateStr(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  );
  const weekLogs = logs.filter((l) => l.log_date >= sevenDaysAgo);
  const thisWeekAvg: number | null = weekLogs.length
    ? Math.round(
        (weekLogs.reduce((s, l) => s + Number(l.duration_hours), 0) /
          weekLogs.length) *
          10
      ) / 10
    : null;

  // Streak: consecutive nights with a log, going back from today.
  // Today not yet logged → start from yesterday (don't penalise until midnight).
  const streak = (() => {
    const activeDays = new Set(logs.map((l) => l.log_date));
    let n = 0;
    const cursor = new Date();
    if (!activeDays.has(toLocalDateStr(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(toLocalDateStr(cursor))) {
      n++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return n;
  })();

  return { count, avgSleep, bestNight, thisWeekAvg, streak };
}

// ─────────────────────────────────────────────────────────────────────────────

export function useSleepLogs() {
  const [logs,    setLogs]    = useState<SleepLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userId = await getUserId();
    if (!userId) { setLoading(false); return; }

    const { data, error: err } = await supabase
      .from("sleep_logs")
      .select("*")
      .eq("user_id", userId)
      .order("log_date", { ascending: false });

    if (err) setError(err.message);
    else setLogs(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // ── logSleep ───────────────────────────────────────────────────────────────
  // Returns the saved row on success, or null on duplicate-night (unique
  // constraint 23505). Caller can offer to update the existing log instead.
  const logSleep = useCallback(async (args: {
    durationHours: number;
    bedtime:       string;   // 'HH:MM'
    wakeUpTime:    string;   // 'HH:MM'
    quality:       number;
    note?:         string;
  }): Promise<SleepLog | null> => {
    const userId = await getUserId();
    if (!userId) return null;

    // Snapshot the user's current goal so historical accuracy is preserved
    // even if they change their goal later.
    const { data: profileData } = await supabase
      .from("profiles")
      .select("sleep_goal_hours")
      .eq("id", userId)
      .single();
    const goalHours = profileData?.sleep_goal_hours ?? 7;

    const logDate = resolveLogDate(args.bedtime);
    const metGoal = args.durationHours >= goalHours;

    const { data, error: err } = await supabase
      .from("sleep_logs")
      .insert({
        user_id:        userId,
        log_date:       logDate,
        duration_hours: args.durationHours,
        bedtime:        args.bedtime,
        wake_up_time:   args.wakeUpTime,
        quality:        args.quality,
        goal_hours:     goalHours,
        met_goal:       metGoal,
        note:           args.note ?? "",
      })
      .select()
      .single();

    if (err) {
      if (err.code === "23505") return null; // duplicate night — caller handles
      setError(err.message);
      return null;
    }

    await fetchLogs();
    return data;
  }, [fetchLogs]);

  // ── updateLog ──────────────────────────────────────────────────────────────
  // Updates an existing log. goal_hours is NOT changed — the historical
  // snapshot is preserved. met_goal is recomputed from the new duration.
  const updateLog = useCallback(async (
    id: string,
    updates: {
      durationHours?: number;
      bedtime?:       string;
      wakeUpTime?:    string;
      quality?:       number;
      note?:          string;
    },
  ): Promise<SleepLog | null> => {
    const userId = await getUserId();
    if (!userId) return null;

    const existing = logs.find((l) => l.id === id);
    const newDuration =
      updates.durationHours !== undefined
        ? updates.durationHours
        : Number(existing?.duration_hours ?? 0);
    const snapshotGoal = existing?.goal_hours ?? 7;
    const metGoal = newDuration >= snapshotGoal;

    const payload: Record<string, unknown> = { met_goal: metGoal };
    if (updates.durationHours !== undefined) payload.duration_hours = updates.durationHours;
    if (updates.bedtime       !== undefined) payload.bedtime        = updates.bedtime;
    if (updates.wakeUpTime    !== undefined) payload.wake_up_time   = updates.wakeUpTime;
    if (updates.quality       !== undefined) payload.quality        = updates.quality;
    if (updates.note          !== undefined) payload.note           = updates.note;

    const { data, error: err } = await supabase
      .from("sleep_logs")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (err) { setError(err.message); return null; }
    await fetchLogs();
    return data;
  }, [fetchLogs, logs]);

  // ── deleteLog ──────────────────────────────────────────────────────────────
  const deleteLog = useCallback(async (id: string): Promise<boolean> => {
    const userId = await getUserId();
    if (!userId) return false;

    const { error: err } = await supabase
      .from("sleep_logs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (err) { setError(err.message); return false; }
    await fetchLogs();
    return true;
  }, [fetchLogs]);

  // ── Aggregate accessors (all client-side) ──────────────────────────────────

  const getAverageSleep = useCallback((): number | null => {
    if (!logs.length) return null;
    const sum = logs.reduce((s, l) => s + Number(l.duration_hours), 0);
    return Math.round((sum / logs.length) * 10) / 10;
  }, [logs]);

  const getBestNight = useCallback((): {
    date: string; duration: number; quality: number;
  } | null => {
    if (!logs.length) return null;
    const best = logs.reduce((b, l) =>
      l.quality > b.quality ||
      (l.quality === b.quality && Number(l.duration_hours) > Number(b.duration_hours))
        ? l : b
    );
    return { date: best.log_date, duration: Number(best.duration_hours), quality: best.quality };
  }, [logs]);

  const getLoggedCount = useCallback((): number => logs.length, [logs]);

  const getStreak = useCallback((): number => {
    const activeDays = new Set(logs.map((l) => l.log_date));
    let n = 0;
    const cursor = new Date();
    if (!activeDays.has(toLocalDateStr(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(toLocalDateStr(cursor))) {
      n++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return n;
  }, [logs]);

  const getTodaysLog = useCallback((): SleepLog | null => {
    const today = toLocalDateStr(new Date());
    return logs.find((l) => l.log_date === today) ?? null;
  }, [logs]);

  const getThisWeekAverage = useCallback((): number | null => {
    const cutoff = toLocalDateStr(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const week = logs.filter((l) => l.log_date >= cutoff);
    if (!week.length) return null;
    const sum = week.reduce((s, l) => s + Number(l.duration_hours), 0);
    return Math.round((sum / week.length) * 10) / 10;
  }, [logs]);

  const getMetGoalCount = useCallback((lastNDays?: number): number => {
    if (lastNDays === undefined) return logs.filter((l) => l.met_goal).length;
    const cutoff = toLocalDateStr(
      new Date(Date.now() - lastNDays * 24 * 60 * 60 * 1000)
    );
    return logs.filter((l) => l.log_date >= cutoff && l.met_goal).length;
  }, [logs]);

  return {
    logs,
    loading,
    error,
    refetch: fetchLogs,
    logSleep,
    updateLog,
    deleteLog,
    getAverageSleep,
    getBestNight,
    getLoggedCount,
    getStreak,
    getTodaysLog,
    getThisWeekAverage,
    getMetGoalCount,
  };
}
