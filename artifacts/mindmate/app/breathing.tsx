import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  ScrollView,
} from "react-native";
import { Svg, Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ─── Exercise definitions ────────────────────────────────────────────────────
type Phase = {
  name: "Inhale" | "Hold" | "Exhale";
  duration: number; // seconds
  toScale: number;  // target circle scale
};

type Exercise = {
  id: string;
  name: string;
  description: string;
  color: string;
  phases: Phase[];
};

const EXERCISES: Exercise[] = [
  {
    id: "478",
    name: "4-7-8",
    description: "Relax & fall asleep",
    color: "#6C63FF",
    phases: [
      { name: "Inhale", duration: 4, toScale: 1.0 },
      { name: "Hold", duration: 7, toScale: 1.0 },
      { name: "Exhale", duration: 8, toScale: 0.52 },
    ],
  },
  {
    id: "box",
    name: "Box",
    description: "Reduce stress & focus",
    color: "#7C3AED",
    phases: [
      { name: "Inhale", duration: 4, toScale: 1.0 },
      { name: "Hold", duration: 4, toScale: 1.0 },
      { name: "Exhale", duration: 4, toScale: 0.52 },
      { name: "Hold", duration: 4, toScale: 0.52 },
    ],
  },
  {
    id: "calm",
    name: "Deep Calm",
    description: "Ground & centre yourself",
    color: "#A78BFA",
    phases: [
      { name: "Inhale", duration: 5, toScale: 1.0 },
      { name: "Hold", duration: 2, toScale: 1.0 },
      { name: "Exhale", duration: 7, toScale: 0.52 },
    ],
  },
];

// ─── SVG ring constants ──────────────────────────────────────────────────────
const SVG_SIZE = SCREEN_WIDTH * 0.78;
const RING_RADIUS = SVG_SIZE / 2 - 14;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const CIRCLE_BASE = SVG_SIZE * 0.38;

// ─── Phase colour map ────────────────────────────────────────────────────────
const PHASE_COLORS: Record<string, string> = {
  Inhale: "#6C63FF",
  Hold:   "#A78BFA",
  Exhale: "#8B7FCE",
};

// ─── Format session timer ────────────────────────────────────────────────────
function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function BreathingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  // ── State ──────────────────────────────────────────────────────────────────
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [ringColor, setRingColor] = useState(EXERCISES[0].color);

  const exercise = EXERCISES[exerciseIdx];
  const phase = exercise.phases[phaseIdx];

  // ── Refs ───────────────────────────────────────────────────────────────────
  const phaseIdxRef = useRef(0);
  const exerciseIdxRef = useRef(0);
  const isRunningRef = useRef(false);
  const phaseStartRef = useRef(0);      // Date.now() when current phase started
  const pausedElapsedRef = useRef(0);   // ms elapsed when paused
  const phaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Shared values (reanimated) ─────────────────────────────────────────────
  const circleScale = useSharedValue(0.52);
  const ringProgress = useSharedValue(0);

  // ── Animated styles ────────────────────────────────────────────────────────
  const circleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: circleScale.value }],
  }));

  const ringAnimProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - ringProgress.value),
  }));

  // ── Start a phase ──────────────────────────────────────────────────────────
  const startPhase = useCallback(
    (idx: number, elapsed: number = 0) => {
      const ex = EXERCISES[exerciseIdxRef.current];
      const ph = ex.phases[idx];
      const totalMs = ph.duration * 1000;
      const remainingMs = totalMs - elapsed;

      phaseIdxRef.current = idx;
      setPhaseIdx(idx);
      setCountdown(Math.ceil(remainingMs / 1000));
      setRingColor(PHASE_COLORS[ph.name] ?? ex.color);

      // Circle scale animation
      circleScale.value = withTiming(ph.toScale, {
        duration: remainingMs,
        easing: ph.name === "Hold"
          ? Easing.linear
          : Easing.bezier(0.4, 0.0, 0.2, 1.0),
      });

      // Ring progress animation
      const progressStart = elapsed / totalMs;
      ringProgress.value = progressStart;
      ringProgress.value = withTiming(1, {
        duration: remainingMs,
        easing: Easing.linear,
      });

      // Record phase start (back-dated by elapsed)
      phaseStartRef.current = Date.now() - elapsed;
      pausedElapsedRef.current = 0;

      // Schedule phase advancement
      phaseTimeoutRef.current = setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const nextIdx = (idx + 1) % ex.phases.length;
        startPhase(nextIdx, 0);
      }, remainingMs);
    },
    []
  );

  // ── Start tick interval for countdown display ──────────────────────────────
  const startTickInterval = useCallback(() => {
    if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    tickIntervalRef.current = setInterval(() => {
      if (!isRunningRef.current) return;
      const ex = EXERCISES[exerciseIdxRef.current];
      const ph = ex.phases[phaseIdxRef.current];
      const elapsed = Date.now() - phaseStartRef.current;
      const remaining = Math.max(0, ph.duration * 1000 - elapsed);
      setCountdown(Math.ceil(remaining / 1000));
    }, 200);
  }, []);

  // ── Play / Pause ───────────────────────────────────────────────────────────
  const handlePlayPause = useCallback(() => {
    if (isRunning) {
      // PAUSE
      isRunningRef.current = false;
      setIsRunning(false);

      // Record elapsed time before pausing
      pausedElapsedRef.current = Date.now() - phaseStartRef.current;

      // Cancel animations
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);

      // Clear timers
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      // PLAY / RESUME
      isRunningRef.current = true;
      setIsRunning(true);

      // Session timer
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = setInterval(() => {
        setSessionSecs((s) => s + 1);
      }, 1000);

      startTickInterval();
      startPhase(phaseIdxRef.current, pausedElapsedRef.current);

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [isRunning, startPhase, startTickInterval]);

  // ── Stop ───────────────────────────────────────────────────────────────────
  const handleStop = useCallback(() => {
    isRunningRef.current = false;
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
    if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    cancelAnimation(circleScale);
    cancelAnimation(ringProgress);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.back();
  }, []);

  // ── Switch exercise ────────────────────────────────────────────────────────
  const handleSelectExercise = useCallback(
    (idx: number) => {
      if (idx === exerciseIdx) return;

      // Stop current session
      isRunningRef.current = false;
      setIsRunning(false);
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);

      // Reset state
      exerciseIdxRef.current = idx;
      phaseIdxRef.current = 0;
      pausedElapsedRef.current = 0;
      setExerciseIdx(idx);
      setPhaseIdx(0);
      setSessionSecs(0);
      setCountdown(EXERCISES[idx].phases[0].duration);
      setRingColor(EXERCISES[idx].color);

      // Reset circle
      circleScale.value = withTiming(0.52, { duration: 600, easing: Easing.out(Easing.cubic) });
      ringProgress.value = withTiming(0, { duration: 300 });

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    [exerciseIdx]
  );

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    setCountdown(exercise.phases[0].duration);
    return () => {
      isRunningRef.current = false;
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);
    };
  }, []);

  // ── UI helpers ─────────────────────────────────────────────────────────────
  const phaseLabel = isRunning || pausedElapsedRef.current > 0
    ? phase.name
    : "Ready";

  const phaseHint =
    phase.name === "Inhale" ? "Breathe in slowly" :
    phase.name === "Exhale" ? "Release gently" :
    "Be still";

  const activeColor = ringColor;

  return (
    <View style={{ flex: 1, backgroundColor: "#F0EEFF" }}>
      {/* Top bar */}
      <LinearGradient
        colors={["#6C63FF", "#9B8FFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.topBar, { paddingTop: topPadding + 8 }]}
      >
        <TouchableOpacity onPress={handleStop} style={styles.topBarBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Feather name="x" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Breathing Exercise</Text>
        <View style={styles.timerBadge}>
          <Feather name="clock" size={12} color="rgba(255,255,255,0.85)" />
          <Text style={styles.timerText}>{formatTime(sessionSecs)}</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding + 24 }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        {/* Exercise selector */}
        <View style={styles.exerciseRow}>
          {EXERCISES.map((ex, idx) => (
            <TouchableOpacity
              key={ex.id}
              onPress={() => handleSelectExercise(idx)}
              activeOpacity={0.8}
              style={[
                styles.exerciseChip,
                exerciseIdx === idx
                  ? { backgroundColor: ex.color, borderColor: ex.color }
                  : { backgroundColor: "#fff", borderColor: "#E0DAFF" },
              ]}
            >
              <Text
                style={[
                  styles.exerciseChipName,
                  { color: exerciseIdx === idx ? "#fff" : "#6C63FF" },
                ]}
              >
                {ex.name}
              </Text>
              <Text
                style={[
                  styles.exerciseChipDesc,
                  { color: exerciseIdx === idx ? "rgba(255,255,255,0.8)" : "#9B92C4" },
                ]}
              >
                {ex.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Circle area */}
        <View style={styles.circleArea}>
          {/* SVG progress ring */}
          <Svg
            width={SVG_SIZE}
            height={SVG_SIZE}
            style={StyleSheet.absoluteFill}
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          >
            {/* Background track */}
            <Circle
              cx={SVG_SIZE / 2}
              cy={SVG_SIZE / 2}
              r={RING_RADIUS}
              stroke="#E0DAFF"
              strokeWidth={5}
              fill="none"
            />
            {/* Animated fill ring */}
            <AnimatedCircle
              animatedProps={ringAnimProps}
              cx={SVG_SIZE / 2}
              cy={SVG_SIZE / 2}
              r={RING_RADIUS}
              stroke={activeColor}
              strokeWidth={5}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeLinecap="round"
              fill="none"
              // rotate so ring starts at top
              transform={`rotate(-90, ${SVG_SIZE / 2}, ${SVG_SIZE / 2})`}
            />
          </Svg>

          {/* Animated breathing circle */}
          <Animated.View style={[styles.circleWrapper, circleAnimStyle]}>
            <LinearGradient
              colors={[activeColor + "CC", activeColor, activeColor + "99"]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.breathCircle}
            >
              {/* Glow inner */}
              <View style={[styles.circleInnerGlow, { backgroundColor: "rgba(255,255,255,0.18)" }]} />

              {/* Phase label inside circle */}
              <Text style={styles.circlePhaseText}>{phaseLabel}</Text>
              {(isRunning || pausedElapsedRef.current > 0) && (
                <Text style={styles.circleCountdown}>{countdown}</Text>
              )}
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Phase hint */}
        <Text style={[styles.phaseHint, { color: "#6C63FF" }]}>
          {isRunning ? phaseHint : isRunning === false && pausedElapsedRef.current > 0 ? "Paused" : "Press start to begin"}
        </Text>

        {/* Phase pills */}
        <View style={styles.phasePills}>
          {exercise.phases.map((ph, i) => (
            <View
              key={`${ph.name}-${i}`}
              style={[
                styles.phasePill,
                {
                  backgroundColor: isRunning && phaseIdx === i
                    ? PHASE_COLORS[ph.name]
                    : "#E8E4FF",
                },
              ]}
            >
              <Text
                style={[
                  styles.phasePillText,
                  { color: isRunning && phaseIdx === i ? "#fff" : "#9B92C4" },
                ]}
              >
                {ph.name} {ph.duration}s
              </Text>
            </View>
          ))}
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            onPress={handlePlayPause}
            activeOpacity={0.88}
            style={styles.playBtn}
          >
            <LinearGradient
              colors={["#6C63FF", "#8B7FFF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playBtnGradient}
            >
              <Feather name={isRunning ? "pause" : "play"} size={32} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleStop} activeOpacity={0.8} style={styles.stopBtn}>
            <Feather name="square" size={22} color="#9B92C4" />
            <Text style={styles.stopBtnText}>End</Text>
          </TouchableOpacity>
        </View>

        {/* Tips */}
        <View style={styles.tipCard}>
          <Feather name="info" size={14} color="#A78BFA" style={{ marginTop: 1 }} />
          <Text style={styles.tipText}>
            {exercise.id === "478"
              ? "Place tongue tip behind upper front teeth. Exhale through mouth around your tongue."
              : exercise.id === "box"
              ? "Used by Navy SEALs to stay calm under pressure. Each side of the 'box' is equal."
              : "Focus on making your exhale twice as long as your inhale to activate the parasympathetic system."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarBack: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  topBarTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  timerText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  scrollContent: {
    alignItems: "center",
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  exerciseRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 28,
    width: "100%",
  },
  exerciseChip: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 2,
  },
  exerciseChipName: {
    fontSize: 13,
    fontWeight: "700",
  },
  exerciseChipDesc: {
    fontSize: 10,
    fontWeight: "400",
    textAlign: "center",
  },
  circleArea: {
    width: SVG_SIZE,
    height: SVG_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  circleWrapper: {
    width: CIRCLE_BASE,
    height: CIRCLE_BASE,
    borderRadius: CIRCLE_BASE / 2,
    overflow: "hidden",
  },
  breathCircle: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: CIRCLE_BASE / 2,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 20,
    gap: 4,
  },
  circleInnerGlow: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 999,
  },
  circlePhaseText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  circleCountdown: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 36,
    fontWeight: "300",
  },
  phaseHint: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  phasePills: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 32,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  phasePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  phasePillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginBottom: 28,
  },
  playBtn: {
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  playBtnGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  stopBtn: {
    alignItems: "center",
    gap: 4,
    padding: 12,
  },
  stopBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#9B92C4",
  },
  tipCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#EDE9FF",
    borderRadius: 16,
    padding: 14,
    width: "100%",
    alignItems: "flex-start",
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: "#7C6FBF",
    lineHeight: 20,
  },
});
