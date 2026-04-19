import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useMoodStore } from "@/context/MoodContext";

const MOODS = [
  { emoji: "😔", label: "Sad", value: 1, color: "#6B7DB3" },
  { emoji: "😕", label: "Low", value: 2, color: "#8B85C1" },
  { emoji: "😐", label: "Okay", value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good", value: 4, color: "#7C3AED" },
  { emoji: "😄", label: "Great", value: 5, color: "#6C63FF" },
];

const SLEEP_GOALS = ["6h", "7h", "8h", "9h"];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history } = useMoodStore();
  const [sleepGoal, setSleepGoal] = useState("8h");
  const [reminders, setReminders] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [weeklyReport, setWeeklyReport] = useState(true);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const avgMood =
    history.length > 0
      ? (history.reduce((sum, e) => sum + e.mood, 0) / history.length).toFixed(1)
      : null;

  const streak = history.length;
  const totalEntries = history.length;
  const avgMoodNum = history.length > 0 ? history.reduce((s, e) => s + e.mood, 0) / history.length : 0;
  const avgMoodEmoji = MOODS.find(
    (m) => m.value === Math.round(avgMoodNum)
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}
        >
          <View style={styles.avatarRing}>
            <View style={styles.avatarInner}>
              <Feather name="user" size={36} color={colors.primary} />
            </View>
          </View>
          <Text style={styles.profileName}>Your Space</Text>
          <Text style={styles.profileSubtitle}>Mental wellness journey</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{streak}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{avgMood ?? "–"}</Text>
              <Text style={styles.statLabel}>Avg Mood</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{totalEntries}</Text>
              <Text style={styles.statLabel}>Entries</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Sleep Goal */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: "#6C63FF20" }]}>
              <Feather name="moon" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sleep Goal</Text>
          </View>
          <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
            How much sleep do you aim for?
          </Text>
          <View style={styles.sleepGoalsRow}>
            {SLEEP_GOALS.map((goal) => (
              <TouchableOpacity
                key={goal}
                onPress={() => {
                  setSleepGoal(goal);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.sleepGoalChip,
                  {
                    backgroundColor: sleepGoal === goal ? colors.primary : colors.secondary,
                    borderColor: sleepGoal === goal ? colors.primary : colors.border,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.sleepGoalText,
                    { color: sleepGoal === goal ? "#fff" : colors.mutedForeground },
                  ]}
                >
                  {goal}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Mood Summary */}
        {history.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: "#A78BFA20" }]}>
                <Feather name="bar-chart-2" size={18} color="#A78BFA" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Your Mood Pattern</Text>
            </View>
            <View style={styles.moodSummaryRow}>
              {avgMoodEmoji && (
                <View style={styles.moodSummaryLeft}>
                  <Text style={styles.bigEmoji}>{avgMoodEmoji.emoji}</Text>
                  <Text style={[styles.moodSummaryLabel, { color: colors.foreground }]}>
                    Usually {avgMoodEmoji.label}
                  </Text>
                </View>
              )}
              <View style={styles.moodSummaryRight}>
                <Text style={[styles.moodSummaryHint, { color: colors.mutedForeground }]}>
                  Based on {totalEntries} {totalEntries === 1 ? "entry" : "entries"}.
                  Keep tracking to see richer insights.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Settings */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: "#7C3AED20" }]}>
              <Feather name="settings" size={18} color="#7C3AED" />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Preferences</Text>
          </View>

          <SettingRow
            label="Daily Reminders"
            subtitle="Get nudged to check in"
            value={reminders}
            onChange={(v) => {
              setReminders(v);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            label="Weekly Report"
            subtitle="Summary of your week"
            value={weeklyReport}
            onChange={(v) => {
              setWeeklyReport(v);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            label="Dark Mode"
            subtitle="Easy on the eyes at night"
            value={darkMode}
            onChange={(v) => {
              setDarkMode(v);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            colors={colors}
          />
        </View>

        {/* About */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, marginBottom: 12 }]}>About MindMate</Text>
          <Text style={[styles.aboutText, { color: colors.mutedForeground }]}>
            MindMate is your personal mental wellness companion. Track your moods, journal your thoughts, practice mindfulness, and get AI-powered support — all in one calm, private space.
          </Text>
          <View style={[styles.versionBadge, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.versionText, { color: colors.primary }]}>Version 1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function SettingRow({
  label,
  subtitle,
  value,
  onChange,
  colors,
}: {
  label: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.settingSubtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.muted, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  profileCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
    marginTop: -8,
  },
  sleepGoalsRow: {
    flexDirection: "row",
    gap: 10,
  },
  sleepGoalChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  sleepGoalText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  moodSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  moodSummaryLeft: {
    alignItems: "center",
    gap: 4,
  },
  bigEmoji: {
    fontSize: 40,
  },
  moodSummaryLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  moodSummaryRight: {
    flex: 1,
  },
  moodSummaryHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  aboutText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    marginBottom: 14,
  },
  versionBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  versionText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
