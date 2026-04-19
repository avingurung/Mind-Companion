import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useMoodStore } from "@/context/MoodContext";

const MOODS = [
  { emoji: "😔", label: "Sad", value: 1, color: "#6B7DB3" },
  { emoji: "😕", label: "Low", value: 2, color: "#8B85C1" },
  { emoji: "😐", label: "Okay", value: 3, color: "#A78BFA" },
  { emoji: "🙂", label: "Good", value: 4, color: "#7C3AED" },
  { emoji: "😄", label: "Great", value: 5, color: "#6C63FF" },
];

const EXERCISES = [
  {
    id: "1",
    title: "4-7-8 Breathing",
    subtitle: "Calm your nervous system",
    duration: "5 min",
    icon: "lungs",
    color: "#6C63FF",
  },
  {
    id: "2",
    title: "Body Scan Meditation",
    subtitle: "Release tension head to toe",
    duration: "10 min",
    icon: "human",
    color: "#A78BFA",
  },
  {
    id: "3",
    title: "Gratitude Practice",
    subtitle: "Shift your perspective",
    duration: "3 min",
    icon: "heart-outline",
    color: "#7C3AED",
  },
  {
    id: "4",
    title: "Progressive Relaxation",
    subtitle: "Deep muscle relaxation",
    duration: "8 min",
    icon: "yoga",
    color: "#8B5CF6",
  },
];

function MoodButton({
  mood,
  isSelected,
  onPress,
}: {
  mood: (typeof MOODS)[0];
  isSelected: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1.0, { damping: 12 })
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={handlePress}
        style={[
          styles.moodButton,
          isSelected && {
            borderColor: mood.color,
            borderWidth: 2,
            backgroundColor: mood.color + "20",
          },
        ]}
        activeOpacity={0.8}
      >
        <Text style={styles.moodEmoji}>{mood.emoji}</Text>
        <Text
          style={[
            styles.moodLabel,
            isSelected && { color: mood.color, fontWeight: "600" },
          ]}
        >
          {mood.label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ExerciseCard({ exercise }: { exercise: (typeof EXERCISES)[0] }) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, { marginBottom: 12 }]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPressIn={() => {
          scale.value = withSpring(0.97);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      >
        <View
          style={[
            styles.exerciseCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.exerciseIconContainer,
              { backgroundColor: exercise.color + "20" },
            ]}
          >
            <MaterialCommunityIcons
              name={exercise.icon as any}
              size={24}
              color={exercise.color}
            />
          </View>
          <View style={styles.exerciseInfo}>
            <Text style={[styles.exerciseTitle, { color: colors.foreground }]}>
              {exercise.title}
            </Text>
            <Text
              style={[
                styles.exerciseSubtitle,
                { color: colors.mutedForeground },
              ]}
            >
              {exercise.subtitle}
            </Text>
          </View>
          <View
            style={[
              styles.durationBadge,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Text style={[styles.durationText, { color: colors.primary }]}>
              {exercise.duration}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { todayMood, setTodayMood } = useMoodStore();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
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

  const insight = {
    text: "Taking just 5 minutes to check in with your feelings can reduce stress by up to 30%. You're doing great by being here.",
    tag: "Daily Insight",
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: topPadding + 16,
            paddingBottom: bottomPadding + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {greeting()}
            </Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>
              How are you today?
            </Text>
            <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
              {todayDate}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.notifButton,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
            }
          >
            <Feather name="bell" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Mood Check-in */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.moodCard}
        >
          <Text style={styles.moodCardTitle}>How are you feeling?</Text>
          <Text style={styles.moodCardSubtitle}>Tap to check in your mood</Text>
          <View style={styles.moodRow}>
            {MOODS.map((mood) => (
              <MoodButton
                key={mood.value}
                mood={mood}
                isSelected={todayMood === mood.value}
                onPress={() => setTodayMood(mood.value)}
              />
            ))}
          </View>
          {todayMood !== null && (
            <Text style={styles.moodSelectedText}>
              Feeling {MOODS.find((m) => m.value === todayMood)?.label} today
            </Text>
          )}
        </LinearGradient>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: "#6C63FF" }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(tabs)/chat");
            }}
            activeOpacity={0.85}
          >
            <Feather name="wind" size={26} color="#fff" />
            <Text style={styles.quickActionText}>Breathe</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: "#A78BFA" }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(tabs)/mood");
            }}
            activeOpacity={0.85}
          >
            <Feather name="book-open" size={26} color="#fff" />
            <Text style={styles.quickActionText}>Journal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: "#7C3AED" }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(tabs)/chat");
            }}
            activeOpacity={0.85}
          >
            <Feather name="message-circle" size={26} color="#fff" />
            <Text style={styles.quickActionText}>AI Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: "#8B5CF6" }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/(tabs)/profile");
            }}
            activeOpacity={0.85}
          >
            <Feather name="moon" size={26} color="#fff" />
            <Text style={styles.quickActionText}>Sleep</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Insight */}
        <View
          style={[
            styles.insightCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.insightHeader}>
            <View
              style={[
                styles.insightTag,
                { backgroundColor: colors.secondary },
              ]}
            >
              <Feather name="zap" size={12} color={colors.primary} />
              <Text
                style={[styles.insightTagText, { color: colors.primary }]}
              >
                {insight.tag}
              </Text>
            </View>
          </View>
          <Text style={[styles.insightText, { color: colors.foreground }]}>
            {insight.text}
          </Text>
          <View style={styles.insightFooter}>
            <TouchableOpacity
              style={[styles.saveBtn, { borderColor: colors.border }]}
            >
              <Feather name="bookmark" size={14} color={colors.mutedForeground} />
              <Text style={[styles.saveBtnText, { color: colors.mutedForeground }]}>
                Save
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.shareBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="share-2" size={14} color="#fff" />
              <Text style={styles.shareBtnText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recommended Exercises */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Recommended for You
        </Text>
        {EXERCISES.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 2,
  },
  dateText: {
    fontSize: 13,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  moodCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 28,
  },
  moodCardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  moodCardSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 20,
  },
  moodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  moodButton: {
    alignItems: "center",
    padding: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    minWidth: 52,
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "rgba(255,255,255,0.85)",
  },
  moodSelectedText: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  quickAction: {
    width: "47%",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  quickActionText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  insightCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 28,
  },
  insightHeader: {
    flexDirection: "row",
    marginBottom: 12,
  },
  insightTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  insightTagText: {
    fontSize: 12,
    fontWeight: "600",
  },
  insightText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  insightFooter: {
    flexDirection: "row",
    gap: 10,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: "500",
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  shareBtnText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#fff",
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 14,
  },
  exerciseIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  exerciseSubtitle: {
    fontSize: 13,
  },
  durationBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  durationText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
