import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useMoodStore, MoodEntry } from "@/context/MoodContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Mood config ──────────────────────────────────────────────────────────────
const MOODS = [
  { emoji: "😔", label: "Sad", value: 1, color: "#6B7DB3" },
  { emoji: "😰", label: "Anxious", value: 2, color: "#F59E0B" },
  { emoji: "😐", label: "Okay", value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good", value: 4, color: "#7C3AED" },
  { emoji: "🤩", label: "Amazing", value: 5, color: "#6C63FF" },
];

function getMoodData(value: number) {
  return MOODS.find((m) => m.value === value) ?? MOODS[2];
}

// ─── Bar chart constants ──────────────────────────────────────────────────────
const BAR_MAX_H = 100;
const BAR_MIN_H = 6;
const CHART_DAYS = 7;

// ─── Day slot type ────────────────────────────────────────────────────────────
type DaySlot = {
  label: string;       // "Mon"
  dateStr: string;     // "Apr 19"
  entry: MoodEntry | null;
};

// ─── Data helpers ─────────────────────────────────────────────────────────────
function getLast7Days(history: MoodEntry[]): DaySlot[] {
  const slots: DaySlot[] = [];
  const today = new Date();

  for (let i = CHART_DAYS - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = d.toDateString();

    // Most recent entry for this calendar day
    const entry =
      [...history]
        .reverse()
        .find((e) => new Date(e.date).toDateString() === dateKey) ?? null;

    slots.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      dateStr: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      entry,
    });
  }
  return slots;
}

function calcStreak(history: MoodEntry[]): number {
  if (history.length === 0) return 0;
  const checkedDays = new Set(
    history.map((e) => new Date(e.date).toDateString())
  );
  let streak = 0;
  const today = new Date();
  let cursor = new Date(today);

  while (checkedDays.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function calcStats(slots: DaySlot[], history: MoodEntry[]) {
  const weekEntries = slots.filter((s) => s.entry !== null).map((s) => s.entry!);
  const avg =
    weekEntries.length > 0
      ? weekEntries.reduce((sum, e) => sum + e.mood, 0) / weekEntries.length
      : 0;

  let bestSlot: DaySlot | null = null;
  for (const s of slots) {
    if (!s.entry) continue;
    if (!bestSlot || s.entry.mood > bestSlot.entry!.mood) bestSlot = s;
  }

  return {
    avgMood: avg,
    bestDay: bestSlot,
    totalCheckIns: history.length,
    weekCheckIns: weekEntries.length,
  };
}

// ─── Animated bar ─────────────────────────────────────────────────────────────
function AnimatedBar({ slot, index }: { slot: DaySlot; index: number }) {
  const colors = useColors();
  const hasEntry = slot.entry !== null;
  const moodVal = slot.entry?.mood ?? 0;
  const moodData = hasEntry ? getMoodData(moodVal) : null;

  const barH = hasEntry
    ? BAR_MIN_H + ((moodVal - 1) / 4) * (BAR_MAX_H - BAR_MIN_H)
    : BAR_MIN_H;

  const heightAnim = useSharedValue(0);

  useEffect(() => {
    heightAnim.value = withDelay(
      index * 80,
      withTiming(barH, { duration: 550, easing: Easing.out(Easing.cubic) })
    );
  }, [barH]);

  const barStyle = useAnimatedStyle(() => ({
    height: heightAnim.value,
  }));

  const isToday = index === CHART_DAYS - 1;

  return (
    <View style={styles.barCol}>
      {/* Emoji above bar */}
      <Text style={styles.barEmoji}>
        {hasEntry ? moodData!.emoji : "·"}
      </Text>

      {/* Bar */}
      <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            barStyle,
            styles.bar,
            {
              backgroundColor: hasEntry
                ? moodData!.color
                : colors.border,
            },
          ]}
        />
      </View>

      {/* Day label */}
      <Text
        style={[
          styles.barDayLabel,
          {
            color: isToday ? "#6C63FF" : colors.mutedForeground,
            fontWeight: isToday ? "700" : "400",
          },
        ]}
      >
        {slot.label}
      </Text>
      {isToday && <View style={styles.todayDot} />}
    </View>
  );
}

// ─── Simple fade-in hook ──────────────────────────────────────────────────────
function useFadeIn(delay = 0) {
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
  }, []);
  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  delay,
}: {
  icon: string;
  label: string;
  value: string;
  sub?: string;
  color: string;
  delay: number;
}) {
  const fadeStyle = useFadeIn(delay);
  return (
    <Animated.View
      style={[styles.statCard, { backgroundColor: color + "15", borderColor: color + "30" }, fadeStyle]}
    >
      <View style={[styles.statIconBg, { backgroundColor: color + "22" }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </Animated.View>
  );
}

// ─── Entry row ────────────────────────────────────────────────────────────────
function EntryRow({ entry, index }: { entry: MoodEntry; index: number }) {
  const moodData = getMoodData(entry.mood);
  const date = new Date(entry.date);
  const dateLabel = date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeLabel = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const fadeStyle = useFadeIn(index * 50);

  return (
    <Animated.View
      style={[styles.entryRow, { borderColor: moodData.color + "30" }, fadeStyle]}
    >
      {/* Left accent */}
      <View style={[styles.entryAccent, { backgroundColor: moodData.color }]} />

      {/* Emoji badge */}
      <View style={[styles.entryEmojiBg, { backgroundColor: moodData.color + "18" }]}>
        <Text style={styles.entryEmoji}>{moodData.emoji}</Text>
      </View>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <View style={styles.entryTopRow}>
          <Text style={[styles.entryMoodLabel, { color: moodData.color }]}>
            {moodData.label}
          </Text>
          <Text style={styles.entryDate}>{dateLabel}</Text>
        </View>
        <View style={styles.entryBottomRow}>
          {entry.energy ? (
            <View style={styles.energyRow}>
              <Feather name="zap" size={11} color="#A78BFA" />
              <Text style={styles.energyText}>Energy {entry.energy}/10</Text>
            </View>
          ) : null}
          {entry.note ? (
            <Text style={styles.entryNote} numberOfLines={1}>
              {entry.note}
            </Text>
          ) : null}
          <Text style={styles.entryTime}>{timeLabel}</Text>
        </View>
        {entry.tags?.length > 0 && (
          <View style={styles.tagRow}>
            {entry.tags.slice(0, 3).map((t) => (
              <View key={t} style={styles.entryTagPill}>
                <Text style={styles.entryTagText}>{t}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function MoodScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history } = useMoodStore();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const slots = useMemo(() => getLast7Days(history), [history]);
  const streak = useMemo(() => calcStreak(history), [history]);
  const stats = useMemo(() => calcStats(slots, history), [slots, history]);

  const avgMoodData = stats.avgMood > 0 ? getMoodData(Math.round(stats.avgMood)) : null;
  const avgLabel = stats.avgMood > 0 ? stats.avgMood.toFixed(1) : "—";

  const sortedHistory = useMemo(
    () => [...history].reverse(),
    [history]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          { paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Purple header ─────────────────────────────────────────────────── */}
        <LinearGradient
          colors={["#6C63FF", "#9B8FFF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPadding + 10 }]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>Your Mood Journey</Text>
              <Text style={styles.headerSubtitle}>
                {history.length === 0
                  ? "Start checking in to see your patterns"
                  : `${history.length} check-in${history.length !== 1 ? "s" : ""} logged`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.checkInBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push("/checkin");
              }}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={16} color="#6C63FF" />
              <Text style={styles.checkInBtnText}>Check In</Text>
            </TouchableOpacity>
          </View>

          {/* Streak banner */}
          {streak > 0 && (
            <View style={styles.streakBanner}>
              <Text style={styles.streakFire}>🔥</Text>
              <Text style={styles.streakText}>
                {streak} day streak — keep it going!
              </Text>
            </View>
          )}
        </LinearGradient>

        <View style={styles.body}>
          {/* ── Summary stats ──────────────────────────────────────────────── */}
          <View style={styles.statsRow}>
            <StatCard
              icon="bar-chart-2"
              label="Avg Mood"
              value={avgMoodData ? `${avgLabel} ${avgMoodData.emoji}` : "—"}
              sub="This week"
              color="#6C63FF"
              delay={0}
            />
            <StatCard
              icon="sun"
              label="Best Day"
              value={
                stats.bestDay
                  ? `${getMoodData(stats.bestDay.entry!.mood).emoji} ${stats.bestDay.label}`
                  : "—"
              }
              sub={stats.bestDay ? stats.bestDay.dateStr : "No data yet"}
              color="#7C3AED"
              delay={80}
            />
            <StatCard
              icon="check-circle"
              label="Total"
              value={String(stats.totalCheckIns)}
              sub="Check-ins"
              color="#A78BFA"
              delay={160}
            />
          </View>

          {/* ── Weekly bar chart ───────────────────────────────────────────── */}
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.chartHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Last 7 Days
              </Text>
              <Text style={[styles.chartSubtitle, { color: colors.mutedForeground }]}>
                {stats.weekCheckIns}/{CHART_DAYS} days logged
              </Text>
            </View>

            {/* Y-axis mood labels */}
            <View style={styles.chartArea}>
              <View style={styles.yAxis}>
                {[5, 4, 3, 2, 1].map((v) => (
                  <Text key={v} style={[styles.yLabel, { color: colors.mutedForeground }]}>
                    {getMoodData(v).emoji}
                  </Text>
                ))}
              </View>

              {/* Bars */}
              <View style={styles.barsRow}>
                {slots.map((slot, i) => (
                  <AnimatedBar key={slot.label + i} slot={slot} index={i} />
                ))}
              </View>
            </View>

            {/* Legend */}
            <View style={styles.legend}>
              {MOODS.map((m) => (
                <View key={m.value} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: m.color }]} />
                  <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
                    {m.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Streak card ────────────────────────────────────────────────── */}
          {streak > 0 && (
            <View style={styles.streakCard}>
              <LinearGradient
                colors={["#6C63FF", "#A78BFA"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.streakGradient}
              >
                <View style={styles.streakLeft}>
                  <Text style={styles.streakBigFire}>🔥</Text>
                  <View>
                    <Text style={styles.streakBigNum}>{streak} Day Streak</Text>
                    <Text style={styles.streakBigSub}>
                      {streak === 1
                        ? "Great start! Come back tomorrow."
                        : streak < 7
                        ? `${7 - streak} more days to reach a week!`
                        : "Incredible consistency. Keep it up!"}
                    </Text>
                  </View>
                </View>
                <View style={styles.streakRings}>
                  {[...Array(Math.min(streak, 7))].map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.streakRing,
                        { backgroundColor: "rgba(255,255,255,0.3)" },
                      ]}
                    />
                  ))}
                </View>
              </LinearGradient>
            </View>
          )}

          {/* ── Past entries ───────────────────────────────────────────────── */}
          {sortedHistory.length > 0 ? (
            <View>
              <View style={styles.entriesHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Past Entries
                </Text>
                <Text style={[styles.entriesCount, { color: colors.mutedForeground }]}>
                  {sortedHistory.length} total
                </Text>
              </View>
              {sortedHistory.map((entry, i) => (
                <EntryRow key={entry.id} entry={entry} index={i} />
              ))}
            </View>
          ) : (
            <View
              style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={styles.emptyEmoji}>📊</Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                No entries yet
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                Tap "Check In" to log your first mood and start seeing your patterns here.
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push("/checkin");
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyBtnText}>Log my first mood</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 3,
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
  },
  checkInBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  checkInBtnText: {
    color: "#6C63FF",
    fontWeight: "700",
    fontSize: 13,
  },
  streakBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  streakFire: {
    fontSize: 18,
  },
  streakText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#9B92C4",
    textAlign: "center",
  },
  statSub: {
    fontSize: 10,
    color: "#B8B0E8",
    textAlign: "center",
  },
  chartCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  chartSubtitle: {
    fontSize: 12,
  },
  chartArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: BAR_MAX_H + 40,
  },
  yAxis: {
    justifyContent: "space-between",
    height: BAR_MAX_H,
    paddingRight: 8,
  },
  yLabel: {
    fontSize: 13,
    lineHeight: 20,
  },
  barsRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: BAR_MAX_H + 40,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    height: BAR_MAX_H + 40,
  },
  barEmoji: {
    fontSize: 14,
    height: 20,
    textAlign: "center",
  },
  barTrack: {
    width: 20,
    height: BAR_MAX_H,
    borderRadius: 10,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: 10,
  },
  barDayLabel: {
    fontSize: 10,
    textAlign: "center",
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#6C63FF",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
  },
  streakCard: {
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 16,
  },
  streakGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  streakLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  streakBigFire: {
    fontSize: 32,
  },
  streakBigNum: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  streakBigSub: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    maxWidth: 180,
  },
  streakRings: {
    flexDirection: "row",
    gap: 4,
  },
  streakRing: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  entriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  entriesCount: {
    fontSize: 13,
  },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
    gap: 12,
    paddingRight: 14,
  },
  entryAccent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 0,
  },
  entryEmojiBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  entryEmoji: {
    fontSize: 22,
  },
  entryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 3,
  },
  entryMoodLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  entryDate: {
    fontSize: 12,
    color: "#9B92C4",
  },
  entryBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  energyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  energyText: {
    fontSize: 12,
    color: "#A78BFA",
    fontWeight: "500",
  },
  entryNote: {
    fontSize: 12,
    color: "#9B92C4",
    flex: 1,
  },
  entryTime: {
    fontSize: 11,
    color: "#C4BEE8",
  },
  tagRow: {
    flexDirection: "row",
    gap: 5,
    marginTop: 6,
  },
  entryTagPill: {
    backgroundColor: "#EDE9FF",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  entryTagText: {
    fontSize: 10,
    color: "#6C63FF",
    fontWeight: "500",
  },
  emptyState: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  emptyBtn: {
    backgroundColor: "#6C63FF",
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  emptyBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
