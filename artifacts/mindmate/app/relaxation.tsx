import React, { useState, useRef, useEffect, useCallback } from "react";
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
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withSpring,
  cancelAnimation,
  Easing,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MUSCLE_GROUPS = [
  { id: 0, label: "Hands & Forearms",  emoji: "✋", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Make tight fists with both hands. Feel the tension build in your hands and forearms.", releaseInstruction: "Release completely. Feel the warmth and relaxation flow into your hands." },
  { id: 1, label: "Upper Arms",        emoji: "💪", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Bend your elbows and flex your biceps as hard as you can. Feel the tension.", releaseInstruction: "Let your arms fall. Notice the contrast between tension and relaxation." },
  { id: 2, label: "Shoulders",         emoji: "🧍", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Raise your shoulders up toward your ears as high as possible. Hold tight.", releaseInstruction: "Drop your shoulders completely. Feel them melt down away from your ears." },
  { id: 3, label: "Forehead & Eyes",   emoji: "😌", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Raise your eyebrows as high as possible, wrinkling your forehead. Squeeze your eyes shut.", releaseInstruction: "Smooth your forehead. Let your eyes gently close. Feel the tension dissolve." },
  { id: 4, label: "Jaw & Mouth",       emoji: "😮", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Clench your teeth and press your lips together firmly. Feel the jaw muscles tighten.", releaseInstruction: "Let your jaw drop slightly. Relax your lips. Let your tongue rest naturally." },
  { id: 5, label: "Neck",              emoji: "🎵", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Gently press your head back against the surface. Feel tension in your neck muscles.", releaseInstruction: "Release. Let your neck feel long and free. Breathe into the relaxation." },
  { id: 6, label: "Chest & Back",      emoji: "❤️", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Take a deep breath and hold it. Pull your shoulders back and arch your back slightly.", releaseInstruction: "Exhale fully. Let your chest and back soften. Feel the relief wash over you." },
  { id: 7, label: "Stomach",           emoji: "🧘", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Pull your stomach in as tightly as possible. Hold the contraction firmly.", releaseInstruction: "Release your stomach. Let it expand naturally with each breath. Feel soft." },
  { id: 8, label: "Thighs & Glutes",   emoji: "🦵", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Squeeze your thighs together and clench your glutes as firmly as possible.", releaseInstruction: "Let everything go loose. Feel your legs becoming heavy and relaxed." },
  { id: 9, label: "Calves & Feet",     emoji: "🦶", tenseDuration: 7,  releaseDuration: 20, tenseInstruction: "Point your toes away from you and flex your calf muscles tightly.", releaseInstruction: "Release. Feel the relaxation travel up from your toes through your entire body." },
];

type Phase = "idle" | "tense" | "release" | "complete";

function formatTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function TensionMeter({ phase }: { phase: Phase }) {
  const width = useSharedValue(0);

  useEffect(() => {
    if (phase === "tense") {
      width.value = withTiming(100, { duration: 7000, easing: Easing.linear });
    } else if (phase === "release") {
      width.value = withTiming(0, { duration: 20000, easing: Easing.out(Easing.cubic) });
    } else {
      width.value = 0;
    }
  }, [phase]);

  const meterStyle = useAnimatedStyle(() => ({
    width: `${width.value}%` as any,
  }));

  const meterColor = phase === "tense" ? ["#EF4444", "#F59E0B"] : ["#6C63FF", "#22C55E"];

  return (
    <View style={styles.meterTrack}>
      <Animated.View style={[styles.meterFill, meterStyle]}>
        <LinearGradient colors={meterColor as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

function MainCircle({ phase, countdown, muscleGroup }: { phase: Phase; countdown: number; muscleGroup: typeof MUSCLE_GROUPS[0] }) {
  const scale   = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    if (phase === "tense") {
      scale.value   = withTiming(1.12, { duration: 7000, easing: Easing.out(Easing.cubic) });
      opacity.value = withRepeat(withSequence(
        withTiming(1, { duration: 500 }),
        withTiming(0.7, { duration: 500 }),
      ), -1, true);
    } else if (phase === "release") {
      scale.value   = withTiming(0.88, { duration: 20000, easing: Easing.out(Easing.cubic) });
      opacity.value = withTiming(0.5, { duration: 1000 });
    } else {
      scale.value   = withSpring(1, { damping: 12 });
      opacity.value = withTiming(0.6);
    }
  }, [phase]);

  const circleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));

  const circleColors: [string, string] = phase === "tense"
    ? ["#EF4444CC", "#F59E0BCC"]
    : phase === "release"
    ? ["#6C63FFCC", "#22C55ECC"]
    : ["#6C63FFCC", "#8B5CF6CC"];

  const phaseLabel = phase === "idle" ? "Ready" : phase === "tense" ? "TENSE" : phase === "release" ? "RELEASE" : "Done";

  return (
    <Animated.View style={[styles.mainCircleWrapper, circleStyle]}>
      <LinearGradient colors={circleColors} style={styles.mainCircle}>
        <View style={styles.circleInner} />
        <Text style={styles.circleEmoji}>{muscleGroup.emoji}</Text>
        <Text style={styles.circlePhase}>{phaseLabel}</Text>
        {phase !== "idle" && phase !== "complete" && (
          <Text style={styles.circleCountdown}>{countdown}</Text>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

export default function RelaxationScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const topPadding    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const [phase,       setPhase]       = useState<Phase>("idle");
  const [muscleIdx,   setMuscleIdx]   = useState(0);
  const [countdown,   setCountdown]   = useState(0);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [completed,   setCompleted]   = useState(false);

  const isRunningRef  = useRef(false);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = () => {
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    if (sessionRef.current)    clearInterval(sessionRef.current);
    if (countdownRef.current)  clearInterval(countdownRef.current);
  };

  const startCountdown = (duration: number) => {
    setCountdown(duration);
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => { if (prev <= 1) { clearInterval(countdownRef.current!); return 0; } return prev - 1; });
    }, 1000);
  };

  const startRelease = useCallback((idx: number) => {
    const group = MUSCLE_GROUPS[idx];
    setPhase("release");
    startCountdown(group.releaseDuration);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    phaseTimerRef.current = setTimeout(() => {
      if (!isRunningRef.current) return;
      const next = idx + 1;
      if (next >= MUSCLE_GROUPS.length) {
        setPhase("complete");
        setCompleted(true);
        isRunningRef.current = false;
        clearTimers();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        setMuscleIdx(next);
        startTense(next);
      }
    }, group.releaseDuration * 1000);
  }, []);

  const startTense = useCallback((idx: number) => {
    const group = MUSCLE_GROUPS[idx];
    setPhase("tense");
    setMuscleIdx(idx);
    startCountdown(group.tenseDuration);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    phaseTimerRef.current = setTimeout(() => {
      if (!isRunningRef.current) return;
      startRelease(idx);
    }, group.tenseDuration * 1000);
  }, [startRelease]);

  const handleStart = () => {
    isRunningRef.current = true;
    sessionRef.current = setInterval(() => setSessionSecs((s) => s + 1), 1000);
    startTense(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const handleStop = () => {
    isRunningRef.current = false;
    clearTimers();
    router.back();
  };

  useEffect(() => () => clearTimers(), []);

  const muscle = MUSCLE_GROUPS[muscleIdx];

  if (completed) {
    return (
      <View style={{ flex: 1 }}>
        <LinearGradient colors={["#0F0A2A", "#1A1040", "#2D1B69"]} style={StyleSheet.absoluteFill} />
        <View style={[styles.completedContainer, { paddingTop: topPadding }]}>
          <Animated.View entering={FadeInDown.springify()} style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 72, marginBottom: 16 }}>🧘</Text>
            <Text style={styles.completedTitle}>Fully Relaxed!</Text>
            <Text style={styles.completedSub}>
              You've released tension from all {MUSCLE_GROUPS.length} muscle groups. Your body should feel deeply relaxed.
            </Text>
            <View style={styles.completedStats}>
              <View style={styles.completedStat}>
                <Text style={styles.completedStatVal}>{MUSCLE_GROUPS.length}</Text>
                <Text style={styles.completedStatLabel}>Muscle groups</Text>
              </View>
              <View style={styles.completedStat}>
                <Text style={styles.completedStatVal}>{formatTime(sessionSecs)}</Text>
                <Text style={styles.completedStatLabel}>Duration</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.back()} style={styles.doneBtn}>
              <LinearGradient colors={["#6C63FF", "#8B5CF6"]} style={styles.doneBtnGrad}>
                <Text style={styles.doneBtnText}>Back to Home</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={["#0F0A2A", "#1A1040", "#0F0A2A"]} style={StyleSheet.absoluteFill} />
      <View style={[styles.ambientGlow, { backgroundColor: phase === "tense" ? "#EF444430" : "#6C63FF30" }]} />

      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleStop}
            style={styles.topBarBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.topBarTitle}>Progressive Relaxation</Text>
          </View>
          <View style={styles.timerBadge}>
            <View style={[styles.timerDot, { backgroundColor: phase !== "idle" ? "#A78BFA" : "#555" }]} />
            <Text style={styles.timerText}>{formatTime(sessionSecs)}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.progressRow}>
          {MUSCLE_GROUPS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i < muscleIdx
                  ? { backgroundColor: "#22C55E", width: 8 }
                  : i === muscleIdx
                  ? { backgroundColor: "#6C63FF", width: 20 }
                  : { backgroundColor: "rgba(255,255,255,0.15)", width: 8 },
              ]}
            />
          ))}
        </Animated.View>
        <Text style={styles.progressLabel}>{muscleIdx + 1} of {MUSCLE_GROUPS.length} · {muscle.label}</Text>

        <MainCircle phase={phase} countdown={countdown} muscleGroup={muscle} />

        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.meterSection}>
          <View style={styles.meterLabels}>
            <Text style={styles.meterLabel}>{phase === "tense" ? "Building tension..." : phase === "release" ? "Releasing..." : "Tension level"}</Text>
            <Text style={[styles.meterValue, { color: phase === "tense" ? "#EF4444" : "#6C63FF" }]}>
              {phase === "tense" ? "TENSE" : phase === "release" ? "RELEASING" : "—"}
            </Text>
          </View>
          <TensionMeter phase={phase} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>
            {phase === "idle" ? "Get Ready" : phase === "tense" ? "Tense Now" : phase === "release" ? "Release & Relax" : "Complete!"}
          </Text>
          <Text style={styles.instructionText}>
            {phase === "idle"
              ? "Find a comfortable position — lying down is best. We'll work through each muscle group, tensing then releasing. Press Start when ready."
              : phase === "tense"
              ? muscle.tenseInstruction
              : muscle.releaseInstruction}
          </Text>
        </Animated.View>

        {phase !== "complete" && (
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <Text style={styles.upcomingTitle}>Coming up</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.upcomingRow}>
              {MUSCLE_GROUPS.slice(muscleIdx + 1, muscleIdx + 4).map((g) => (
                <View key={g.id} style={styles.upcomingChip}>
                  <Text style={{ fontSize: 14 }}>{g.emoji}</Text>
                  <Text style={styles.upcomingLabel}>{g.label}</Text>
                </View>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(240).springify()} style={styles.controls}>
          {phase === "idle" ? (
            <TouchableOpacity onPress={handleStart} activeOpacity={0.88} style={styles.startBtnWrapper}>
              <LinearGradient colors={["#6C63FF", "#8B5CF6"]} style={styles.startBtn}>
                <Feather name="play" size={28} color="#fff" />
                <Text style={styles.startBtnText}>Start Session</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={styles.activeControls}>
              <TouchableOpacity onPress={handleStop} style={styles.stopBtn}>
                <View style={styles.stopBtnInner}>
                  <Feather name="square" size={18} color="rgba(255,255,255,0.5)" />
                </View>
                <Text style={styles.stopBtnText}>End</Text>
              </TouchableOpacity>
              <View style={styles.phaseIndicator}>
                <View style={[styles.phaseTag, { backgroundColor: phase === "tense" ? "#EF444430" : "#6C63FF30", borderColor: phase === "tense" ? "#EF4444" : "#6C63FF" }]}>
                  <Text style={[styles.phaseTagText, { color: phase === "tense" ? "#EF4444" : "#6C63FF" }]}>
                    {phase === "tense" ? "TENSE" : "RELEASE"} · {countdown}s
                  </Text>
                </View>
              </View>
              <View style={{ width: 56 }} />
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.tipCard}>
          <Feather name="info" size={13} color="rgba(167,139,250,0.7)" />
          <Text style={styles.tipText}>
            {phase === "tense"
              ? "Tense the muscle firmly but not painfully. Hold the tension steady for the full count."
              : "Focus on the contrast. The release after tension feels deeply satisfying."}
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ambientGlow: { position: "absolute", width: SCREEN_WIDTH * 1.2, height: SCREEN_WIDTH * 1.2, borderRadius: SCREEN_WIDTH * 0.6, top: SCREEN_WIDTH * 0.1, alignSelf: "center", opacity: 0.4 },
  header: { paddingHorizontal: 20, paddingBottom: 14, overflow: "hidden" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topBarBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  topBarTitle: { color: "rgba(255,255,255,0.9)", fontSize: 15, fontWeight: "700" },
  timerBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  timerDot: { width: 6, height: 6, borderRadius: 3 },
  timerText: { color: "rgba(255,255,255,0.9)", fontSize: 13, fontWeight: "600" },
  body: { paddingHorizontal: 20, paddingTop: 12, alignItems: "center" },
  progressRow: { flexDirection: "row", gap: 4, justifyContent: "center", marginBottom: 6 },
  progressDot: { height: 6, borderRadius: 3 },
  progressLabel: { color: "rgba(255,255,255,0.4)", fontSize: 12, marginBottom: 24, textAlign: "center" },
  mainCircleWrapper: { marginBottom: 24 },
  mainCircle: { width: 200, height: 200, borderRadius: 100, alignItems: "center", justifyContent: "center", gap: 4, borderWidth: 2, borderColor: "rgba(255,255,255,0.2)" },
  circleInner: { position: "absolute", width: 160, height: 160, borderRadius: 80, backgroundColor: "rgba(255,255,255,0.1)" },
  circleEmoji: { fontSize: 36 },
  circlePhase: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: 2, textTransform: "uppercase" },
  circleCountdown: { color: "rgba(255,255,255,0.8)", fontSize: 40, fontWeight: "200", letterSpacing: -2 },
  meterSection: { width: "100%", marginBottom: 20, gap: 8 },
  meterLabels: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  meterLabel: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: "500" },
  meterValue: { fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  meterTrack: { width: "100%", height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  meterFill: { height: "100%", borderRadius: 4 },
  instructionCard: { width: "100%", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 20, padding: 18, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", marginBottom: 20, gap: 8 },
  instructionTitle: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: -0.3 },
  instructionText: { color: "rgba(255,255,255,0.6)", fontSize: 14, lineHeight: 22 },
  upcomingTitle: { color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, alignSelf: "flex-start" },
  upcomingRow: { gap: 8, paddingRight: 20, marginBottom: 20 },
  upcomingChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  upcomingLabel: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: "500" },
  controls: { width: "100%", marginBottom: 20 },
  startBtnWrapper: { borderRadius: 28, overflow: "hidden" },
  startBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 20 },
  startBtnText: { color: "#fff", fontSize: 18, fontWeight: "800", letterSpacing: -0.3 },
  activeControls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stopBtn: { alignItems: "center", gap: 6, width: 56 },
  stopBtnInner: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  stopBtnText: { fontSize: 11, fontWeight: "600", color: "rgba(255,255,255,0.4)" },
  phaseIndicator: { flex: 1, alignItems: "center" },
  phaseTag: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  phaseTagText: { fontSize: 13, fontWeight: "800", letterSpacing: 0.5 },
  tipCard: { flexDirection: "row", gap: 8, width: "100%", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", alignItems: "flex-start" },
  tipText: { flex: 1, color: "rgba(255,255,255,0.45)", fontSize: 12, lineHeight: 18 },
  completedContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  completedTitle: { color: "#fff", fontSize: 30, fontWeight: "800", letterSpacing: -0.5, marginBottom: 12, textAlign: "center" },
  completedSub: { color: "rgba(255,255,255,0.6)", fontSize: 15, textAlign: "center", lineHeight: 24, marginBottom: 28 },
  completedStats: { flexDirection: "row", gap: 24, marginBottom: 32 },
  completedStat: { alignItems: "center", gap: 4 },
  completedStatVal: { color: "#fff", fontSize: 24, fontWeight: "800" },
  completedStatLabel: { color: "rgba(255,255,255,0.5)", fontSize: 12 },
  doneBtn: { borderRadius: 24, overflow: "hidden" },
  doneBtnGrad: { paddingHorizontal: 36, paddingVertical: 16 },
  doneBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
