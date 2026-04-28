import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useSleepLogs, trimTime, toLocalDateStr } from "@/hooks/useSleepLogs";
import { useSleepGoal } from "@/hooks/useSleepGoal";
import type { SleepLog } from "@/types/database";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const QUALITY = [
  { v: 1, emoji: "😫", label: "Terrible", color: "#EF4444" },
  { v: 2, emoji: "😔", label: "Poor",     color: "#F97316" },
  { v: 3, emoji: "😐", label: "Okay",     color: "#F59E0B" },
  { v: 4, emoji: "😊", label: "Good",     color: "#22C55E" },
  { v: 5, emoji: "😴", label: "Great",    color: "#6C63FF" },
];

const HOURS_OPTIONS = [4, 5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10];
const SLEEP_GOALS   = ["6h", "7h", "8h", "9h"];
const BEDTIMES      = ["21:00","21:30","22:00","22:30","23:00","23:30","00:00","00:30","01:00"];
const WAKETIMES     = ["04:00","05:00","05:30","06:00","06:30","07:00","07:30","08:00","09:00"];

function qualityColor(q: number) {
  return QUALITY.find((x) => x.v === q)?.color ?? "#A78BFA";
}

// Solid accent used in history rows and value labels
function barColor(h: number, goal: number): string {
  if (h >= goal)       return "#9B93FF";
  if (h >= goal * 0.8) return "#C4B5FD";
  return "#A78BFA";
}

// Top-to-bottom gradient for the animated bar fill.
// Semi-transparent so the dark card background bleeds through — matches the
// app's glass aesthetic (stats row, streak pills, etc.).
function barGradient(h: number, goal: number): [string, string] {
  if (h >= goal)       return ["rgba(155,147,255,0.65)", "rgba(108,99,255,0.92)"];
  if (h >= goal * 0.8) return ["rgba(196,181,253,0.55)", "rgba(167,139,250,0.85)"];
  return ["rgba(167,139,250,0.45)", "rgba(124,58,237,0.78)"];
}

// log_date is "YYYY-MM-DD" — parse as local midnight to avoid UTC offset shifting the day.
function formatDate(dateStr: string) {
  const d     = new Date(dateStr + "T00:00:00");
  const today = new Date();
  const yest  = new Date(); yest.setDate(yest.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString())  return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ─── Horizontal chip scroller ─────────────────────────────────────────────────
function HScroller<T extends string | number>({
  items, value, onChange, renderLabel, activeColor = "#6C63FF",
}: {
  items: T[];
  value: T;
  onChange: (v: T) => void;
  renderLabel?: (v: T) => string;
  activeColor?: string;
}) {
  const colors = useColors();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4, paddingHorizontal: 2 }}>
      {items.map((item) => {
        const active = item === value;
        return (
          <TouchableOpacity
            key={String(item)}
            onPress={() => { onChange(item); }}
            style={[
              styles.hChip,
              active
                ? { backgroundColor: activeColor, borderColor: activeColor }
                : { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            activeOpacity={0.8}
          >
            <Text style={[styles.hChipText, { color: active ? "#fff" : colors.mutedForeground }]}>
              {renderLabel ? renderLabel(item) : String(item)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

// ─── Animated bar ─────────────────────────────────────────────────────────────
function SleepBar({ entry, maxH, goalNum, index, isToday }: {
  entry: SleepLog; maxH: number; goalNum: number; index: number; isToday: boolean;
}) {
  const hours  = Number(entry.duration_hours);
  const barH   = Math.max(8, (hours / maxH) * 120);
  const grad   = barGradient(hours, goalNum);
  const accent = barColor(hours, goalNum);
  const day    = new Date(entry.log_date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2);
  const heightAnim = useSharedValue(0);

  useEffect(() => {
    heightAnim.value = withDelay(index * 80, withTiming(barH, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, [barH]);

  const barStyle = useAnimatedStyle(() => ({ height: heightAnim.value }));

  return (
    <View style={styles.barCol}>
      <Text style={[styles.barValue, { color: accent }]}>{hours}h</Text>
      <View style={styles.barTrack}>
        <Animated.View style={[barStyle, styles.bar]}>
          <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>
      <Text style={[styles.barDay, { color: isToday ? "#C4B5FD" : "rgba(255,255,255,0.38)" }]}>{day}</Text>
      {isToday && <View style={styles.todayDot} />}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function SleepScreen() {
  const colors        = useColors();
  const insets        = useSafeAreaInsets();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const sleep = useSleepLogs();
  const goal  = useSleepGoal();

  const [hours,    setHours]    = useState(7.5);
  const [quality,  setQuality]  = useState(3);
  const [bedtime,  setBedtime]  = useState("23:00");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);

  const goalNum   = goal.goalHours;
  const avgSleep  = sleep.getAverageSleep();
  const bestNight = sleep.getBestNight();
  const last7     = sleep.logs.slice(0, 7).reverse();
  const maxBar    = Math.max(goalNum + 1, ...(last7.length ? last7.map((e) => Number(e.duration_hours)) : [0]));

  const handleLogSleep = useCallback(async () => {
    setSaving(true);
    const result = await sleep.logSleep({
      durationHours: hours,
      bedtime,
      wakeUpTime:    wakeTime,
      quality,
    });
    setSaving(false);

    if (result) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      return;
    }

    // null = duplicate night (unique constraint) — offer to update existing log
    const todaysLog = sleep.getTodaysLog();
    if (todaysLog) {
      Alert.alert(
        "Already logged tonight",
        "You have a sleep log for tonight. Update it with these values?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Update",
            onPress: async () => {
              setSaving(true);
              await sleep.updateLog(todaysLog.id, {
                durationHours: hours,
                bedtime,
                wakeUpTime:    wakeTime,
                quality,
              });
              setSaving(false);
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            },
          },
        ]
      );
    } else if (sleep.error) {
      Alert.alert("Error", sleep.error);
    }
  }, [hours, quality, bedtime, wakeTime, sleep]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#0D0825", "#1A1040", "#2D1B69"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 8 }]}
      >
        {["✦","·","✦","·","✦","·","✦"].map((s, i) => (
          <Text key={i} style={[styles.star, { top: 10 + (i * 13) % 70, left: 20 + (i * 53) % (SCREEN_WIDTH - 40), opacity: 0.2 + (i % 3) * 0.15, fontSize: i % 2 === 0 ? 10 : 6 }]}>{s}</Text>
        ))}
        <View style={styles.headerDecor} />

        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text style={styles.headerEmoji}>🌙</Text>
            <Text style={styles.headerTitle}>Sleep Tracker</Text>
            <Text style={styles.headerSub}>Track your rest, improve your life</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <Animated.View entering={FadeInDown.delay(80)} style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{avgSleep != null ? `${avgSleep}h` : "—"}</Text>
            <Text style={styles.statLabel}>Avg sleep</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{goal.loading ? "—" : `${goalNum}h`}</Text>
            <Text style={styles.statLabel}>Goal</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{bestNight ? `${bestNight.duration}h` : "—"}</Text>
            <Text style={styles.statLabel}>Best night</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{sleep.getLoggedCount()}</Text>
            <Text style={styles.statLabel}>Logged</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Loading */}
      {sleep.loading && (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      )}

      {/* Error */}
      {!sleep.loading && sleep.error && (
        <View style={styles.centerState}>
          <Text style={{ fontSize: 40 }}>😴</Text>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Couldn't load sleep data</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>{sleep.error}</Text>
          <TouchableOpacity onPress={sleep.refetch} style={styles.retryBtn} activeOpacity={0.88}>
            <Feather name="refresh-cw" size={14} color="#fff" />
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!sleep.loading && !sleep.error && (
        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 100 }]} showsVerticalScrollIndicator={false}>

          {/* Sleep goal */}
          <Animated.View entering={FadeInDown.delay(0)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <LinearGradient colors={["#6C63FF25", "#6C63FF10"]} style={styles.cardIcon}>
                <Feather name="target" size={16} color="#6C63FF" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sleep Goal</Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>How many hours do you aim for?</Text>
              </View>
            </View>
            <View style={styles.goalChips}>
              {SLEEP_GOALS.map((g) => {
                const gNum   = parseInt(g);
                const active = goalNum === gNum;
                return (
                  <TouchableOpacity
                    key={g}
                    onPress={() => goal.setGoal(gNum)}
                    style={[styles.goalChip, active ? { backgroundColor: "#6C63FF", borderColor: "#6C63FF" } : { backgroundColor: colors.background, borderColor: colors.border }]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.goalChipNum, { color: active ? "#fff" : colors.foreground }]}>{g}</Text>
                    {active && <Text style={styles.goalChipSub}>current</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Log tonight */}
          <Animated.View entering={FadeInDown.delay(60)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <LinearGradient colors={["#A78BFA25", "#A78BFA10"]} style={styles.cardIcon}>
                <Feather name="moon" size={16} color="#A78BFA" />
              </LinearGradient>
              <View>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Log Tonight's Sleep</Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>How did you sleep?</Text>
              </View>
            </View>

            <View style={[styles.durationDisplay, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={styles.durationNum}>{hours}h</Text>
              <Text style={[styles.durationLabel, { color: colors.mutedForeground }]}>
                {hours >= goalNum ? "✅ Met your goal!" : `${(goalNum - hours).toFixed(1)}h below goal`}
              </Text>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Duration</Text>
            <HScroller items={HOURS_OPTIONS} value={hours} onChange={setHours} renderLabel={(h) => `${h}h`} />

            <View style={styles.timeGrid}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Bedtime</Text>
                <HScroller items={BEDTIMES} value={bedtime} onChange={setBedtime} activeColor="#4F46E5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Wake up</Text>
                <HScroller items={WAKETIMES} value={wakeTime} onChange={setWakeTime} activeColor="#22C55E" />
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Sleep quality</Text>
            <View style={styles.qualityRow}>
              {QUALITY.map((q) => (
                <TouchableOpacity
                  key={q.v}
                  onPress={() => { setQuality(q.v); }}
                  style={[
                    styles.qualityBtn,
                    quality === q.v
                      ? { backgroundColor: q.color + "20", borderColor: q.color, borderWidth: 1.5 }
                      : { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 0.5 },
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={styles.qualityEmoji}>{q.emoji}</Text>
                  <Text style={[styles.qualityLabel, { color: quality === q.v ? q.color : colors.mutedForeground }]}>{q.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity onPress={handleLogSleep} disabled={saving} activeOpacity={0.88} style={styles.saveBtnWrapper}>
              <LinearGradient
                colors={saved ? ["#22C55E", "#16A34A"] : ["#4F46E5", "#6C63FF"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.saveBtn}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Feather name={saved ? "check" : "moon"} size={18} color="#fff" />
                    <Text style={styles.saveBtnText}>{saved ? "Sleep logged!" : "Log Sleep"}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* 7-day chart */}
          {last7.length > 0 && (
            <Animated.View entering={FadeInDown.delay(120)}>
              <LinearGradient
                colors={["#0D0825", "#1A1040", "#2D1B69"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.chartCard}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient colors={["rgba(167,139,250,0.3)", "rgba(124,58,237,0.15)"]} style={styles.cardIcon}>
                    <Feather name="bar-chart-2" size={16} color="#C4B5FD" />
                  </LinearGradient>
                  <View>
                    <Text style={[styles.cardTitle, { color: "#F0EEFF" }]}>Last 7 Nights</Text>
                    <Text style={[styles.cardSub, { color: "rgba(255,255,255,0.45)" }]}>
                      {last7.filter((e) => Number(e.duration_hours) >= goalNum).length}/{last7.length} nights met goal
                    </Text>
                  </View>
                </View>

                <View style={styles.chartArea}>
                  {/* Subtle grid lines */}
                  {[0.25, 0.5, 0.75, 1].map((frac) => (
                    <View key={frac} style={[styles.gridLine, { bottom: frac * 120 + 22 }]} />
                  ))}
                  {/* Goal line */}
                  <View style={[styles.goalLine, { bottom: (goalNum / maxBar) * 120 + 22 }]}>
                    <View style={styles.goalLineBar} />
                    <View style={styles.goalLinePill}>
                      <Text style={styles.goalLinePillText}>Goal {goalNum}h</Text>
                    </View>
                  </View>
                  {last7.map((e, i) => (
                    <SleepBar
                      key={e.id}
                      entry={e}
                      maxH={maxBar}
                      goalNum={goalNum}
                      index={i}
                      isToday={e.log_date === toLocalDateStr(new Date())}
                    />
                  ))}
                </View>

                <View style={styles.legend}>
                  {[["#9B93FF","Met goal"],["#C4B5FD","Almost"],["#A78BFA","Below"]].map(([c,l]) => (
                    <View key={l} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: c }]} />
                      <Text style={[styles.legendLabel, { color: "rgba(255,255,255,0.45)" }]}>{l}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Sleep tips */}
          <Animated.View entering={FadeInDown.delay(180)}>
            <LinearGradient colors={["#1A1040", "#2D1B69"]} style={styles.tipsCard}>
              <View style={styles.tipsHeader}>
                <Text style={{ fontSize: 20 }}>💡</Text>
                <Text style={styles.tipsTitle}>Better sleep tips</Text>
              </View>
              {[
                { icon: "sun",         tip: "Get sunlight within 1 hour of waking up" },
                { icon: "smartphone",  tip: "No screens 30 minutes before bed" },
                { icon: "thermometer", tip: "Keep your room cool (65-68°F / 18-20°C)" },
                { icon: "coffee",      tip: "Stop caffeine 8 hours before bedtime" },
              ].map((item, i) => (
                <View key={i} style={styles.tipRow}>
                  <View style={styles.tipIcon}>
                    <Feather name={item.icon as any} size={13} color="#A78BFA" />
                  </View>
                  <Text style={styles.tipText}>{item.tip}</Text>
                </View>
              ))}
            </LinearGradient>
          </Animated.View>

          {/* History */}
          {sleep.logs.length > 0 && (
            <Animated.View entering={FadeInDown.delay(240)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardHeader}>
                <LinearGradient colors={["#6C63FF25", "#6C63FF10"]} style={styles.cardIcon}>
                  <Feather name="list" size={16} color="#6C63FF" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.foreground }]}>History</Text>
                  <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>{sleep.logs.length} nights logged</Text>
                </View>
              </View>

              {sleep.logs.slice(0, 10).map((e, i) => {
                const q    = QUALITY.find((x) => x.v === e.quality)!;
                const last = i === Math.min(9, sleep.logs.length - 1);
                const hrs  = Number(e.duration_hours);
                return (
                  <View key={e.id} style={[styles.historyRow, !last && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
                    <LinearGradient colors={[qualityColor(e.quality) + "25", qualityColor(e.quality) + "10"]} style={styles.historyIcon}>
                      <Text style={{ fontSize: 20 }}>{q.emoji}</Text>
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.historyDate, { color: colors.foreground }]}>{formatDate(e.log_date)}</Text>
                      <Text style={[styles.historySub, { color: colors.mutedForeground }]}>{trimTime(e.bedtime)} → {trimTime(e.wake_up_time)}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 3 }}>
                      <Text style={[styles.historyHours, { color: barColor(hrs, goalNum) }]}>{hrs}h</Text>
                      <View style={[styles.qualityBadge, { backgroundColor: q.color + "18" }]}>
                        <Text style={[styles.qualityBadgeText, { color: q.color }]}>{q.label}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </Animated.View>
          )}

          {/* Empty state */}
          {sleep.logs.length === 0 && (
            <Animated.View entering={FadeInDown.delay(180)} style={[styles.emptyCard, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Text style={styles.emptyEmoji}>🌙</Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No sleep logged yet</Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>Log your first night above to start tracking your sleep patterns.</Text>
            </Animated.View>
          )}

        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 24, overflow: "hidden" },
  headerDecor: { position: "absolute", width: 200, height: 200, borderRadius: 100, backgroundColor: "rgba(108,99,255,0.12)", top: -60, right: -40 },
  star: { position: "absolute", color: "#fff" },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  headerEmoji: { fontSize: 36, textAlign: "center" },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.5, textAlign: "center" },
  headerSub: { color: "rgba(255,255,255,0.55)", fontSize: 12, textAlign: "center" },
  statsRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 20, paddingVertical: 16, paddingHorizontal: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  statItem: { flex: 1, alignItems: "center", gap: 3 },
  statNum: { color: "#fff", fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  statLabel: { color: "rgba(255,255,255,0.55)", fontSize: 11, fontWeight: "500" },
  statDivider: { width: 0.5, height: 32, backgroundColor: "rgba(255,255,255,0.2)" },
  body: { padding: 16, gap: 12 },
  centerState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 32 },
  retryBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, backgroundColor: "#6C63FF", marginTop: 8 },
  retryBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  card: { borderRadius: 22, borderWidth: 0.5, padding: 18, gap: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 16, fontWeight: "700", letterSpacing: -0.2 },
  cardSub: { fontSize: 12, marginTop: 1 },
  goalChips: { flexDirection: "row", gap: 10 },
  goalChip: { flex: 1, paddingVertical: 12, borderRadius: 16, borderWidth: 1, alignItems: "center", gap: 2 },
  goalChipNum: { fontSize: 18, fontWeight: "800", letterSpacing: -0.5 },
  goalChipSub: { fontSize: 10, color: "rgba(255,255,255,0.7)", fontWeight: "600" },
  durationDisplay: { borderRadius: 18, padding: 16, alignItems: "center", gap: 4, borderWidth: 0.5 },
  durationNum: { fontSize: 40, fontWeight: "800", color: "#6C63FF", letterSpacing: -2 },
  durationLabel: { fontSize: 13, fontWeight: "500" },
  fieldLabel: { fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1, marginBottom: -6 },
  hChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 22, borderWidth: 1 },
  hChipText: { fontSize: 14, fontWeight: "600" },
  timeGrid: { gap: 12 },
  qualityRow: { flexDirection: "row", gap: 6 },
  qualityBtn: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 16, gap: 4 },
  qualityEmoji: { fontSize: 22 },
  qualityLabel: { fontSize: 9, fontWeight: "700", textAlign: "center" },
  saveBtnWrapper: { borderRadius: 20, overflow: "hidden" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  chartCard: { borderRadius: 22, padding: 18, gap: 14, borderWidth: 1, borderColor: "rgba(108,99,255,0.35)" },
  chartArea: { flexDirection: "row", alignItems: "flex-end", height: 164, gap: 6, position: "relative" },
  gridLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.05)" },
  goalLine: { position: "absolute", left: 0, right: 0, flexDirection: "row", alignItems: "center" },
  goalLineBar: { flex: 1, height: 1, backgroundColor: "rgba(155,147,255,0.3)" },
  goalLinePill: { backgroundColor: "rgba(108,99,255,0.4)", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, borderWidth: 1, borderColor: "rgba(155,147,255,0.45)", marginLeft: 6 },
  goalLinePillText: { fontSize: 9, color: "#C4B5FD", fontWeight: "800" },
  barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: 3, height: "100%" },
  barValue: { fontSize: 10, fontWeight: "700" },
  barTrack: { width: "82%", height: 120, borderRadius: 8, justifyContent: "flex-end", overflow: "hidden", backgroundColor: "rgba(255,255,255,0.07)" },
  bar: { width: "100%", borderTopLeftRadius: 6, borderTopRightRadius: 6, overflow: "hidden" },
  barDay: { fontSize: 10, fontWeight: "700" },
  todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#9B93FF" },
  legend: { flexDirection: "row", gap: 16, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendLabel: { fontSize: 11 },
  tipsCard: { borderRadius: 22, padding: 18, gap: 12, borderWidth: 1, borderColor: "rgba(108,99,255,0.25)" },
  tipsHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  tipsTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  tipIcon: { width: 28, height: 28, borderRadius: 9, backgroundColor: "rgba(167,139,250,0.2)", alignItems: "center", justifyContent: "center" },
  tipText: { flex: 1, color: "rgba(255,255,255,0.65)", fontSize: 13, lineHeight: 20 },
  historyRow: { flexDirection: "row", alignItems: "center", paddingVertical: 13, gap: 12 },
  historyIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  historyDate: { fontSize: 14, fontWeight: "600", marginBottom: 3 },
  historySub: { fontSize: 12 },
  historyHours: { fontSize: 18, fontWeight: "800", letterSpacing: -0.5 },
  qualityBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  qualityBadgeText: { fontSize: 10, fontWeight: "700" },
  emptyCard: { alignItems: "center", paddingVertical: 40, paddingHorizontal: 24, borderRadius: 22, borderWidth: 0.5, gap: 10 },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySub: { fontSize: 13, textAlign: "center", lineHeight: 21 },
});
