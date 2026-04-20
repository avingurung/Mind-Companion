import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";

// ─── Types ────────────────────────────────────────────────────────────────────
interface SleepEntry {
  id: string;
  date: string;          // ISO string
  hours: number;         // 0–12
  quality: number;       // 1–5
  bedtime: string;       // "22:30"
  wakeTime: string;      // "06:30"
  note: string;
}

const STORAGE_KEY = "mindmate_sleep_entries";
const GOAL_KEY    = "mindmate_sleep_goal";

// ─── Quality labels ───────────────────────────────────────────────────────────
const QUALITY = [
  { v: 1, emoji: "😫", label: "Terrible", color: "#EF4444" },
  { v: 2, emoji: "😔", label: "Poor",     color: "#F97316" },
  { v: 3, emoji: "😐", label: "Okay",     color: "#F59E0B" },
  { v: 4, emoji: "😊", label: "Good",     color: "#22C55E" },
  { v: 5, emoji: "😴", label: "Great",    color: "#6C63FF" },
];

const HOURS_OPTIONS = [4, 5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10];
const SLEEP_GOALS   = ["6h", "7h", "8h", "9h"];

const BEDTIMES  = ["21:00","21:30","22:00","22:30","23:00","23:30","00:00","00:30","01:00"];
const WAKETIMES = ["04:00","05:00","05:30","06:00","06:30","07:00","07:30","08:00","09:00"];

function qualityColor(q: number) {
  return QUALITY.find((x) => x.v === q)?.color ?? "#A78BFA";
}

function barColor(h: number, goal: number) {
  if (h >= goal)       return "#6C63FF";
  if (h >= goal * 0.8) return "#A78BFA";
  return "#F97316";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yest  = new Date(); yest.setDate(yest.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString())  return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ─── Scroll picker ────────────────────────────────────────────────────────────
function HScroller<T extends string | number>({
  items, value, onChange, renderLabel, colors,
}: {
  items: T[];
  value: T;
  onChange: (v: T) => void;
  renderLabel?: (v: T) => string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
      {items.map((item) => {
        const active = item === value;
        return (
          <TouchableOpacity
            key={String(item)}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(item); }}
            style={[
              styles.hChip,
              { backgroundColor: active ? "#6C63FF" : colors.secondary, borderColor: active ? "#6C63FF" : colors.border },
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

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function SleepScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const [goal, setGoal]         = useState("8h");
  const [hours, setHours]       = useState(7.5);
  const [quality, setQuality]   = useState(3);
  const [bedtime, setBedtime]   = useState("23:00");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [note, setNote]         = useState("");
  const [entries, setEntries]   = useState<SleepEntry[]>([]);
  const [saving, setSaving]     = useState(false);

  // Load persisted data
  useEffect(() => {
    (async () => {
      const [g, raw] = await Promise.all([
        AsyncStorage.getItem(GOAL_KEY),
        AsyncStorage.getItem(STORAGE_KEY),
      ]);
      if (g) setGoal(g);
      if (raw) setEntries(JSON.parse(raw));
    })();
  }, []);

  const saveGoal = useCallback(async (g: string) => {
    setGoal(g);
    await AsyncStorage.setItem(GOAL_KEY, g);
  }, []);

  const logSleep = useCallback(async () => {
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const entry: SleepEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      hours,
      quality,
      bedtime,
      wakeTime,
      note,
    };
    const updated = [entry, ...entries].slice(0, 30);
    setEntries(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSaving(false);
    Alert.alert("Sleep logged! 🌙", `${hours}h recorded for tonight.`);
  }, [hours, quality, bedtime, wakeTime, note, entries]);

  const goalNum   = parseInt(goal);
  const avgSleep  = entries.length ? +(entries.reduce((s, e) => s + e.hours, 0) / entries.length).toFixed(1) : null;
  const bestSleep = entries.length ? Math.max(...entries.map((e) => e.hours)) : null;
  const last7     = entries.slice(0, 7).reverse();

  const maxBar = Math.max(goalNum + 1, ...(last7.map((e) => e.hours)));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#1A1040", "#2D1B69", "#4F46E5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 8 }]}
      >
        {/* Decorative stars */}
        {["✦","✦","✦","✦","·","·","·"].map((s, i) => (
          <Text key={i} style={[styles.star, { top: 14 + (i * 11) % 60, left: 30 + (i * 47) % (360), opacity: 0.3 + (i % 3) * 0.15 }]}>{s}</Text>
        ))}

        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.headerEmoji}>🌙</Text>
            <Text style={styles.headerTitle}>Sleep Tracker</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{avgSleep ?? "—"}</Text>
            <Text style={styles.statLabel}>Avg hours</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{goal}</Text>
            <Text style={styles.statLabel}>Goal</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{bestSleep ? `${bestSleep}h` : "—"}</Text>
            <Text style={styles.statLabel}>Best night</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{entries.length}</Text>
            <Text style={styles.statLabel}>Logged</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 40 }]} showsVerticalScrollIndicator={false}>

        {/* Sleep goal */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: "#6C63FF18" }]}>
              <Feather name="target" size={16} color="#6C63FF" />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sleep Goal</Text>
          </View>
          <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>How many hours do you aim for?</Text>
          <View style={styles.goalChips}>
            {SLEEP_GOALS.map((g) => (
              <TouchableOpacity
                key={g}
                onPress={() => saveGoal(g)}
                style={[
                  styles.goalChip,
                  { backgroundColor: goal === g ? "#6C63FF" : colors.secondary, borderColor: goal === g ? "#6C63FF" : colors.border },
                ]}
                activeOpacity={0.8}
              >
                <Text style={[styles.goalChipText, { color: goal === g ? "#fff" : colors.mutedForeground }]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Log tonight */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: "#A78BFA18" }]}>
              <Feather name="plus-circle" size={16} color="#A78BFA" />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Log Tonight's Sleep</Text>
          </View>

          {/* Duration */}
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Duration</Text>
          <HScroller
            items={HOURS_OPTIONS}
            value={hours}
            onChange={setHours}
            renderLabel={(h) => `${h}h`}
            colors={colors}
          />

          {/* Bedtime / Wake */}
          <View style={styles.timeRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Bedtime</Text>
              <HScroller items={BEDTIMES} value={bedtime} onChange={setBedtime} colors={colors} />
            </View>
          </View>
          <View>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Wake time</Text>
            <HScroller items={WAKETIMES} value={wakeTime} onChange={setWakeTime} colors={colors} />
          </View>

          {/* Quality */}
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Sleep quality</Text>
          <View style={styles.qualityRow}>
            {QUALITY.map((q) => (
              <TouchableOpacity
                key={q.v}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setQuality(q.v); }}
                style={[
                  styles.qualityBtn,
                  quality === q.v && { backgroundColor: q.color + "20", borderColor: q.color },
                  { borderColor: quality === q.v ? q.color : colors.border },
                ]}
                activeOpacity={0.8}
              >
                <Text style={styles.qualityEmoji}>{q.emoji}</Text>
                <Text style={[styles.qualityLabel, { color: quality === q.v ? q.color : colors.mutedForeground }]}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Save button */}
          <TouchableOpacity onPress={logSleep} activeOpacity={0.88} style={{ marginTop: 6 }}>
            <LinearGradient colors={["#4F46E5", "#6C63FF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveBtn}>
              <Feather name={saving ? "loader" : "moon"} size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Log Sleep</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* 7-day chart */}
        {last7.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: "#7C3AED18" }]}>
                <Feather name="bar-chart-2" size={16} color="#7C3AED" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Last 7 Nights</Text>
            </View>

            <View style={styles.chart}>
              {/* Y-axis goal line */}
              <View style={[styles.goalLine, { bottom: (goalNum / maxBar) * 140, borderColor: "#6C63FF50" }]}>
                <Text style={styles.goalLineLabel}>Goal {goal}</Text>
              </View>

              {last7.map((e, i) => {
                const barH = Math.max(8, (e.hours / maxBar) * 140);
                const bc   = barColor(e.hours, goalNum);
                const day  = new Date(e.date).toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2);
                return (
                  <View key={e.id} style={styles.barCol}>
                    <Text style={[styles.barValue, { color: bc }]}>{e.hours}h</Text>
                    <View style={[styles.bar, { height: barH, backgroundColor: bc }]} />
                    <Text style={[styles.barDay, { color: colors.mutedForeground }]}>{day}</Text>
                  </View>
                );
              })}
            </View>

            {/* Legend */}
            <View style={styles.legend}>
              {[["#6C63FF","Met goal"],["#A78BFA","Almost"],["#F97316","Below"]].map(([c,l]) => (
                <View key={l} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: c }]} />
                  <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>{l}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* History list */}
        {entries.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: "#6C63FF18" }]}>
                <Feather name="list" size={16} color="#6C63FF" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>History</Text>
            </View>

            {entries.slice(0, 10).map((e, i) => {
              const q    = QUALITY.find((x) => x.v === e.quality)!;
              const last = i === Math.min(9, entries.length - 1);
              return (
                <View key={e.id} style={[styles.historyRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={[styles.historyIcon, { backgroundColor: qualityColor(e.quality) + "18" }]}>
                    <Text style={{ fontSize: 18 }}>{q.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.historyDate, { color: colors.foreground }]}>{formatDate(e.date)}</Text>
                    <Text style={[styles.historySub, { color: colors.mutedForeground }]}>{e.bedtime} → {e.wakeTime}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.historyHours, { color: barColor(e.hours, goalNum) }]}>{e.hours}h</Text>
                    <Text style={[styles.historySub, { color: q.color }]}>{q.label}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {entries.length === 0 && (
          <View style={[styles.emptyCard, { borderColor: colors.border }]}>
            <Text style={styles.emptyEmoji}>🌙</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No sleep logged yet</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>Log your first night above to start tracking your sleep patterns.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    position: "relative",
    overflow: "hidden",
  },
  star: {
    position: "absolute",
    color: "#fff",
    fontSize: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerEmoji: {
    fontSize: 32,
    marginBottom: 2,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  body: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardSub: {
    fontSize: 13,
    marginTop: -6,
  },
  goalChips: {
    flexDirection: "row",
    gap: 10,
  },
  goalChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  goalChipText: {
    fontSize: 15,
    fontWeight: "700",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: -4,
  },
  hChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  hChipText: {
    fontSize: 14,
    fontWeight: "600",
  },
  timeRow: {
    flexDirection: "row",
    gap: 12,
  },
  qualityRow: {
    flexDirection: "row",
    gap: 6,
  },
  qualityBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    gap: 3,
  },
  qualityEmoji: {
    fontSize: 20,
  },
  qualityLabel: {
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 18,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 170,
    gap: 8,
    position: "relative",
    paddingBottom: 22,
  },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: "dashed",
  },
  goalLineLabel: {
    position: "absolute",
    right: 0,
    top: -16,
    fontSize: 10,
    color: "#6C63FF",
    fontWeight: "600",
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  barValue: {
    fontSize: 9,
    fontWeight: "700",
  },
  bar: {
    width: "70%",
    borderRadius: 6,
    minHeight: 8,
  },
  barDay: {
    fontSize: 10,
    fontWeight: "600",
  },
  legend: {
    flexDirection: "row",
    gap: 14,
    justifyContent: "center",
    marginTop: -4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 11,
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  historyDate: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  historySub: {
    fontSize: 12,
  },
  historyHours: {
    fontSize: 16,
    fontWeight: "700",
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 44,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptySub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
});
