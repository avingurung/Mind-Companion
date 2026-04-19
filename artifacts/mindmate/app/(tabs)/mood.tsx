import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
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

const TAGS = [
  "Work", "Family", "Health", "Sleep", "Exercise",
  "Social", "Anxiety", "Gratitude", "Creativity", "Nature",
];

function MoodPill({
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

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={() => {
          scale.value = withSpring(1.15, {}, () => {
            scale.value = withSpring(1);
          });
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={[
          styles.moodPill,
          isSelected && {
            backgroundColor: mood.color,
            borderColor: mood.color,
          },
        ]}
        activeOpacity={0.8}
      >
        <Text style={styles.moodEmoji}>{mood.emoji}</Text>
        <Text style={[styles.moodPillLabel, isSelected && { color: "#fff" }]}>
          {mood.label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function MoodScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history, addEntry, todayMood, setTodayMood } = useMoodStore();
  const [journalText, setJournalText] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSave = () => {
    if (todayMood !== null) {
      addEntry({
        id: Date.now().toString(),
        mood: todayMood,
        note: journalText,
        tags: selectedTags,
        date: new Date().toISOString(),
      });
      setJournalText("");
      setSelectedTags([]);
      setSaved(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const last7 = history.slice(-7);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Mood Journal
        </Text>
        <Text style={[styles.screenSubtitle, { color: colors.mutedForeground }]}>
          Track how you feel, every day
        </Text>

        {/* Mood Selector */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            How are you feeling?
          </Text>
          <View style={styles.moodRow}>
            {MOODS.map((mood) => (
              <MoodPill
                key={mood.value}
                mood={mood}
                isSelected={todayMood === mood.value}
                onPress={() => setTodayMood(mood.value)}
              />
            ))}
          </View>
        </View>

        {/* Journal Entry */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Journal Entry
          </Text>
          <TextInput
            style={[
              styles.journalInput,
              { color: colors.foreground, borderColor: colors.border },
            ]}
            placeholder="What's on your mind today? Write freely..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            value={journalText}
            onChangeText={setJournalText}
            textAlignVertical="top"
          />
          <Text style={[styles.tagLabel, { color: colors.mutedForeground }]}>
            Add tags
          </Text>
          <View style={styles.tagsWrap}>
            {TAGS.map((tag) => (
              <TouchableOpacity
                key={tag}
                onPress={() => toggleTag(tag)}
                style={[
                  styles.tag,
                  {
                    backgroundColor: selectedTags.includes(tag)
                      ? colors.primary
                      : colors.secondary,
                    borderColor: selectedTags.includes(tag)
                      ? colors.primary
                      : colors.border,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.tagText,
                    {
                      color: selectedTags.includes(tag)
                        ? "#fff"
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            onPress={handleSave}
            style={[
              styles.saveBtn,
              {
                backgroundColor:
                  todayMood !== null ? colors.primary : colors.muted,
              },
            ]}
            activeOpacity={0.85}
            disabled={todayMood === null}
          >
            <Feather name={saved ? "check" : "save"} size={18} color="#fff" />
            <Text style={styles.saveBtnText}>
              {saved ? "Saved!" : "Save Entry"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mood History Chart */}
        {last7.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Last 7 Days
            </Text>
            <View style={styles.historyChart}>
              {last7.map((entry) => {
                const mood = MOODS.find((m) => m.value === entry.mood);
                const date = new Date(entry.date);
                const dayName = date.toLocaleDateString("en-US", {
                  weekday: "short",
                });
                return (
                  <View key={entry.id} style={styles.historyDay}>
                    <View
                      style={[
                        styles.historyBar,
                        {
                          height: entry.mood * 18 + 10,
                          backgroundColor: mood?.color ?? colors.primary,
                        },
                      ]}
                    />
                    <Text style={styles.historyEmoji}>{mood?.emoji}</Text>
                    <Text style={[styles.historyLabel, { color: colors.mutedForeground }]}>
                      {dayName}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Past Entries */}
        {history.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Past Entries
            </Text>
            {[...history].reverse().slice(0, 5).map((entry) => {
              const mood = MOODS.find((m) => m.value === entry.mood);
              const date = new Date(entry.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });
              return (
                <View
                  key={entry.id}
                  style={[
                    styles.entryCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.entryMoodDot,
                      { backgroundColor: mood?.color ?? colors.primary },
                    ]}
                  >
                    <Text style={{ fontSize: 18 }}>{mood?.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={[styles.entryMoodName, { color: colors.foreground }]}>
                        {mood?.label}
                      </Text>
                      <Text style={[styles.entryDate, { color: colors.mutedForeground }]}>
                        {date}
                      </Text>
                    </View>
                    {entry.note ? (
                      <Text
                        style={[styles.entryNote, { color: colors.mutedForeground }]}
                        numberOfLines={2}
                      >
                        {entry.note}
                      </Text>
                    ) : null}
                    {entry.tags.length > 0 && (
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                        {entry.tags.map((tag) => (
                          <View
                            key={tag}
                            style={[styles.entryTag, { backgroundColor: colors.secondary }]}
                          >
                            <Text style={[styles.entryTagText, { color: colors.primary }]}>
                              {tag}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  moodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  moodPill: {
    alignItems: "center",
    padding: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: "rgba(108,99,255,0.08)",
    minWidth: 52,
  },
  moodEmoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  moodPillLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#9B92C4",
  },
  journalInput: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    minHeight: 100,
    marginBottom: 16,
  },
  tagLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 10,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
    marginTop: 8,
  },
  historyChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    paddingTop: 16,
  },
  historyDay: {
    alignItems: "center",
    gap: 4,
  },
  historyBar: {
    width: 28,
    borderRadius: 8,
  },
  historyEmoji: {
    fontSize: 16,
  },
  historyLabel: {
    fontSize: 11,
  },
  entryCard: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
    alignItems: "flex-start",
  },
  entryMoodDot: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.85,
  },
  entryMoodName: {
    fontSize: 14,
    fontWeight: "600",
  },
  entryDate: {
    fontSize: 13,
  },
  entryNote: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  entryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  entryTagText: {
    fontSize: 11,
    fontWeight: "500",
  },
});
