import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useMoodStore, MoodEntry } from "@/context/MoodContext";

// ─── Types ────────────────────────────────────────────────────────────────────
const MOODS = [
  { emoji: "😔", label: "Sad", value: 1, color: "#6B7DB3" },
  { emoji: "😰", label: "Anxious", value: 2, color: "#F59E0B" },
  { emoji: "😐", label: "Okay", value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good", value: 4, color: "#7C3AED" },
  { emoji: "🤩", label: "Amazing", value: 5, color: "#6C63FF" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// Static member-since date (first launch approximation)
const MEMBER_SINCE = new Date();
MEMBER_SINCE.setMonth(MEMBER_SINCE.getMonth() - 2);
const MEMBER_SINCE_LABEL = MEMBER_SINCE.toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
});

// ─── Toggle row ───────────────────────────────────────────────────────────────
function ToggleRow({
  icon,
  iconColor,
  label,
  subtitle,
  value,
  onChange,
  colors,
  noBorder,
}: {
  icon: string;
  iconColor: string;
  label: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: ReturnType<typeof useColors>;
  noBorder?: boolean;
}) {
  return (
    <View style={[styles.settingRow, !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={[styles.settingIconBox, { backgroundColor: iconColor + "18" }]}>
        <Feather name={icon as any} size={16} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.settingHint, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(v) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onChange(v);
        }}
        trackColor={{ false: "#DDD8FF", true: "#6C63FF" }}
        thumbColor="#fff"
        ios_backgroundColor="#DDD8FF"
      />
    </View>
  );
}

// ─── Chevron row ──────────────────────────────────────────────────────────────
function ChevronRow({
  icon,
  iconColor,
  label,
  subtitle,
  colors,
  noBorder,
  onPress,
  badgeText,
  badgeColor,
}: {
  icon: string;
  iconColor: string;
  label: string;
  subtitle?: string;
  colors: ReturnType<typeof useColors>;
  noBorder?: boolean;
  onPress?: () => void;
  badgeText?: string;
  badgeColor?: string;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress?.();
        }}
        activeOpacity={1}
        style={[
          styles.settingRow,
          !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.border },
        ]}
      >
        <View style={[styles.settingIconBox, { backgroundColor: iconColor + "18" }]}>
          <Feather name={icon as any} size={16} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
          {subtitle && (
            <Text style={[styles.settingHint, { color: colors.mutedForeground }]}>{subtitle}</Text>
          )}
        </View>
        {badgeText && (
          <View style={[styles.badge, { backgroundColor: (badgeColor ?? "#6C63FF") + "20" }]}>
            <Text style={[styles.badgeText, { color: badgeColor ?? "#6C63FF" }]}>{badgeText}</Text>
          </View>
        )}
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history } = useMoodStore();

  const [notifications, setNotifications] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const totalCheckIns = history.length;
  const streak = useMemo(() => calcStreak(history), [history]);
  const avgMoodNum = useMemo(
    () => (history.length > 0 ? history.reduce((s, e) => s + e.mood, 0) / history.length : 0),
    [history]
  );
  const avgMoodData = avgMoodNum > 0 ? MOODS.find((m) => m.value === Math.round(avgMoodNum)) : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero header ───────────────────────────────────────────────────── */}
        <LinearGradient
          colors={["#6C63FF", "#9B8FFF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: topPadding + 20 }]}
        >
          {/* Avatar */}
          <View style={styles.avatarRing}>
            <LinearGradient
              colors={["rgba(255,255,255,0.9)", "rgba(255,255,255,1)"]}
              style={styles.avatarInner}
            >
              <Text style={styles.avatarEmoji}>🧠</Text>
            </LinearGradient>
          </View>

          <Text style={styles.heroName}>MindMate User</Text>
          <View style={styles.memberRow}>
            <Feather name="calendar" size={12} color="rgba(255,255,255,0.75)" />
            <Text style={styles.memberSince}>Member since {MEMBER_SINCE_LABEL}</Text>
          </View>

          {/* Edit profile pill */}
          <TouchableOpacity
            style={styles.editPill}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            activeOpacity={0.85}
          >
            <Feather name="edit-2" size={12} color="#6C63FF" />
            <Text style={styles.editPillText}>Edit Profile</Text>
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.body}>
          {/* ── Stats cards ──────────────────────────────────────────────────── */}
          <View style={styles.statsRow}>
            {/* Total check-ins */}
            <View style={[styles.statCard, { backgroundColor: "#6C63FF15", borderColor: "#6C63FF25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#6C63FF22" }]}>
                <Feather name="check-circle" size={18} color="#6C63FF" />
              </View>
              <Text style={[styles.statNum, { color: "#6C63FF" }]}>{totalCheckIns}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </View>

            {/* Streak */}
            <View style={[styles.statCard, { backgroundColor: "#F59E0B15", borderColor: "#F59E0B25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#F59E0B22" }]}>
                <Text style={{ fontSize: 18 }}>🔥</Text>
              </View>
              <Text style={[styles.statNum, { color: "#F59E0B" }]}>{streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>

            {/* Avg mood */}
            <View style={[styles.statCard, { backgroundColor: "#7C3AED15", borderColor: "#7C3AED25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#7C3AED22" }]}>
                <Text style={{ fontSize: 18 }}>{avgMoodData?.emoji ?? "😐"}</Text>
              </View>
              <Text style={[styles.statNum, { color: "#7C3AED" }]}>
                {avgMoodNum > 0 ? avgMoodNum.toFixed(1) : "—"}
              </Text>
              <Text style={styles.statLabel}>Avg Mood</Text>
            </View>
          </View>

          {/* ── Subscription card ────────────────────────────────────────────── */}
          <View style={styles.proCard}>
            <LinearGradient
              colors={["#1A1040", "#2D1B69"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.proGradient}
            >
              {/* Left content */}
              <View style={{ flex: 1 }}>
                <View style={styles.freePill}>
                  <Text style={styles.freePillText}>FREE PLAN</Text>
                </View>
                <Text style={styles.proTitle}>Upgrade to Pro</Text>
                <Text style={styles.proSubtitle}>
                  Unlock AI insights, unlimited history & guided programs
                </Text>
                <View style={styles.proFeatures}>
                  {["Advanced analytics", "AI coaching", "Sleep tracker"].map((f) => (
                    <View key={f} style={styles.proFeatureRow}>
                      <Feather name="check" size={12} color="#A78BFA" />
                      <Text style={styles.proFeatureText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Upgrade button */}
              <View style={{ alignItems: "center", justifyContent: "center", paddingLeft: 16 }}>
                <TouchableOpacity
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
                  activeOpacity={0.88}
                  style={styles.upgradeBtn}
                >
                  <LinearGradient
                    colors={["#6C63FF", "#A78BFA"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.upgradeBtnGrad}
                  >
                    <Text style={styles.upgradeBtnText}>Upgrade</Text>
                    <Text style={styles.upgradeBtnPrice}>$4.99/mo</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Stars decoration */}
              <View style={styles.starsDeco}>
                {["✦", "✦", "✦"].map((s, i) => (
                  <Text key={i} style={[styles.star, { opacity: 0.4 - i * 0.1, fontSize: 10 - i * 2 }]}>{s}</Text>
                ))}
              </View>
            </LinearGradient>
          </View>

          {/* ── Notifications & Reminders ─────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Notifications</Text>

            <ToggleRow
              icon="bell"
              iconColor="#6C63FF"
              label="Push Notifications"
              subtitle="Daily check-in prompts and insights"
              value={notifications}
              onChange={setNotifications}
              colors={colors}
            />
            <ToggleRow
              icon="clock"
              iconColor="#7C3AED"
              label="Daily Reminders"
              subtitle="Remind me to check in each day"
              value={reminders}
              onChange={setReminders}
              colors={colors}
              noBorder
            />
          </View>

          {/* ── Appearance ───────────────────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Appearance</Text>

            <ToggleRow
              icon="moon"
              iconColor="#8B5CF6"
              label="Dark Mode"
              subtitle="Easier on the eyes at night"
              value={darkMode}
              onChange={setDarkMode}
              colors={colors}
              noBorder
            />
          </View>

          {/* ── Privacy & Data ────────────────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Privacy & Data</Text>

            <ChevronRow
              icon="lock"
              iconColor="#6C63FF"
              label="Privacy Settings"
              subtitle="Control who sees your data"
              colors={colors}
            />
            <ChevronRow
              icon="download"
              iconColor="#7C3AED"
              label="Export My Data"
              subtitle="Download all your entries"
              colors={colors}
            />
            <ChevronRow
              icon="shield"
              iconColor="#A78BFA"
              label="Data & Security"
              subtitle="How we protect your information"
              colors={colors}
              noBorder
            />
          </View>

          {/* ── Support ──────────────────────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Support</Text>

            <ChevronRow
              icon="help-circle"
              iconColor="#6C63FF"
              label="Help & FAQ"
              colors={colors}
            />
            <ChevronRow
              icon="star"
              iconColor="#F59E0B"
              label="Rate MindMate"
              badgeText="♥ 4.8"
              badgeColor="#F59E0B"
              colors={colors}
            />
            <ChevronRow
              icon="message-square"
              iconColor="#7C3AED"
              label="Send Feedback"
              colors={colors}
              noBorder
            />
          </View>

          {/* ── App info ─────────────────────────────────────────────────────── */}
          <View style={styles.appInfo}>
            <Text style={styles.appInfoEmoji}>💜</Text>
            <Text style={[styles.appInfoName, { color: colors.foreground }]}>MindMate</Text>
            <Text style={[styles.appInfoVersion, { color: colors.mutedForeground }]}>Version 1.0.0 · Free Plan</Text>
            <Text style={[styles.appInfoTagline, { color: colors.mutedForeground }]}>
              Your daily mental wellness companion
            </Text>
          </View>

          {/* ── Logout ───────────────────────────────────────────────────────── */}
          <TouchableOpacity
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              Alert.alert(
                "Log Out",
                "Are you sure you want to log out? Your local data will be preserved.",
                [
                  { text: "Cancel", style: "cancel" },
                  { text: "Log Out", style: "destructive", onPress: () => {} },
                ]
              );
            }}
            activeOpacity={0.85}
            style={[styles.logoutBtn, { borderColor: "#FF4D4D30", backgroundColor: "#FF4D4D10" }]}
          >
            <Feather name="log-out" size={18} color="#FF4D4D" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255,255,255,0.28)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    padding: 4,
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarEmoji: {
    fontSize: 40,
  },
  heroName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 5,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 14,
  },
  memberSince: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 13,
  },
  editPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  editPillText: {
    color: "#6C63FF",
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
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  statNum: {
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
    color: "#9B92C4",
    fontWeight: "500",
    textAlign: "center",
  },
  proCard: {
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 16,
  },
  proGradient: {
    flexDirection: "row",
    padding: 20,
    position: "relative",
  },
  freePill: {
    backgroundColor: "rgba(108,99,255,0.4)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  freePillText: {
    color: "#A78BFA",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  proTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  proSubtitle: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  proFeatures: {
    gap: 5,
  },
  proFeatureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  proFeatureText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  upgradeBtn: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  upgradeBtnGrad: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  upgradeBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  upgradeBtnPrice: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
  },
  starsDeco: {
    position: "absolute",
    top: 12,
    right: 12,
    gap: 4,
  },
  star: {
    color: "#fff",
    textAlign: "right",
  },
  section: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    color: "#9B92C4",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  settingIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 1,
  },
  settingHint: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  appInfo: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 4,
  },
  appInfoEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  appInfoName: {
    fontSize: 16,
    fontWeight: "700",
  },
  appInfoVersion: {
    fontSize: 12,
  },
  appInfoTagline: {
    fontSize: 12,
    fontStyle: "italic",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 8,
  },
  logoutText: {
    color: "#FF4D4D",
    fontSize: 15,
    fontWeight: "600",
  },
});
