import { useState, useMemo, useCallback } from "react";
import { useMoodCheckins } from "./useMoodCheckins";
import { useActivityStats } from "./useActivityStats";
import { useSleepLogs } from "./useSleepLogs";
import { useGratitudeEntries } from "./useGratitudeEntries";

export type NotifType = "reminder" | "insight" | "streak" | "tip" | "achievement";

export type AppNotification = {
  id:      string;
  type:    NotifType;
  title:   string;
  message: string;
  time:    string;
  read:    boolean;
  icon:    string;
  color:   string;
  action?: string;
};

function toLocalDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function relativeDate(dateStr: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + "T00:00:00").getTime()) / 86_400_000
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7)  return `${diffDays} days ago`;
  return `${Math.floor(diffDays / 7)} week${diffDays >= 14 ? "s" : ""} ago`;
}

// ─── Core generator — pure function so it's easy to test ─────────────────────
function generate(args: {
  checkins:      ReturnType<typeof useMoodCheckins>["checkins"];
  streak:        number;
  weeklyAvg:     number | null;
  sleepLogs:     ReturnType<typeof useSleepLogs>["logs"];
  gratEntries:   ReturnType<typeof useGratitudeEntries>["entries"];
  totalSessions: number;
}): AppNotification[] {
  const today = toLocalDate(new Date());
  const items: AppNotification[] = [];

  // 1. Daily check-in reminder — shown unread if user hasn't checked in today
  const checkedInToday = args.checkins.some(
    (c) => toLocalDate(new Date(c.created_at)) === today
  );
  items.push({
    id:      "checkin-today",
    type:    "reminder",
    title:   checkedInToday ? "Check-in Done ✓" : "Daily Check-in",
    message: checkedInToday
      ? "Great job logging your mood today. See you again tomorrow!"
      : "How are you feeling today? Take 30 seconds to log your mood.",
    time:    "Today",
    read:    checkedInToday,
    icon:    "heart",
    color:   "#6C63FF",
    action:  checkedInToday ? undefined : "Check in now",
  });

  // 2. Mood streak — shown when streak ≥ 2
  if (args.streak >= 2) {
    items.push({
      id:      `streak-${args.streak}`,
      type:    "streak",
      title:   `${args.streak} Day Streak! 🔥`,
      message: args.streak >= 7
        ? `Incredible! ${args.streak} days in a row — you're building a powerful habit!`
        : `You've checked in for ${args.streak} days straight. Keep the momentum going!`,
      time:    "Today",
      read:    false,
      icon:    "zap",
      color:   "#F59E0B",
      action:  "Keep streak",
    });
  }

  // 3. Gratitude reminder — shown unread if no entry today
  const gratitudeToday = args.gratEntries.some((e) => e.entry_date === today);
  if (!gratitudeToday) {
    items.push({
      id:      "gratitude-today",
      type:    "tip",
      title:   "Gratitude Practice",
      message: "Take 3 minutes to write what you're grateful for. Gratitude rewires your brain toward positivity.",
      time:    "Today",
      read:    false,
      icon:    "edit-3",
      color:   "#7C3AED",
      action:  "Start practice",
    });
  }

  // 4. Weekly mood insight
  if (args.weeklyAvg !== null) {
    const trend = args.weeklyAvg >= 4 ? "great" : args.weeklyAvg >= 3 ? "good" : "tough";
    items.push({
      id:      "weekly-mood-insight",
      type:    "insight",
      title:   "Weekly Mood Insight",
      message: `Your 7-day mood average is ${args.weeklyAvg.toFixed(1)}/5 — a ${trend} week. ${args.weeklyAvg >= 4 ? "Keep it up! 🌟" : "Every check-in helps you spot patterns."}`,
      time:    "This week",
      read:    true,
      icon:    "trending-up",
      color:   "#22C55E",
      action:  "View details",
    });
  }

  // 5. Sleep insight — based on the most recent log
  const lastSleep = args.sleepLogs[0] ?? null;
  if (lastSleep) {
    const hrs = Number(lastSleep.duration_hours);
    items.push({
      id:      `sleep-${lastSleep.id}`,
      type:    "insight",
      title:   lastSleep.met_goal ? "Sleep Goal Met! 🌙" : "Sleep Insight",
      message: lastSleep.met_goal
        ? `You logged ${hrs}h of sleep and hit your goal. Consistent rest keeps your mood steady.`
        : `You logged ${hrs}h last night, just under your goal. Even small improvements in sleep boost mood significantly.`,
      time:    relativeDate(lastSleep.log_date),
      read:    true,
      icon:    "moon",
      color:   "#8B5CF6",
    });
  }

  // 6. Breathing tip — shown when no activity sessions have been logged yet
  if (args.totalSessions === 0) {
    items.push({
      id:      "activity-tip",
      type:    "tip",
      title:   "Try a Breathing Exercise",
      message: "The 4-7-8 technique takes just 2 minutes and is clinically shown to calm your nervous system.",
      time:    "Tip",
      read:    true,
      icon:    "wind",
      color:   "#6C63FF",
      action:  "Try it now",
    });
  }

  return items;
}

// ─────────────────────────────────────────────────────────────────────────────

export function useNotifications() {
  const moodData  = useMoodCheckins();
  const actStats  = useActivityStats();
  const sleepData = useSleepLogs();
  const gratitude = useGratitudeEntries();

  const loading = moodData.loading || actStats.loading || sleepData.loading || gratitude.loading;

  // IDs the user has explicitly read or dismissed this session.
  const [readIds,   setReadIds]   = useState<ReadonlySet<string>>(new Set());
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set());

  const generated = useMemo(() => {
    if (loading) return [];
    return generate({
      checkins:      moodData.checkins,
      streak:        moodData.getStreak(),
      weeklyAvg:     moodData.getWeeklyAverage(),
      sleepLogs:     sleepData.logs,
      gratEntries:   gratitude.entries,
      totalSessions: actStats.totalSessions,
    });
  }, [
    loading,
    moodData.checkins,
    moodData.getStreak,
    moodData.getWeeklyAverage,
    sleepData.logs,
    gratitude.entries,
    actStats.totalSessions,
  ]);

  const notifications = useMemo(
    () =>
      generated
        .filter((n) => !dismissed.has(n.id))
        .map((n) => ({ ...n, read: n.read || readIds.has(n.id) })),
    [generated, dismissed, readIds]
  );

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds(new Set(generated.map((n) => n.id)));
  }, [generated]);

  const dismiss = useCallback((id: string) => {
    setDismissed((prev) => new Set([...prev, id]));
  }, []);

  const clearAll = useCallback(() => {
    setDismissed(new Set(generated.map((n) => n.id)));
  }, [generated]);

  return { notifications, loading, markRead, markAllRead, dismiss, clearAll };
}
