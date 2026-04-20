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
  withSpring,
  Easing,
  FadeInDown,
  FadeInRight,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useMoodStore, MoodEntry } from "@/context/MoodContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MOODS = [
  { emoji: "😔", label: "Sad",     value: 1, color: "#6B7DB3" },
  { emoji: "😰", label: "Anxious", value: 2, color: "#F59E0B" },
  { emoji: "😐", label: "Okay",    value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good",    value: 4, color: "#7C3AED" },
  { emoji: "🤩", label: "Amazing", value: 5, color: "#6C63FF" },
];

function getMoodData(value: number) {
  return MOODS.find((m) => m.value === value) ?? MOODS[2];
}

const BAR_MAX_H = 110;
const BAR_MIN_H  = 6;
const CHART_DAYS = 7;

type DaySlot = { label: string; dateStr: string; entry: MoodEntry | null };

function getLast7Days(history: MoodEntry[]): DaySlot[] {
  const slots: DaySlot[] = [];
  const today = new Date();
  for (let i = CHART_DAYS - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = d.toDateString();
    const entry = [...history].reverse().find((e) => new Date(e.date).toDateString() === dateKey) ?? null;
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
  const checkedDays = new Set(history.map((e) => new Date(e.date).toDateString()));
  let streak = 0;
  const cursor = new Date();
  while (checkedDays.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function calcStats(slots: DaySlot[], history: MoodEntry[]) {
  const weekEntries = slots.filter((s) => s.entry).map((s) => s.entry!);
  const avg = weekEntries.length > 0 ? weekEntries.reduce((sum, e) => sum + e.mood, 0) / weekEntries.length : 0;
  let bestSlot: DaySlot | null = null;
  for (const s of slots) {
    if (!s.entry) continue;
    if (!bestSlot || s.entry.mood > bestSlot.entry!.mood) bestSlot = s;
  }
  return { avgMood: avg, bestDay: bestSlot, totalCheckIns: history.length, weekCheckIns: weekEntries.length };
}

function AnimatedBar({ slot, index }: { slot: DaySlot; index: number }) {
  const colors = useColors();
  const hasEntry = slot.entry !== null;
  const moodVal  = slot.entry?.mood ?? 0;
  const moodData = hasEntry ? getMoodData(moodVal) : null;
  const barH     = hasEntry ? BAR_MIN_H + ((moodVal - 1) / 4) * (BAR_MAX_H - BAR_MIN_H) : BAR_MIN_H;
  const isToday  = index === CHART_DAYS - 1;

  const heightAnim = useSharedValue(0);
  const scaleAnim  = useSharedValue(0.8);

  useEffect(() => {
    heightAnim.value = withDelay(index * 90, withTiming(barH, { duration: 600, easing: Easing.out(Easing.cubic) }));
    scaleAnim.value  = withDelay(index * 90, withSpring(1, { damping: 12 }));
  }, [barH]);

  const barStyle      = useAnimatedStyle(() => ({ height: heightAnim.value }));
  const containerStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleAnim.value }] }));

  return (
    <Animated.View style={[styles.barCol, containerStyle]}>
      <Text style={styles.barEmoji}>{hasEntry ? moodData!.emoji : "·"}</Text>
      <View style={[styles.barTrack, { backgroundColor: colors.border + "60" }]}>
        <Animated.View style={[barStyle, styles.bar, { backgroundColor: hasEntry ? moodData!.color : colors.border }]} />
      </View>
      <Text style={[styles.barDayLabel, { color: isToday ? "#6C63FF" : colors.mutedForeground, fontWeight: isToday ? "800" : "400" }]}>
        {slot.label}
      </Text>
      {isToday && <View style={styles.todayDot} />}
    </Animated.View>
  );
}

function StatCard({ icon, label, value, sub, color, delay }: {
  icon: string; label: string; value: string; sub?: string; color: string; delay: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()} style={[styles.statCard, { borderColor: color + "25" }]}>
      <LinearGradient colors={[color + "20", color + "08"]} style={styles.statCardGradient}>
        <View style={[styles.statIconBg, { backgroundColor: color + "25" }]}>
          <Feather name={icon as any} size={15} color={color} />
        </View>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
        {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
      </LinearGradient>
    </Animated.View>
  );
}

function EntryRow({ entry, index }: { entry: MoodEntry; index: number }) {
  const moodData  = getMoodData(entry.mood);
  const date      = new Date(entry.date);
  const dateLabel = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const timeLabel = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <Animated.View entering={FadeInRight.delay(index * 60).springify()} style={[styles.entryRow, { borderColor: moodData.color + "25" }]}>
      <View style={[styles.entryAccent, { backgroundColor: moodData.color }]} />
      <LinearGradient colors={[moodData.color + "18", moodData.color + "08"]} style={styles.entryEmojiBg}>
        <Text style={styles.entryEmoji}>{moodData.emoji}</Text>
      </LinearGradient>
      <View style={{ flex: 1, paddingVertical: 14, paddingRight: 14 }}>
        <View style={styles.entryTopRow}>
          <Text style={[styles.entryMoodLabel, { color: moodData.color }]}>{moodData.label}</Text>
          <Text style={styles.entryDate}>{dateLabel}</Text>
        </View>
        <View style={styles.entryBottomRow}>
          {entry.energy ? (
            <View style={styles.energyPill}>
              <Feather name="zap" size={10} color="#A78BFA" />
              <Text style={styles.energyText}>Energy {entry.energy}/10</Text>
            </View>
          ) : null}
          {entry.note ? <Text style={styles.entryNote} numberOfLines={1}>{entry.note}</Text> : null}
          <Text style={styles.entryTime}>{timeLabel}</Text>
        </View>
        {entry.tags?.length > 0 && (
          <View style={styles.tagRow}>
            {entry.tags.slice(0, 3).map((t) => (
              <View key={t} style={[styles.entryTagPill, { backgroundColor: moodData.color + "18" }]}>
                <Text style={[styles.entryTagText, { color: moodData.color }]}>{t}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

export default function MoodScreen() {
  const colors        = useColors();
  const insets        = useSafeAreaInsets();
  const { history }   = useMoodStore();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const slots         = useMemo(() => getLast7Days(history), [history]);
  const streak        = useMemo(() => calcStreak(history), [history]);
  const stats         = useMemo(() => calcStats(slots, history), [slots, history]);
  const avgMoodData   = stats.avgMood > 0 ? getMoodData(Math.round(stats.avgMood)) : null;
  const avgLabel      = stats.avgMood > 0 ? stats.avgMood.toFixed(1) : "—";
  const sortedHistory = useMemo(() => [...history].reverse(), [history]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <LinearGradient
          colors={["#4C46C8", "#6C63FF", "#9B8FFF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPadding + 10 }]}
        >
          {/* Decorative circles */}
          <View style={styles.headerDecor1} />
          <View style={styles.headerDecor2} />

          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerEyebrow}>YOUR JOURNEY</Text>
              <Text style={styles.headerTitle}>Mood History</Text>
              <Text style={styles.headerSubtitle}>
                {history.length === 0
                  ? "Start checking in to see patterns"
                  : `${history.length} check-in${history.length !== 1 ? "s" : ""} logged`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.checkInBtn}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/checkin"); }}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={16} color="#6C63FF" />
              <Text style={styles.checkInBtnText}>Check In</Text>
            </TouchableOpacity>
          </View>

          {streak > 0 && (
            <View style={styles.streakBanner}>
              <Text style={styles.streakFire}>🔥</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.streakText}>{streak} day streak!</Text>
                <Text style={styles.streakSub}>Keep the momentum going</Text>
              </View>
              <View style={styles.streakBadge}>
                <Text style={styles.streakBadgeText}>{streak}d</Text>
              </View>
            </View>
          )}
        </LinearGradient>

        <View style={styles.body}>

          {/* Stats */}
          <View style={styles.statsRow}>
            <StatCard icon="bar-chart-2" label="Avg Mood" value={avgMoodData ? `${avgLabel} ${avgMoodData.emoji}` : "—"} sub="This week" color="#6C63FF" delay={0} />
            <StatCard icon="sun" label="Best Day" value={stats.bestDay ? `${getMoodData(stats.bestDay.entry!.mood).emoji} ${stats.bestDay.label}` : "—"} sub={stats.bestDay ? stats.bestDay.dateStr : "No data yet"} color="#7C3AED" delay={80} />
            <StatCard icon="check-circle" label="Total" value={String(stats.totalCheckIns)} sub="Check-ins" color="#A78BFA" delay={160} />
          </View>

          {/* Chart */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Last 7 Days</Text>
                <Text style={[styles.chartSubtitle, { color: colors.mutedForeground }]}>{stats.weekCheckIns}/{CHART_DAYS} days logged</Text>
              </View>
              <View style={[styles.chartBadge, { backgroundColor: "#6C63FF18" }]}>
                <Text style={styles.chartBadgeText}>Weekly</Text>
              </View>
            </View>

            <View style={styles.chartArea}>
              <View style={styles.yAxis}>
                {[5, 4, 3, 2, 1].map((v) => (
                  <Text key={v} style={[styles.yLabel, { color: colors.mutedForeground }]}>{getMoodData(v).emoji}</Text>
                ))}
              </View>
              <View style={styles.barsRow}>
                {slots.map((slot, i) => <AnimatedBar key={slot.label + i} slot={slot} index={i} />)}
              </View>
            </View>

            <View style={styles.legend}>
              {MOODS.map((m) => (
                <View key={m.value} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: m.color }]} />
                  <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{m.label}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Streak card */}
          {streak > 0 && (
            <Animated.View entering={FadeInDown.delay(280).springify()} style={styles.streakCard}>
              <LinearGradient colors={["#1A1040", "#2D1B69"]} style={styles.streakGradient}>
                <View style={styles.streakLeft}>
                  <Text style={styles.streakBigFire}>🔥</Text>
                  <View>
                    <Text style={styles.streakBigNum}>{streak} Day Streak</Text>
                    <Text style={styles.streakBigSub}>
                      {streak === 1 ? "Great start! Come back tomorrow." : streak < 7 ? `${7 - streak} more days to a week!` : "Incredible consistency!"}
                    </Text>
                  </View>
                </View>
                <View style={styles.streakRings}>
                  {[...Array(Math.min(streak, 7))].map((_, i) => (
                    <View key={i} style={[styles.streakRing, { backgroundColor: i < streak ? "#6C63FF" : "rgba(255,255,255,0.15)" }]} />
                  ))}
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Insight card */}
          {stats.weekCheckIns >= 3 && (
            <Animated.View entering={FadeInDown.delay(320).springify()}>
              <LinearGradient colors={["#FFF8E8", "#FFF3D4"]} style={[styles.insightCard, { borderColor: "#FFE0A0" }]}>
                <View style={styles.insightHeader}>
                  <Feather name="trending-up" size={14} color="#B8860B" />
                  <Text style={styles.insightLabel}>Weekly Insight</Text>
                </View>
                <Text style={styles.insightText}>
                  {stats.avgMood >= 4
                    ? `You're having a great week! Your average mood is ${avgLabel} — that's above average. Keep doing what you're doing! 🌟`
                    : stats.avgMood >= 3
                    ? `You've checked in ${stats.weekCheckIns} times this week. Consistency is key — you're building a great habit! 💜`
                    : `You've been through some tough moments this week. Remember, it's okay to not be okay. Consider trying a breathing exercise. 💙`}
                </Text>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Past entries */}
          {sortedHistory.length > 0 ? (
            <View>
              <View style={styles.entriesHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Past Entries</Text>
                <View style={[styles.entriesCountBadge, { backgroundColor: "#6C63FF18" }]}>
                  <Text style={styles.entriesCountText}>{sortedHistory.length} total</Text>
                </View>
              </View>
              {sortedHistory.map((entry, i) => <EntryRow key={entry.id} entry={entry} index={i} />)}
            </View>
          ) : (
            <Animated.View entering={FadeInDown.delay(360).springify()} style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <LinearGradient colors={["#6C63FF18", "#A78BFA08"]} style={styles.emptyGradient}>
                <Text style={styles.emptyEmoji}>📊</Text>
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No entries yet</Text>
                <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
                  Tap "Check In" to log your first mood and start seeing your patterns here.
                </Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/checkin"); }}
                  activeOpacity={0.85}
                >
                  <LinearGradient colors={["#6C63FF", "#8B5CF6"]} style={styles.emptyBtnGradient}>
                    <Text style={styles.emptyBtnText}>Log my first mood</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 24, overflow: "hidden" },
  headerDecor1: { position: "absolute", width: 200, height: 200, borderRadius: 100, backgroundColor: "rgba(255,255,255,0.06)", top: -60, right: -40 },
  headerDecor2: { position: "absolute", width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(255,255,255,0.05)", bottom: -30, left: 60 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  headerEyebrow: { fontSize: 11, color: "rgba(255,255,255,0.6)", fontWeight: "700", letterSpacing: 1.5, marginBottom: 4 },
  headerTitle: { color: "#fff", fontSize: 26, fontWeight: "800", marginBottom: 3, letterSpacing: -0.5 },
  headerSubtitle: { color: "rgba(255,255,255,0.75)", fontSize: 13 },
  checkInBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#fff", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22 },
  checkInBtnText: { color: "#6C63FF", fontWeight: "800", fontSize: 13 },
  streakBanner: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  streakFire: { fontSize: 20 },
  streakText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  streakSub: { color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 1 },
  streakBadge: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  streakBadgeText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  statCardGradient: { padding: 14, alignItems: "center", gap: 4 },
  statIconBg: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 15, fontWeight: "800", textAlign: "center", letterSpacing: -0.3 },
  statLabel: { fontSize: 11, fontWeight: "600", color: "#9B92C4", textAlign: "center" },
  statSub: { fontSize: 10, color: "#B8B0E8", textAlign: "center" },
  chartCard: { borderRadius: 24, borderWidth: 1, padding: 20, marginBottom: 16 },
  chartHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 },
  sectionTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  chartSubtitle: { fontSize: 12, marginTop: 2 },
  chartBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  chartBadgeText: { fontSize: 11, fontWeight: "700", color: "#6C63FF" },
  chartArea: { flexDirection: "row", alignItems: "flex-end", height: BAR_MAX_H + 40 },
  yAxis: { justifyContent: "space-between", height: BAR_MAX_H, paddingRight: 10 },
  yLabel: { fontSize: 13, lineHeight: 22 },
  barsRow: { flex: 1, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: BAR_MAX_H + 40 },
  barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: 4, height: BAR_MAX_H + 40 },
  barEmoji: { fontSize: 14, height: 20, textAlign: "center" },
  barTrack: { width: 22, height: BAR_MAX_H, borderRadius: 11, justifyContent: "flex-end", overflow: "hidden" },
  bar: { width: "100%", borderRadius: 11 },
  barDayLabel: { fontSize: 10, textAlign: "center" },
  todayDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#6C63FF" },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11 },
  streakCard: { borderRadius: 24, overflow: "hidden", marginBottom: 16 },
  streakGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 18, borderWidth: 1, borderColor: "rgba(108,99,255,0.3)" },
  streakLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  streakBigFire: { fontSize: 36 },
  streakBigNum: { color: "#fff", fontSize: 17, fontWeight: "800", marginBottom: 3, letterSpacing: -0.3 },
  streakBigSub: { color: "rgba(255,255,255,0.65)", fontSize: 12, maxWidth: 160 },
  streakRings: { flexDirection: "row", gap: 5 },
  streakRing: { width: 10, height: 10, borderRadius: 5 },
  insightCard: { borderRadius: 20, padding: 18, borderWidth: 1, marginBottom: 16 },
  insightHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  insightLabel: { fontSize: 12, fontWeight: "700", color: "#B8860B", textTransform: "uppercase", letterSpacing: 0.5 },
  insightText: { fontSize: 14, color: "#7A6000", lineHeight: 22, fontWeight: "500" },
  entriesHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14, marginTop: 4 },
  entriesCountBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  entriesCountText: { fontSize: 12, fontWeight: "700", color: "#6C63FF" },
  entryRow: { flexDirection: "row", alignItems: "stretch", backgroundColor: "#fff", borderRadius: 20, borderWidth: 1, marginBottom: 10, overflow: "hidden" },
  entryAccent: { width: 4, alignSelf: "stretch" },
  entryEmojiBg: { width: 56, alignItems: "center", justifyContent: "center" },
  entryEmoji: { fontSize: 24 },
  entryTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  entryMoodLabel: { fontSize: 14, fontWeight: "800", letterSpacing: -0.2 },
  entryDate: { fontSize: 12, color: "#9B92C4" },
  entryBottomRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  energyPill: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "#A78BFA18", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  energyText: { fontSize: 11, color: "#A78BFA", fontWeight: "600" },
  entryNote: { fontSize: 12, color: "#9B92C4", flex: 1 },
  entryTime: { fontSize: 11, color: "#C4BEE8" },
  tagRow: { flexDirection: "row", gap: 5, marginTop: 7 },
  entryTagPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  entryTagText: { fontSize: 10, fontWeight: "600" },
  emptyState: { borderRadius: 24, borderWidth: 1, overflow: "hidden", marginTop: 4 },
  emptyGradient: { padding: 36, alignItems: "center", gap: 10 },
  emptyEmoji: { fontSize: 52, marginBottom: 4 },
  emptyTitle: { fontSize: 20, fontWeight: "800", textAlign: "center", letterSpacing: -0.3 },
  emptyDesc: { fontSize: 14, textAlign: "center", lineHeight: 22, maxWidth: 260 },
  emptyBtn: { borderRadius: 22, overflow: "hidden", marginTop: 8 },
  emptyBtnGradient: { paddingHorizontal: 28, paddingVertical: 14 },
  emptyBtnText: { color: "#fff", fontWeight: "800", fontSize: 14, letterSpacing: -0.2 },
});
