import { useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { ActivitySession, ActivityType } from "@/types/database";

type ActivityStats = Record<ActivityType, { count: number; totalMinutes: number }>;

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export function useActivitySessions() {
  const logBreathingSession = useCallback(async (
    variant: string,
    durationSeconds: number,
    completed: boolean,
  ): Promise<void> => {
    if (durationSeconds === 0) return;
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from("activity_sessions").insert({
      user_id: userId,
      activity_type: "breathing",
      variant,
      duration_seconds: durationSeconds,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    });
    if (error) console.error("[useActivitySessions] logBreathingSession:", error.message);
  }, []);

  const logBodyScanSession = useCallback(async (
    stepsCompleted: number,
    totalSteps: number,
    durationSeconds: number,
    completed: boolean,
  ): Promise<void> => {
    if (durationSeconds === 0) return;
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from("activity_sessions").insert({
      user_id: userId,
      activity_type: "body_scan",
      variant: null,
      duration_seconds: durationSeconds,
      steps_completed: stepsCompleted,
      total_steps: totalSteps,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    });
    if (error) console.error("[useActivitySessions] logBodyScanSession:", error.message);
  }, []);

  const logRelaxationSession = useCallback(async (
    stepsCompleted: number,
    totalSteps: number,
    durationSeconds: number,
    completed: boolean,
  ): Promise<void> => {
    if (durationSeconds === 0) return;
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from("activity_sessions").insert({
      user_id: userId,
      activity_type: "relaxation",
      variant: null,
      duration_seconds: durationSeconds,
      steps_completed: stepsCompleted,
      total_steps: totalSteps,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    });
    if (error) console.error("[useActivitySessions] logRelaxationSession:", error.message);
  }, []);

  const getRecentSessions = useCallback(async (limit = 20): Promise<ActivitySession[]> => {
    const userId = await getUserId();
    if (!userId) return [];
    const { data, error } = await supabase
      .from("activity_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      console.error("[useActivitySessions] getRecentSessions:", error.message);
      return [];
    }
    return data ?? [];
  }, []);

  const getSessionsByType = useCallback(async (activityType: ActivityType): Promise<ActivitySession[]> => {
    const userId = await getUserId();
    if (!userId) return [];
    const { data, error } = await supabase
      .from("activity_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("activity_type", activityType)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[useActivitySessions] getSessionsByType:", error.message);
      return [];
    }
    return data ?? [];
  }, []);

  const getActivityStats = useCallback(async (): Promise<ActivityStats> => {
    const empty = { count: 0, totalMinutes: 0 };
    const userId = await getUserId();
    if (!userId) return { breathing: empty, body_scan: empty, relaxation: empty, meditation: empty };

    const { data, error } = await supabase
      .from("activity_sessions")
      .select("activity_type, duration_seconds")
      .eq("user_id", userId);

    if (error) {
      console.error("[useActivitySessions] getActivityStats:", error.message);
      return { breathing: empty, body_scan: empty, relaxation: empty, meditation: empty };
    }

    const stats: ActivityStats = {
      breathing:  { ...empty },
      body_scan:  { ...empty },
      relaxation: { ...empty },
      meditation: { ...empty },
    };

    for (const row of data ?? []) {
      stats[row.activity_type as ActivityType].count++;
      stats[row.activity_type as ActivityType].totalMinutes += Math.round(row.duration_seconds / 60);
    }

    return stats;
  }, []);

  // Counts consecutive calendar days (up to and including today) that have
  // at least one completed session.
  const getCurrentStreak = useCallback(async (): Promise<number> => {
    const userId = await getUserId();
    if (!userId) return 0;

    const { data, error } = await supabase
      .from("activity_sessions")
      .select("completed_at")
      .eq("user_id", userId)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false });

    if (error || !data?.length) return 0;

    const activeDays = new Set(
      data.map((row) => new Date(row.completed_at!).toDateString()),
    );

    let streak = 0;
    const cursor = new Date();
    while (activeDays.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, []);

  return {
    logBreathingSession,
    logBodyScanSession,
    logRelaxationSession,
    getRecentSessions,
    getSessionsByType,
    getActivityStats,
    getCurrentStreak,
  };
}
