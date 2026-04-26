import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  PanResponder,
  Platform,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useMoodStore } from "@/context/MoodContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MOODS = [
  { emoji: "😔", label: "Sad",     value: 1, color: "#6B7DB3", bg: "#6B7DB325" },
  { emoji: "😰", label: "Anxious", value: 2, color: "#F59E0B", bg: "#F59E0B20" },
  { emoji: "😐", label: "Okay",    value: 3, color: "#A78BFA", bg: "#A78BFA22" },
  { emoji: "🙂", label: "Good",    value: 4, color: "#7C3AED", bg: "#7C3AED22" },
  { emoji: "🤩", label: "Amazing", value: 5, color: "#6C63FF", bg: "#6C63FF22" },
];

const SLIDER_MIN = 1;
const SLIDER_MAX = 10;
const TRACK_PADDING = 20;

function AnimatedMoodButton({
  mood,
  isSelected,
  onPress,
}: {
  mood: (typeof MOODS)[0];
  isSelected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: interpolate(glow.value, [0, 1], [0, 0.35], Extrapolation.CLAMP),
    shadowRadius: interpolate(glow.value, [0, 1], [0, 16], Extrapolation.CLAMP),
  }));

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withSpring(0.88, { damping: 8, stiffness: 300 }),
      withSpring(1.12, { damping: 10, stiffness: 280 }),
      withSpring(1.0, { damping: 14, stiffness: 200 })
    );
    glow.value = withTiming(1, { duration: 200 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, []);

  const isSelected_ = isSelected;

  return (
    <Animated.View
      style={[
        containerStyle,
        {
          shadowColor: mood.color,
          shadowOffset: { width: 0, height: 4 },
          elevation: isSelected_ ? 8 : 0,
        },
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={[
          styles.moodBtn,
          {
            backgroundColor: isSelected_ ? mood.bg : colors.card,
            borderColor: isSelected_ ? mood.color : colors.border,
            borderWidth: isSelected_ ? 2.5 : 1.5,
          },
        ]}
      >
        <Text style={styles.moodBtnEmoji}>{mood.emoji}</Text>
        <Text style={[styles.moodBtnLabel, { color: isSelected_ ? mood.color : "#9B92C4", fontWeight: isSelected_ ? "700" : "500" }]}>
          {mood.label}
        </Text>
        {isSelected_ && (
          <View style={[styles.selectedDot, { backgroundColor: mood.color }]} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

function EnergySlider({
  value,
  onChange,
  colors,
}: {
  value: number;
  onChange: (v: number) => void;
  colors: ReturnType<typeof useColors>;
}) {
  const trackWidthRef = useRef(0);
  const trackWidthSV  = useSharedValue(0);
  const fillAnim      = useSharedValue((value - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN));

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillAnim.value * 100}%`,
  }));

  const thumbStyle = useAnimatedStyle(() => {
    const usable = Math.max(0, trackWidthSV.value - TRACK_PADDING * 2);
    return { left: TRACK_PADDING + fillAnim.value * usable - 14 };
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const x = evt.nativeEvent.locationX - TRACK_PADDING;
        const usableWidth = trackWidthRef.current - TRACK_PADDING * 2;
        if (usableWidth <= 0) return;
        const ratio = Math.max(0, Math.min(1, x / usableWidth));
        const newVal = Math.round(ratio * (SLIDER_MAX - SLIDER_MIN) + SLIDER_MIN);
        fillAnim.value = withSpring(ratio, { damping: 20 });
        onChange(newVal);
        Haptics.selectionAsync();
      },
      onPanResponderMove: (evt) => {
        const x = evt.nativeEvent.locationX - TRACK_PADDING;
        const usableWidth = trackWidthRef.current - TRACK_PADDING * 2;
        if (usableWidth <= 0) return;
        const ratio = Math.max(0, Math.min(1, x / usableWidth));
        const newVal = Math.round(ratio * (SLIDER_MAX - SLIDER_MIN) + SLIDER_MIN);
        fillAnim.value = ratio;
        onChange(newVal);
      },
    })
  ).current;

  const energyLabel = value <= 2 ? "Very Low" : value <= 4 ? "Low" : value <= 6 ? "Moderate" : value <= 8 ? "High" : "Very High";
  const energyColor = value <= 3 ? "#6B7DB3" : value <= 6 ? "#A78BFA" : "#6C63FF";

  return (
    <View style={styles.sliderWrapper}>
      <View style={styles.sliderLabelRow}>
        <Text style={[styles.sliderLabel, { color: colors.foreground }]}>Energy Level</Text>
        <View style={[styles.energyBadge, { backgroundColor: energyColor + "22", borderColor: energyColor + "55" }]}>
          <Text style={[styles.energyBadgeText, { color: energyColor }]}>{value} · {energyLabel}</Text>
        </View>
      </View>

      <View
        style={styles.sliderTrackContainer}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          trackWidthRef.current = w;
          trackWidthSV.value = w;
        }}
        {...panResponder.panHandlers}
        hitSlop={{ top: 16, bottom: 16 }}
      >
        {/* Background track */}
        <View style={[styles.sliderTrack, { backgroundColor: colors.border }]}>
          {/* Fill */}
          <Animated.View style={[styles.sliderFill, fillStyle, { backgroundColor: energyColor }]} />
        </View>
        {/* Thumb */}
        <Animated.View style={[styles.sliderThumb, thumbStyle, { borderColor: energyColor, shadowColor: energyColor }]} />
      </View>

      <View style={styles.sliderMarkers}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <Text key={n} style={[styles.sliderMarker, { color: n <= value ? energyColor : colors.mutedForeground }]}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function CheckInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mood: paramMood } = useLocalSearchParams<{ mood?: string }>();
  const { addEntry, setTodayMood } = useMoodStore();

  const [selectedMood, setSelectedMood] = useState<number | null>(
    paramMood ? parseInt(paramMood, 10) : null
  );
  const [note, setNote] = useState("");
  const [energy, setEnergy] = useState(5);
  const [saving, setSaving] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const selectedMoodData = MOODS.find((m) => m.value === selectedMood);

  const handleSave = async () => {
    if (!selectedMood) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setTodayMood(selectedMood);
    addEntry({
      id: Date.now().toString(),
      mood: selectedMood,
      note,
      tags: [],
      energy,
      date: new Date().toISOString(),
    });
    setTimeout(() => {
      router.back();
    }, 300);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.modalHeader, { paddingTop: topPadding + 8, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <View style={{ width: 36 }} />
        <Text style={[styles.modalTitle, { color: colors.foreground }]}>Check In</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.closeBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Feather name="x" size={18} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPadding + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title */}
        <Text style={[styles.title, { color: colors.foreground }]}>
          How are you feeling?
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Take a moment to check in with yourself
        </Text>

        {/* Mood grid — 3 top, 2 bottom centered */}
        <View style={styles.moodGrid}>
          <View style={styles.moodRow}>
            {MOODS.slice(0, 3).map((mood) => (
              <AnimatedMoodButton
                key={mood.value}
                mood={mood}
                isSelected={selectedMood === mood.value}
                onPress={() => setSelectedMood(mood.value)}
              />
            ))}
          </View>
          <View style={[styles.moodRow, styles.moodRowCentered]}>
            {MOODS.slice(3).map((mood) => (
              <AnimatedMoodButton
                key={mood.value}
                mood={mood}
                isSelected={selectedMood === mood.value}
                onPress={() => setSelectedMood(mood.value)}
              />
            ))}
          </View>
        </View>

        {selectedMoodData && (
          <View style={[styles.selectedBanner, { backgroundColor: selectedMoodData.bg, borderColor: selectedMoodData.color + "44" }]}>
            <Text style={[styles.selectedBannerText, { color: selectedMoodData.color }]}>
              {selectedMoodData.emoji}  You're feeling {selectedMoodData.label.toLowerCase()} today
            </Text>
          </View>
        )}

        {/* Energy Slider */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <EnergySlider value={energy} onChange={setEnergy} colors={colors} />
        </View>

        {/* Notes */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardLabel, { color: colors.foreground }]}>
            Optional note
          </Text>
          <Text style={[styles.cardHint, { color: colors.mutedForeground }]}>
            What's on your mind right now?
          </Text>
          <TextInput
            style={[
              styles.noteInput,
              { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background },
            ]}
            placeholder="Write anything — no judgment here..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            value={note}
            onChangeText={setNote}
            textAlignVertical="top"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          activeOpacity={0.88}
          disabled={saving}
          style={[
            styles.saveBtn,
            {
              backgroundColor: selectedMood ? (selectedMoodData?.color ?? colors.primary) : colors.muted,
              opacity: saving ? 0.7 : 1,
            },
          ]}
        >
          <Feather
            name={saving ? "check" : "check-circle"}
            size={20}
            color={selectedMood ? "#fff" : colors.mutedForeground}
          />
          <Text
            style={[
              styles.saveBtnText,
              { color: selectedMood ? "#fff" : colors.mutedForeground },
            ]}
          >
            {saving ? "Saving..." : "Save Check-in"}
          </Text>
        </TouchableOpacity>

        {!selectedMood && (
          <Text style={[styles.selectHint, { color: colors.mutedForeground }]}>
            Select a mood above to continue
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const MOOD_BTN_SIZE = (SCREEN_WIDTH - 40 - 24) / 3;

const styles = StyleSheet.create({
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 0.5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 28,
    lineHeight: 22,
  },
  moodGrid: {
    gap: 12,
    marginBottom: 16,
  },
  moodRow: {
    flexDirection: "row",
    gap: 12,
  },
  moodRowCentered: {
    justifyContent: "center",
  },
  moodBtn: {
    width: MOOD_BTN_SIZE,
    height: MOOD_BTN_SIZE,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    position: "relative",
  },
  moodBtnEmoji: {
    fontSize: 38,
  },
  moodBtnLabel: {
    fontSize: 13,
  },
  selectedDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  selectedBanner: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    alignItems: "center",
  },
  selectedBannerText: {
    fontSize: 15,
    fontWeight: "600",
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  cardHint: {
    fontSize: 13,
    marginBottom: 14,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    minHeight: 110,
  },
  sliderWrapper: {
    gap: 4,
  },
  sliderLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sliderLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  energyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  energyBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  sliderTrackContainer: {
    height: 28,
    justifyContent: "center",
    paddingHorizontal: TRACK_PADDING,
    position: "relative",
  },
  sliderTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  sliderFill: {
    height: "100%",
    borderRadius: 3,
  },
  sliderThumb: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 3,
    top: 0,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  sliderMarkers: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: TRACK_PADDING - 4,
    marginTop: 8,
  },
  sliderMarker: {
    fontSize: 11,
    fontWeight: "500",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
    borderRadius: 20,
    marginTop: 4,
    marginBottom: 12,
  },
  saveBtnText: {
    fontSize: 17,
    fontWeight: "700",
  },
  selectHint: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "500",
  },
});
