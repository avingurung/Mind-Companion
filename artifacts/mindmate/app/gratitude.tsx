import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useGratitudeEntries } from "@/hooks/useGratitudeEntries";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Prompts ──────────────────────────────────────────────────────────────────
const PROMPTS = [
  ["Something that made you smile today", "A person who supports you", "A simple comfort you often overlook"],
  ["A challenge that helped you grow", "Something beautiful you noticed", "A skill or ability you have"],
  ["A memory that brings you joy", "Something your body does for you", "A kindness someone showed you recently"],
  ["Something in nature you appreciate", "A lesson you learned recently", "A moment of peace you experienced"],
];

const AFFIRMATIONS = [
  "You are worthy of good things 💜",
  "Your feelings are valid and important 🌸",
  "You are doing better than you think ⭐",
  "Gratitude opens the door to joy 🌿",
  "You matter more than you know 💫",
];

const ENTRY_COLORS = ["#6C63FF", "#7C3AED", "#A78BFA"];
const ENTRY_BG     = ["#6C63FF18", "#7C3AED15", "#A78BFA12"];

export default function GratitudeScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const today       = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const promptSet   = PROMPTS[new Date().getDay() % PROMPTS.length];
  const affirmation = AFFIRMATIONS[new Date().getDay() % AFFIRMATIONS.length];

  const gratitude = useGratitudeEntries();

  const [entries,   setEntries]   = useState(["", "", ""]);
  const [submitted, setSubmitted] = useState(false);
  const [focused,   setFocused]   = useState(-1);
  const [isSaving,  setIsSaving]  = useState(false);

  // Pre-fill today's entry once the initial fetch completes.
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (gratitude.loading || hydratedRef.current) return;
    const todaysEntry = gratitude.getTodaysEntry();
    if (todaysEntry) {
      setEntries([todaysEntry.item_1, todaysEntry.item_2, todaysEntry.item_3]);
    }
    hydratedRef.current = true;
  }, [gratitude.loading]);

  const checkScale  = useSharedValue(0);
  const headerScale = useSharedValue(1);

  const handleChange = (idx: number, val: string) => {
    setEntries((prev) => { const n = [...prev]; n[idx] = val; return n; });
  };

  const filledCount = entries.filter((e) => e.trim().length > 0).length;
  const allFilled   = filledCount === 3;

  const handleSubmit = async () => {
    if (!allFilled || isSaving) return;
    setIsSaving(true);

    const todaysEntry = gratitude.getTodaysEntry();
    const ok = todaysEntry
      ? await gratitude.updateEntry(todaysEntry.id, [entries[0], entries[1], entries[2]])
      : await gratitude.addEntry([entries[0], entries[1], entries[2]]);

    setIsSaving(false);

    if (ok) {
      checkScale.value = withSequence(
        withTiming(1.2, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      setSubmitted(true);
    }
  };

  const checkStyle  = useAnimatedStyle(() => ({ transform: [{ scale: checkScale.value }] }));
  const headerStyle = useAnimatedStyle(() => ({ transform: [{ scale: headerScale.value }] }));

  const streak = gratitude.getStreak();

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: "#1A1838" }}>
        <LinearGradient colors={["#1A1838", "#201E42"]} style={StyleSheet.absoluteFill} />
        <ScrollView
          contentContainerStyle={[styles.completedContainer, { paddingTop: topPadding + 24, paddingBottom: bottomPadding + 32 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={ZoomIn}>
            <Text style={{ fontSize: 80, marginBottom: 8, textAlign: "center" }}>🌸</Text>
            <Text style={styles.completedTitle}>Beautiful! 💜</Text>
            <Text style={styles.completedSub}>
              You've completed today's gratitude practice. Gratitude rewires your brain toward positivity over time.
            </Text>

            {/* Streak */}
            <LinearGradient colors={["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]} style={styles.streakCard}>
              <Text style={{ fontSize: 28 }}>🔥</Text>
              <View>
                <Text style={styles.streakTitle}>{streak} Day Streak!</Text>
                <Text style={styles.streakSub}>Keep practicing tomorrow</Text>
              </View>
            </LinearGradient>

            {/* Entries summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Today's gratitude</Text>
              {entries.map((e, i) => (
                <View key={i} style={styles.summaryRow}>
                  <View style={[styles.summaryDot, { backgroundColor: ENTRY_COLORS[i] }]} />
                  <Text style={styles.summaryText}>{e}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.88} style={styles.doneBtn}>
              <LinearGradient colors={["#6C63FF", "#8B5CF6"]} style={styles.doneBtnGrad}>
                <Text style={styles.doneBtnText}>Back to Home</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.headerDecor1} />
        <View style={styles.headerDecor2} />

        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>

          <Animated.View entering={FadeInDown.delay(40)} style={styles.headerCenter}>
            <Text style={styles.headerEmoji}>🌸</Text>
            <Text style={styles.headerTitle}>Gratitude Practice</Text>
            <Text style={styles.headerDate}>{today}</Text>
          </Animated.View>

          <View style={{ width: 40 }} />
        </View>

        <Animated.View entering={FadeInDown.delay(80)} style={styles.streakRow}>
          <View style={styles.streakPill}>
            <Text style={{ fontSize: 14 }}>🔥</Text>
            <Text style={styles.streakPillText}>
              {gratitude.loading ? "—" : `${streak} day streak`}
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 100 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Affirmation */}
          <Animated.View entering={FadeInDown.delay(0)} style={styles.affirmationCard}>
            <LinearGradient colors={["#6C63FF18", "#A78BFA08"]} style={styles.affirmationGrad}>
              <Text style={styles.affirmationText}>"{affirmation}"</Text>
            </LinearGradient>
          </Animated.View>

          {/* Instruction */}
          <Animated.View entering={FadeInDown.delay(60)} style={styles.instructionRow}>
            <Text style={[styles.instructionText, { color: colors.mutedForeground }]}>
              Write 3 things you're grateful for today. They can be big or small — anything counts.
            </Text>
          </Animated.View>

          {/* Progress */}
          <Animated.View entering={FadeInDown.delay(80)} style={styles.progressRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  entries[i].trim() ? { backgroundColor: ENTRY_COLORS[i], width: 28 } : { backgroundColor: colors.border, width: 8 },
                ]}
              />
            ))}
            <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
              {filledCount}/3 completed
            </Text>
          </Animated.View>

          {/* Entry fields */}
          {[0, 1, 2].map((i) => (
            <Animated.View key={i} entering={FadeInDown.delay(120 + i * 80)} style={styles.entryWrapper}>
              <View style={styles.entryHeader}>
                <View style={[styles.entryNumber, { backgroundColor: entries[i].trim() ? ENTRY_COLORS[i] : colors.border }]}>
                  {entries[i].trim() ? (
                    <Feather name="check" size={12} color="#fff" />
                  ) : (
                    <Text style={styles.entryNumberText}>{i + 1}</Text>
                  )}
                </View>
                <Text style={[styles.entryPrompt, { color: colors.mutedForeground }]}>{promptSet[i]}</Text>
              </View>
              <View style={[
                styles.entryInputWrapper,
                {
                  backgroundColor: focused === i ? ENTRY_BG[i] : colors.card,
                  borderColor: focused === i ? ENTRY_COLORS[i] : entries[i].trim() ? ENTRY_COLORS[i] + "40" : colors.border,
                  borderWidth: focused === i ? 1.5 : 0.5,
                },
              ]}>
                <TextInput
                  style={[styles.entryInput, { color: colors.foreground }]}
                  placeholder="I'm grateful for..."
                  placeholderTextColor={colors.mutedForeground}
                  value={entries[i]}
                  onChangeText={(v) => handleChange(i, v)}
                  onFocus={() => setFocused(i)}
                  onBlur={() => setFocused(-1)}
                  multiline
                  maxLength={200}
                />
                {entries[i].trim().length > 0 && (
                  <TouchableOpacity onPress={() => handleChange(i, "")} style={styles.clearBtn}>
                    <Feather name="x" size={14} color={colors.mutedForeground} />
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          ))}

          {/* Inspiration chips */}
          <Animated.View entering={FadeInDown.delay(400)}>
            <Text style={[styles.inspirationTitle, { color: colors.mutedForeground }]}>Need inspiration?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.inspirationRow}>
              {[
                "My health", "A friend", "Today's weather", "A hot meal",
                "Music I love", "A safe home", "My creativity", "A good memory",
              ].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={[styles.inspirationChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => {
                    const emptyIdx = entries.findIndex((e) => !e.trim());
                    if (emptyIdx !== -1) handleChange(emptyIdx, chip);
                  }}
                >
                  <Text style={[styles.inspirationChipText, { color: colors.foreground }]}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Save error */}
          {gratitude.error && !isSaving ? (
            <Text style={styles.saveError}>{gratitude.error}</Text>
          ) : null}

          {/* Submit */}
          <Animated.View entering={FadeInUp.delay(480)} style={styles.submitWrapper}>
            <TouchableOpacity
              onPress={handleSubmit}
              activeOpacity={allFilled ? 0.88 : 1}
              style={[styles.submitBtnOuter, (!allFilled || isSaving) && { opacity: 0.5 }]}
            >
              <LinearGradient
                colors={allFilled ? ["#6C63FF", "#8B5CF6"] : ["#9B92C4", "#9B92C4"]}
                style={styles.submitBtn}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Animated.View style={checkStyle}>
                      <Feather name={allFilled ? "heart" : "lock"} size={20} color="#fff" />
                    </Animated.View>
                    <Text style={styles.submitText}>
                      {allFilled ? "Complete Practice" : `${3 - filledCount} more to go`}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, overflow: "hidden" },
  headerDecor1: { position: "absolute", width: 180, height: 180, borderRadius: 90, backgroundColor: "rgba(255,255,255,0.06)", top: -50, right: -30 },
  headerDecor2: { position: "absolute", width: 100, height: 100, borderRadius: 50, backgroundColor: "rgba(255,255,255,0.04)", bottom: -20, left: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  headerCenter: { flex: 1, alignItems: "center", gap: 4 },
  headerEmoji: { fontSize: 36 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  headerDate: { color: "rgba(255,255,255,0.65)", fontSize: 12 },
  streakRow: { alignItems: "center" },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  streakPillText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  affirmationCard: { borderRadius: 18, overflow: "hidden", marginBottom: 16 },
  affirmationGrad: { padding: 18, borderRadius: 18, borderWidth: 1, borderColor: "#6C63FF25" },
  affirmationText: { fontSize: 15, color: "#6C63FF", fontWeight: "600", textAlign: "center", lineHeight: 24, fontStyle: "italic" },
  instructionRow: { marginBottom: 14 },
  instructionText: { fontSize: 14, lineHeight: 22, textAlign: "center" },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 20, justifyContent: "center" },
  progressDot: { height: 6, borderRadius: 3 },
  progressText: { fontSize: 12, fontWeight: "600", marginLeft: 4 },
  entryWrapper: { marginBottom: 16 },
  entryHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  entryNumber: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  entryNumberText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  entryPrompt: { fontSize: 13, fontWeight: "500", flex: 1 },
  entryInputWrapper: { borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "flex-start" },
  entryInput: { flex: 1, fontSize: 15, lineHeight: 22, minHeight: 60 },
  clearBtn: { padding: 4 },
  inspirationTitle: { fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 },
  inspirationRow: { gap: 8, paddingRight: 20 },
  inspirationChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 0.5 },
  inspirationChipText: { fontSize: 13, fontWeight: "500" },
  saveError: { color: "#FF4D4D", fontSize: 13, textAlign: "center", marginBottom: 8 },
  submitWrapper: { marginTop: 24 },
  submitBtnOuter: { borderRadius: 24, overflow: "hidden" },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18 },
  submitText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  completedContainer: { paddingHorizontal: 20 },
  completedTitle: { color: "#fff", fontSize: 32, fontWeight: "800", letterSpacing: -0.5, marginBottom: 12, textAlign: "center" },
  completedSub: { color: "rgba(255,255,255,0.7)", fontSize: 15, textAlign: "center", lineHeight: 24, marginBottom: 24 },
  streakCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", marginBottom: 16 },
  streakTitle: { color: "#fff", fontSize: 17, fontWeight: "800" },
  streakSub: { color: "rgba(255,255,255,0.65)", fontSize: 13 },
  summaryCard: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 20, padding: 18, gap: 10, marginBottom: 24, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  summaryTitle: { color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  summaryRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  summaryDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  summaryText: { color: "#fff", fontSize: 14, flex: 1, lineHeight: 22 },
  doneBtn: { borderRadius: 24, overflow: "hidden" },
  doneBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 18 },
  doneBtnText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
});
