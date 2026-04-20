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
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
  FadeInUp,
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

const MEMBER_SINCE = new Date();
MEMBER_SINCE.setMonth(MEMBER_SINCE.getMonth() - 2);
const MEMBER_SINCE_LABEL = MEMBER_SINCE.toLocaleDateString("en-US", { month: "long", year: "numeric" });

function ToggleRow({
  icon, iconColor, label, subtitle, value, onChange, colors, noBorder,
}: {
  icon: string; iconColor: string; label: string; subtitle: string;
  value: boolean; onChange: (v: boolean) => void;
  colors: ReturnType<typeof useColors>; noBorder?: boolean;
}) {
  return (
    <View style={[styles.settingRow, !noBorder && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
      <LinearGradient colors={[iconColor + "25", iconColor + "12"]} style={styles.settingIconBox}>
        <Feather name={icon as any} size={15} color={iconColor} />
      </LinearGradient>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.settingHint, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(v); }}
        trackColor={{ false: "#E8E4FF", true: "#6C63FF" }}
        thumbColor="#fff"
        ios_backgroundColor="#E8E4FF"
      />
    </View>
  );
}

function ChevronRow({
  icon, iconColor, label, subtitle, colors, noBorder, onPress, badgeText, badgeColor,
}: {
  icon: string; iconColor: string; label: string; subtitle?: string;
  colors: ReturnType<typeof useColors>; noBorder?: boolean;
  onPress?: () => void; badgeText?: string; badgeColor?: string;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 12 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress?.(); }}
        activeOpacity={1}
        style={[styles.settingRow, !noBorder && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}
      >
        <LinearGradient colors={[iconColor + "25", iconColor + "12"]} style={styles.settingIconBox}>
          <Feather name={icon as any} size={15} color={iconColor} />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
          {subtitle && <Text style={[styles.settingHint, { color: colors.mutedForeground }]}>{subtitle}</Text>}
        </View>
        {badgeText && (
          <View style={[styles.badge, { backgroundColor: (badgeColor ?? "#6C63FF") + "18" }]}>
            <Text style={[styles.badgeText, { color: badgeColor ?? "#6C63FF" }]}>{badgeText}</Text>
          </View>
        )}
        <Feather name="chevron-right" size={15} color={colors.mutedForeground} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const colors        = useColors();
  const insets        = useSafeAreaInsets();
  const { history }   = useMoodStore();

  const [notifications, setNotifications] = useState(true);
  const [reminders,     setReminders]     = useState(true);
  const [darkMode,      setDarkMode]      = useState(false);

  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const totalCheckIns = history.length;
  const streak        = useMemo(() => calcStreak(history), [history]);
  const avgMoodNum    = useMemo(
    () => history.length > 0 ? history.reduce((s, e) => s + e.mood, 0) / history.length : 0,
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
        {/* Hero header */}
        <LinearGradient
          colors={["#3B35B0", "#6C63FF", "#9B8FFF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: topPadding + 24 }]}
        >
          {/* Decorative circles */}
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />
          <View style={styles.heroDecor3} />

          <Animated.View entering={FadeInDown.delay(0).springify()} style={{ alignItems: "center" }}>
            {/* Avatar */}
            <View style={styles.avatarRing}>
              <View style={styles.avatarInner}>
                <Text style={styles.avatarEmoji}>🧠</Text>
              </View>
              <View style={styles.avatarOnline} />
            </View>

            <Text style={styles.heroName}>MindMate User</Text>
            <View style={styles.memberRow}>
              <Feather name="calendar" size={11} color="rgba(255,255,255,0.65)" />
              <Text style={styles.memberSince}>Member since {MEMBER_SINCE_LABEL}</Text>
            </View>

            <TouchableOpacity
              style={styles.editPill}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              activeOpacity={0.85}
            >
              <Feather name="edit-2" size={12} color="#6C63FF" />
              <Text style={styles.editPillText}>Edit Profile</Text>
            </TouchableOpacity>
          </Animated.View>
        </LinearGradient>

        <View style={styles.body}>

          {/* Stats cards */}
          <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.statsRow}>
            <LinearGradient colors={["#6C63FF18", "#6C63FF08"]} style={[styles.statCard, { borderColor: "#6C63FF25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#6C63FF22" }]}>
                <Feather name="check-circle" size={18} color="#6C63FF" />
              </View>
              <Text style={[styles.statNum, { color: "#6C63FF" }]}>{totalCheckIns}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </LinearGradient>

            <LinearGradient colors={["#F59E0B18", "#F59E0B08"]} style={[styles.statCard, { borderColor: "#F59E0B25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#F59E0B22" }]}>
                <Text style={{ fontSize: 18 }}>🔥</Text>
              </View>
              <Text style={[styles.statNum, { color: "#F59E0B" }]}>{streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </LinearGradient>

            <LinearGradient colors={["#7C3AED18", "#7C3AED08"]} style={[styles.statCard, { borderColor: "#7C3AED25" }]}>
              <View style={[styles.statIcon, { backgroundColor: "#7C3AED22" }]}>
                <Text style={{ fontSize: 18 }}>{avgMoodData?.emoji ?? "😐"}</Text>
              </View>
              <Text style={[styles.statNum, { color: "#7C3AED" }]}>
                {avgMoodNum > 0 ? avgMoodNum.toFixed(1) : "—"}
              </Text>
              <Text style={styles.statLabel}>Avg Mood</Text>
            </LinearGradient>
          </Animated.View>

          {/* Pro upgrade card */}
          <Animated.View entering={FadeInDown.delay(140).springify()} style={styles.proCard}>
            <LinearGradient
              colors={["#0D0825", "#1A1040", "#2D1B69"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.proGradient}
            >
              {/* Decorative glows */}
              <View style={styles.proGlow1} />
              <View style={styles.proGlow2} />

              <View style={{ flex: 1, zIndex: 1 }}>
                <View style={styles.freePill}>
                  <View style={styles.freePillDot} />
                  <Text style={styles.freePillText}>FREE PLAN</Text>
                </View>
                <Text style={styles.proTitle}>Upgrade to Pro</Text>
                <Text style={styles.proSubtitle}>
                  Unlock AI insights, unlimited history & guided programs
                </Text>
                <View style={styles.proFeatures}>
                  {[
                    { text: "Advanced analytics", icon: "bar-chart-2" },
                    { text: "AI coaching", icon: "message-circle" },
                    { text: "Sleep tracker", icon: "moon" },
                  ].map((f) => (
                    <View key={f.text} style={styles.proFeatureRow}>
                      <View style={styles.proFeatureCheck}>
                        <Feather name="check" size={10} color="#A78BFA" />
                      </View>
                      <Text style={styles.proFeatureText}>{f.text}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={{ alignItems: "center", justifyContent: "center", paddingLeft: 16, zIndex: 1 }}>
                <TouchableOpacity
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
                  activeOpacity={0.88}
                  style={styles.upgradeBtn}
                >
                  <LinearGradient
                    colors={["#6C63FF", "#9B5CF6"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.upgradeBtnGrad}
                  >
                    <Feather name="zap" size={16} color="#fff" />
                    <Text style={styles.upgradeBtnText}>Upgrade</Text>
                    <Text style={styles.upgradeBtnPrice}>$4.99/mo</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Stars */}
              <View style={styles.starsDeco}>
                <Text style={[styles.star, { opacity: 0.5, fontSize: 12 }]}>✦</Text>
                <Text style={[styles.star, { opacity: 0.3, fontSize: 8 }]}>✦</Text>
                <Text style={[styles.star, { opacity: 0.2, fontSize: 6 }]}>✦</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Notifications */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Notifications</Text>
            <ToggleRow icon="bell" iconColor="#6C63FF" label="Push Notifications" subtitle="Daily check-in prompts and insights" value={notifications} onChange={setNotifications} colors={colors} />
            <ToggleRow icon="clock" iconColor="#7C3AED" label="Daily Reminders" subtitle="Remind me to check in each day" value={reminders} onChange={setReminders} colors={colors} noBorder />
          </Animated.View>

          {/* Appearance */}
          <Animated.View entering={FadeInDown.delay(240).springify()} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Appearance</Text>
            <ToggleRow icon="moon" iconColor="#8B5CF6" label="Dark Mode" subtitle="Easier on the eyes at night" value={darkMode} onChange={setDarkMode} colors={colors} noBorder />
          </Animated.View>

          {/* Privacy */}
          <Animated.View entering={FadeInDown.delay(280).springify()} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Privacy & Data</Text>
            <ChevronRow icon="lock" iconColor="#6C63FF" label="Privacy Settings" subtitle="Control who sees your data" colors={colors} onPress={() => router.push("/settings-pages?page=privacy")} />
            <ChevronRow icon="download" iconColor="#7C3AED" label="Export My Data" subtitle="Download all your entries" colors={colors} onPress={() => router.push("/settings-pages?page=export")} />
            <ChevronRow icon="shield" iconColor="#A78BFA" label="Data & Security" subtitle="How we protect your information" colors={colors} noBorder onPress={() => router.push("/settings-pages?page=security")} />
          </Animated.View>

          {/* Support */}
          <Animated.View entering={FadeInDown.delay(320).springify()} style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Support</Text>
            <ChevronRow icon="help-circle" iconColor="#6C63FF" label="Help & FAQ" colors={colors} onPress={() => router.push("/settings-pages?page=help")} />
            <ChevronRow icon="star" iconColor="#F59E0B" label="Rate MindMate" badgeText="♥ 4.8" badgeColor="#F59E0B" colors={colors} onPress={() => router.push("/settings-pages?page=rate")} />
            <ChevronRow icon="message-square" iconColor="#7C3AED" label="Send Feedback" colors={colors} noBorder onPress={() => router.push("/settings-pages?page=feedback")} />
          </Animated.View>

          {/* App info */}
          <Animated.View entering={FadeInUp.delay(360).springify()} style={styles.appInfo}>
            <LinearGradient colors={["#6C63FF18", "#A78BFA08"]} style={styles.appInfoInner}>
              <Text style={styles.appInfoEmoji}>💜</Text>
              <Text style={[styles.appInfoName, { color: colors.foreground }]}>MindMate</Text>
              <Text style={[styles.appInfoVersion, { color: colors.mutedForeground }]}>Version 1.0.0 · Free Plan</Text>
              <Text style={[styles.appInfoTagline, { color: colors.mutedForeground }]}>
                Your daily mental wellness companion
              </Text>
              <View style={styles.appInfoDots}>
                {["#6C63FF", "#8B5CF6", "#A78BFA"].map((c, i) => (
                  <View key={i} style={[styles.appInfoDot, { backgroundColor: c }]} />
                ))}
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Logout */}
          <Animated.View entering={FadeInUp.delay(400).springify()}>
            <TouchableOpacity
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                Alert.alert(
                  "Log Out",
                  "Are you sure? Your local data will be preserved.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Log Out", style: "destructive", onPress: () => {} },
                  ]
                );
              }}
              activeOpacity={0.85}
              style={[styles.logoutBtn, { borderColor: "#FF4D4D25", backgroundColor: "#FF4D4D08" }]}
            >
              <Feather name="log-out" size={17} color="#FF4D4D" />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </Animated.View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingBottom: 32,
    paddingHorizontal: 20,
    overflow: "hidden",
  },
  heroDecor1: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -60,
    right: -50,
  },
  heroDecor2: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.05)",
    bottom: -40,
    left: -20,
  },
  heroDecor3: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.04)",
    top: 60,
    left: 30,
  },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    padding: 4,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    borderRadius: 46,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarEmoji: { fontSize: 42 },
  avatarOnline: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#A8FF78",
    borderWidth: 2.5,
    borderColor: "#6C63FF",
  },
  heroName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 16,
  },
  memberSince: {
    color: "rgba(255,255,255,0.68)",
    fontSize: 13,
  },
  editPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 22,
  },
  editPillText: {
    color: "#6C63FF",
    fontSize: 13,
    fontWeight: "700",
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
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 6,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  statNum: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: "#9B92C4",
    fontWeight: "600",
    textAlign: "center",
  },
  proCard: {
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 16,
  },
  proGradient: {
    flexDirection: "row",
    padding: 22,
    position: "relative",
    overflow: "hidden",
  },
  proGlow1: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#6C63FF30",
    top: -40,
    right: 60,
  },
  proGlow2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#A78BFA20",
    bottom: -30,
    left: 40,
  },
  freePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(108,99,255,0.35)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(108,99,255,0.4)",
  },
  freePillDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#A78BFA",
  },
  freePillText: {
    color: "#A78BFA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  proTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 5,
    letterSpacing: -0.4,
  },
  proSubtitle: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  proFeatures: { gap: 6 },
  proFeatureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  proFeatureCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(167,139,250,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  proFeatureText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontWeight: "500",
  },
  upgradeBtn: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 10,
  },
  upgradeBtnGrad: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: "center",
    gap: 5,
  },
  upgradeBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  upgradeBtnPrice: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "500",
  },
  starsDeco: {
    position: "absolute",
    top: 14,
    right: 14,
    gap: 3,
    alignItems: "flex-end",
  },
  star: { color: "#fff" },
  section: {
    borderRadius: 22,
    borderWidth: 0.5,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 12,
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  settingHint: { fontSize: 12 },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 4,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
  appInfo: {
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 12,
  },
  appInfoInner: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 20,
    gap: 5,
  },
  appInfoEmoji: { fontSize: 32, marginBottom: 4 },
  appInfoName: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  appInfoVersion: { fontSize: 12 },
  appInfoTagline: { fontSize: 12, fontStyle: "italic", textAlign: "center" },
  appInfoDots: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  appInfoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  logoutText: {
    color: "#FF4D4D",
    fontSize: 15,
    fontWeight: "700",
  },
});
