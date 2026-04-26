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
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
  FadeInRight,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useMoodStore, MoodEntry } from "@/context/MoodContext";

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

const { width } = Dimensions.get("window");

const MOODS = [
  { emoji: "😔", label: "Sad",     value: 1, color: "#6B7DB3" },
  { emoji: "😰", label: "Anxious", value: 2, color: "#F59E0B" },
  { emoji: "😐", label: "Okay",    value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good",    value: 4, color: "#7C3AED" },
  { emoji: "🤩", label: "Amazing", value: 5, color: "#6C63FF" },
];

const QUICK_ACTIONS = [
  { icon: "wind",           label: "Breathe",  subtitle: "Calm your mind",  color: ["#1E1C3A", "#252348"] as [string, string], route: "/breathing"    },
  { icon: "book-open",      label: "Journal",  subtitle: "Write it out",    color: ["#1D1A38", "#242146"] as [string, string], route: "/journal"      },
  { icon: "message-circle", label: "AI Chat",  subtitle: "Talk to AI",      color: ["#1C1A3C", "#232244"] as [string, string], route: "/(tabs)/chat"  },
  { icon: "moon",           label: "Sleep",    subtitle: "Rest well",       color: ["#191730", "#201E3E"] as [string, string], route: "/sleep"        },
];

const EXERCISES = [
  { id: "1", title: "4-7-8 Breathing",       subtitle: "Calm your nervous system", duration: "5 min",  icon: "lungs",        color: "#6C63FF", route: "/breathing",  haptic: true  },
  { id: "2", title: "Body Scan Meditation",   subtitle: "Release tension head to toe", duration: "10 min", icon: "human",      color: "#A78BFA", route: "/meditation", haptic: false },
  { id: "3", title: "Gratitude Practice",     subtitle: "Shift your perspective",   duration: "3 min",  icon: "heart-outline",color: "#7C3AED", route: "/gratitude",  haptic: false },
  { id: "4", title: "Progressive Relaxation", subtitle: "Deep muscle relaxation",   duration: "8 min",  icon: "yoga",         color: "#8B5CF6", route: "/relaxation", haptic: true  },
];

function MoodButton({
  mood,
  isSelected,
  index,
}: {
  mood: (typeof MOODS)[0];
  isSelected: boolean;
  index: number;
}) {
  const scale = useSharedValue(1);
  const glow  = useSharedValue(0);

  useEffect(() => {
    if (isSelected) {
      glow.value  = withTiming(1, { duration: 300 });
      scale.value = withSpring(1.08, { damping: 10 });
    } else {
      glow.value  = withTiming(0, { duration: 300 });
      scale.value = withSpring(1, { damping: 10 });
    }
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(1.3, { damping: 6 }, () => {
      scale.value = withSpring(1.08, { damping: 12 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/checkin", params: { mood: String(mood.value) } });
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={animatedStyle}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <View
          style={[
            styles.moodButton,
            isSelected && { backgroundColor: mood.color + "30", borderColor: mood.color, borderWidth: 2 },
            !isSelected && { backgroundColor: "rgba(255,255,255,0.12)", borderColor: "transparent", borderWidth: 2 },
          ]}
        >
          <Text style={styles.moodEmoji}>{mood.emoji}</Text>
          <Text style={[styles.moodLabel, isSelected && { color: "#fff", fontWeight: "700" }]}>
            {mood.label}
          </Text>
          {isSelected && <View style={[styles.moodDot, { backgroundColor: mood.color }]} />}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function QuickActionCard({ action, index }: { action: (typeof QUICK_ACTIONS)[0]; index: number }) {
  const scale         = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      entering={FadeInDown.delay(160 + index * 60).springify()}
      style={[animatedStyle, styles.quickActionWrapper]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => { scale.value = withSpring(0.93, { damping: 12 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push(action.route as any);
        }}
      >
        <LinearGradient
          colors={action.color}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.quickAction}
        >
          <View style={styles.quickActionTop}>
            <View style={styles.quickActionIconBox}>
              <Feather name={action.icon as any} size={20} color="#fff" />
            </View>
            <View style={styles.quickActionArrowBox}>
              <Feather name="arrow-up-right" size={13} color="rgba(255,255,255,0.8)" />
            </View>
          </View>
          <View style={styles.quickActionBottom}>
            <Text style={styles.quickActionLabel}>{action.label}</Text>
            <Text style={styles.quickActionSub}>{action.subtitle}</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ExerciseCard({ exercise, index }: { exercise: (typeof EXERCISES)[0]; index: number }) {
  const colors        = useColors();
  const scale         = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 80).springify()}
      style={[animatedStyle, { marginBottom: 12 }]}
    >
      <TouchableOpacity
        activeOpacity={0.85}
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 12 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
        onPress={() => {
          if (exercise.haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push(exercise.route as any);
        }}
      >
        <View style={[styles.exerciseCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient
            colors={[exercise.color + "30", exercise.color + "15"]}
            style={styles.exerciseIconContainer}
          >
            <MaterialCommunityIcons name={exercise.icon as any} size={24} color={exercise.color} />
          </LinearGradient>
          <View style={styles.exerciseInfo}>
            <Text style={[styles.exerciseTitle, { color: colors.foreground }]}>{exercise.title}</Text>
            <Text style={[styles.exerciseSubtitle, { color: colors.mutedForeground }]}>{exercise.subtitle}</Text>
          </View>
          <View style={[styles.durationBadge, { backgroundColor: exercise.color + "15" }]}>
            <Text style={[styles.durationText, { color: exercise.color }]}>{exercise.duration}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const { todayMood, history } = useMoodStore();
  const streak = useMemo(() => calcStreak(history), [history]);

  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const selectedMoodData = MOODS.find((m) => m.value === todayMood);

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
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{greeting()},</Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>MindMate User</Text>
            <Text style={[styles.dateText, { color: colors.mutedForeground }]}>{todayDate}</Text>
          </View>

          {/* ✅ Bell navigates to /notifications */}
          <TouchableOpacity
            style={[styles.notifButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/notifications");
            }}
          >
            <Feather name="bell" size={20} color={colors.primary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Mood Card */}
        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <LinearGradient
            colors={["#1E1C3A", "#252348", "#1C1A38"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.moodCard}
          >
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />

            <View style={styles.moodCardTop}>
              <View style={{ flex: 1 }}>
                <View style={styles.moodCardBadge}>
                  <View style={styles.moodCardBadgeDot} />
                  <Text style={styles.moodCardBadgeText}>Daily check-in</Text>
                </View>
                <Text style={styles.moodCardTitle}>How are you feeling?</Text>
                <Text style={styles.moodCardSubtitle}>
                  {todayMood ? `Feeling ${selectedMoodData?.label} today` : "Tap an emoji below"}
                </Text>
              </View>
              <TouchableOpacity style={styles.moodCardCta} onPress={() => router.push("/checkin")}>
                <Text style={styles.moodCardCtaText}>{todayMood ? "Update" : "Check in"}</Text>
                <Feather name="arrow-right" size={13} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.moodRow}>
              {MOODS.map((mood, index) => (
                <MoodButton key={mood.value} mood={mood} isSelected={todayMood === mood.value} index={index} />
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(160).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          </View>
        </Animated.View>
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map((action, index) => (
            <QuickActionCard key={action.label} action={action} index={index} />
          ))}
        </View>

        {/* Daily Insight */}
        <Animated.View entering={FadeInDown.delay(340).springify()}>
          <LinearGradient colors={["rgba(251,191,36,0.09)", "rgba(245,158,11,0.04)"]} style={[styles.insightCard, { borderColor: "rgba(251,191,36,0.14)" }]}>
            <View style={styles.insightHeader}>
              <View style={styles.insightTag}>
                <Feather name="zap" size={12} color="#FCD34D" />
                <Text style={styles.insightTagText}>Daily Insight</Text>
              </View>
              <TouchableOpacity>
                <Feather name="bookmark" size={16} color="#FCD34D" />
              </TouchableOpacity>
            </View>
            <Text style={styles.insightText}>
              Taking just 5 minutes to check in with your feelings can reduce stress by up to 30%. You're doing great by being here. 💜
            </Text>
            <TouchableOpacity style={styles.shareBtn}>
              <Feather name="share-2" size={14} color="#FCD34D" />
              <Text style={styles.shareBtnText}>Share this insight</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* Recommended Exercises */}
        <Animated.View entering={FadeInDown.delay(420).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recommended for You</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {EXERCISES.map((exercise, index) => (
          <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
        ))}

        {/* Streak Card */}
        <Animated.View entering={FadeInDown.delay(600).springify()} style={styles.streakCard}>
          <LinearGradient colors={["#1A1040", "#2D1B69"]} style={styles.streakGradient}>
            <View style={styles.streakLeft}>
              <Text style={styles.streakBigFire}>🔥</Text>
              <View>
                <Text style={styles.streakBigNum}>
                  {streak > 0 ? `${streak} Day Streak` : "Keep Your Streak!"}
                </Text>
                <Text style={styles.streakBigSub}>
                  {streak === 0
                    ? "Check in daily to build your habit"
                    : streak === 1
                    ? "Great start! Come back tomorrow."
                    : streak < 7
                    ? `${7 - streak} more days to a week!`
                    : "Incredible consistency!"}
                </Text>
              </View>
            </View>
            <View style={styles.streakRings}>
              {[...Array(7)].map((_, i) => (
                <View key={i} style={[styles.streakRing, { backgroundColor: i < streak ? "#6C63FF" : "rgba(255,255,255,0.15)" }]} />
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  greeting: { fontSize: 14, marginBottom: 2 },
  userName: { fontSize: 26, fontWeight: "800", marginBottom: 2, letterSpacing: -0.5 },
  dateText: { fontSize: 13 },
  notifButton: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  notifDot: { position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: "#FF4B6E", borderWidth: 1.5, borderColor: "#fff" },
  moodCard: { borderRadius: 28, padding: 24, marginBottom: 28, overflow: "hidden", borderWidth: 1, borderColor: "rgba(108,99,255,0.18)" },
  decorCircle1: { position: "absolute", width: 160, height: 160, borderRadius: 80, backgroundColor: "rgba(108,99,255,0.06)", top: -40, right: -30 },
  decorCircle2: { position: "absolute", width: 100, height: 100, borderRadius: 50, backgroundColor: "rgba(108,99,255,0.04)", bottom: -20, left: 40 },
  moodCardBadge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  moodCardBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#A78BFA" },
  moodCardBadgeText: { fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: "500", textTransform: "uppercase", letterSpacing: 0.8 },
  moodCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22, gap: 12 },
  moodCardTitle: { fontSize: 20, fontWeight: "800", color: "rgba(255,255,255,0.92)", marginBottom: 4, letterSpacing: -0.3 },
  moodCardSubtitle: { fontSize: 13, color: "rgba(255,255,255,0.5)" },
  moodCardCta: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,255,255,0.08)", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  moodCardCtaText: { fontSize: 12, fontWeight: "700", color: "rgba(255,255,255,0.8)" },
  moodRow: { flexDirection: "row", justifyContent: "space-between" },
  moodButton: { alignItems: "center", padding: 10, borderRadius: 18, minWidth: 54, position: "relative" },
  moodEmoji: { fontSize: 30, marginBottom: 5 },
  moodLabel: { fontSize: 10, fontWeight: "500", color: "rgba(255,255,255,0.8)" },
  moodDot: { position: "absolute", bottom: 4, width: 4, height: 4, borderRadius: 2 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  sectionTitle: { fontSize: 19, fontWeight: "800", letterSpacing: -0.3 },
  seeAllText: { fontSize: 14, fontWeight: "600" },
  quickActionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 28 },
  quickActionWrapper: { width: "47.5%" },
  quickAction: { borderRadius: 26, padding: 18, minHeight: 130, overflow: "hidden", borderWidth: 1, borderColor: "rgba(108,99,255,0.18)" },
  quickActionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 },
  quickActionIconBox: { width: 46, height: 46, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  quickActionArrowBox: { width: 28, height: 28, borderRadius: 9, backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  quickActionBottom: { gap: 3 },
  quickActionLabel: { color: "rgba(255,255,255,0.92)", fontSize: 16, fontWeight: "800", letterSpacing: -0.3 },
  quickActionSub: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: "500" },
  insightCard: { borderRadius: 22, padding: 20, borderWidth: 1, marginBottom: 28 },
  insightHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  insightTag: { flexDirection: "row", alignItems: "center", gap: 5 },
  insightTagText: { fontSize: 12, fontWeight: "700", color: "#FCD34D", textTransform: "uppercase", letterSpacing: 0.5 },
  insightText: { fontSize: 15, lineHeight: 23, color: "rgba(253,230,138,0.75)", marginBottom: 16, fontWeight: "500" },
  shareBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  shareBtnText: { fontSize: 13, fontWeight: "600", color: "rgba(252,211,77,0.7)" },
  exerciseCard: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 20, borderWidth: 1, gap: 14 },
  exerciseIconContainer: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  exerciseInfo: { flex: 1 },
  exerciseTitle: { fontSize: 15, fontWeight: "700", marginBottom: 3, letterSpacing: -0.2 },
  exerciseSubtitle: { fontSize: 13 },
  durationBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  durationText: { fontSize: 12, fontWeight: "700" },
  streakCard: { borderRadius: 24, overflow: "hidden", marginTop: 4 },
  streakGradient: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 18, borderWidth: 1, borderColor: "rgba(108,99,255,0.3)" },
  streakLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  streakBigFire: { fontSize: 36 },
  streakBigNum: { color: "#fff", fontSize: 17, fontWeight: "800", marginBottom: 3, letterSpacing: -0.3 },
  streakBigSub: { color: "rgba(255,255,255,0.65)", fontSize: 12, maxWidth: 160 },
  streakRings: { flexDirection: "row", gap: 5 },
  streakRing: { width: 10, height: 10, borderRadius: 5 },
});
