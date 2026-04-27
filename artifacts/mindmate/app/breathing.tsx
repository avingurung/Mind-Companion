import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import { Svg, Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withSequence,
  cancelAnimation,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useActivitySessions } from "@/hooks/useActivitySessions";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Phase = {
  name: "Inhale" | "Hold" | "Exhale";
  duration: number;
  toScale: number;
};

type Exercise = {
  id: string;
  name: string;
  description: string;
  colors: [string, string, string];
  phases: Phase[];
  tip: string;
};

const EXERCISES: Exercise[] = [
  {
    id: "478",
    name: "4-7-8",
    description: "Relax & fall asleep",
    colors: ["#6C63FF", "#8B5CF6", "#7C3AED"],
    phases: [
      { name: "Inhale", duration: 4, toScale: 1.0 },
      { name: "Hold", duration: 7, toScale: 1.0 },
      { name: "Exhale", duration: 8, toScale: 0.52 },
    ],
    tip: "Place tongue tip behind upper front teeth. Exhale through mouth around your tongue.",
  },
  {
    id: "box",
    name: "Box",
    description: "Reduce stress & focus",
    colors: ["#7C3AED", "#9D4EDD", "#A78BFA"],
    phases: [
      { name: "Inhale", duration: 4, toScale: 1.0 },
      { name: "Hold", duration: 4, toScale: 1.0 },
      { name: "Exhale", duration: 4, toScale: 0.52 },
      { name: "Hold", duration: 4, toScale: 0.52 },
    ],
    tip: "Used by Navy SEALs to stay calm under pressure. Each side of the box is equal.",
  },
  {
    id: "calm",
    name: "Deep Calm",
    description: "Ground & centre yourself",
    colors: ["#A78BFA", "#C4B5FD", "#8B5CF6"],
    phases: [
      { name: "Inhale", duration: 5, toScale: 1.0 },
      { name: "Hold", duration: 2, toScale: 1.0 },
      { name: "Exhale", duration: 7, toScale: 0.52 },
    ],
    tip: "Focus on making your exhale twice as long as your inhale to activate the parasympathetic system.",
  },
];

const SVG_SIZE = SCREEN_WIDTH * 0.82;
const RING_RADIUS = SVG_SIZE / 2 - 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const CIRCLE_BASE = SVG_SIZE * 0.4;

const PHASE_COLORS: Record<string, [string, string]> = {
  Inhale: ["#6C63FF", "#8B5CF6"],
  Hold: ["#A78BFA", "#C4B5FD"],
  Exhale: ["#4F46E5", "#6C63FF"],
};

const BREATHING_VARIANT: Record<string, string> = {
  "478": "4-7-8",
  box:   "box",
  calm:  "deep_calm",
};

const PHASE_HINTS: Record<string, string> = {
  Inhale: "Breathe in slowly through nose",
  Hold: "Hold gently, stay still",
  Exhale: "Release slowly through mouth",
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function BreathingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logBreathingSession } = useActivitySessions();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [activeColors, setActiveColors] = useState<[string, string]>([
    "#6C63FF",
    "#8B5CF6",
  ]);

  const exercise = EXERCISES[exerciseIdx];
  const phase = exercise.phases[phaseIdx];

  const phaseIdxRef = useRef(0);
  const exerciseIdxRef = useRef(0);
  const sessionSecsRef = useRef(0);
  const isRunningRef = useRef(false);
  const phaseStartRef = useRef(0);
  const pausedElapsedRef = useRef(0);
  const phaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartedRef = useRef(false);
  const sessionLoggedRef = useRef(false);

  const circleScale = useSharedValue(0.52);
  const ringProgress = useSharedValue(0);
  const glowOpacity = useSharedValue(0.4);
  const outerRingScale = useSharedValue(1);

  const circleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: circleScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: outerRingScale.value }],
  }));

  const ringAnimProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - ringProgress.value),
  }));

  const startGlowPulse = useCallback(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    outerRingScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, []);

  const stopGlowPulse = useCallback(() => {
    cancelAnimation(glowOpacity);
    cancelAnimation(outerRingScale);
    glowOpacity.value = withTiming(0.4, { duration: 300 });
    outerRingScale.value = withTiming(1, { duration: 300 });
  }, []);

  const startPhase = useCallback((idx: number, elapsed: number = 0) => {
    const ex = EXERCISES[exerciseIdxRef.current];
    const ph = ex.phases[idx];
    const totalMs = ph.duration * 1000;
    const remainingMs = totalMs - elapsed;

    phaseIdxRef.current = idx;
    setPhaseIdx(idx);
    setCountdown(Math.ceil(remainingMs / 1000));
    setActiveColors(PHASE_COLORS[ph.name] ?? ["#6C63FF", "#8B5CF6"]);

    circleScale.value = withTiming(ph.toScale, {
      duration: remainingMs,
      easing:
        ph.name === "Hold" ? Easing.linear : Easing.bezier(0.4, 0.0, 0.2, 1.0),
    });

    ringProgress.value = elapsed / totalMs;
    ringProgress.value = withTiming(1, {
      duration: remainingMs,
      easing: Easing.linear,
    });

    phaseStartRef.current = Date.now() - elapsed;
    pausedElapsedRef.current = 0;

    phaseTimeoutRef.current = setTimeout(() => {
      const nextIdx = (idx + 1) % ex.phases.length;
      startPhase(nextIdx, 0);
    }, remainingMs);
  }, []);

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

  const handlePlayPause = useCallback(() => {
    if (isRunning) {
      isRunningRef.current = false;
      setIsRunning(false);
      pausedElapsedRef.current = Date.now() - phaseStartRef.current;
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);
      stopGlowPulse();
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    } else {
      isRunningRef.current = true;
      sessionStartedRef.current = true;
      setIsRunning(true);
      startGlowPulse();
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = setInterval(() => {
        setSessionSecs((s) => {
          sessionSecsRef.current = s + 1;
          return s + 1;
        });
      }, 1000);
      startTickInterval();
      startPhase(phaseIdxRef.current, pausedElapsedRef.current);
    }
  }, [isRunning, startPhase, startTickInterval, startGlowPulse, stopGlowPulse]);

  const handleStop = useCallback(() => {
    isRunningRef.current = false;
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
    if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    cancelAnimation(circleScale);
    cancelAnimation(ringProgress);
    stopGlowPulse();
    const variant = BREATHING_VARIANT[EXERCISES[exerciseIdxRef.current].id] ?? EXERCISES[exerciseIdxRef.current].id;
    sessionLoggedRef.current = true;
    logBreathingSession(variant, sessionSecsRef.current, false);
    router.back();
  }, [stopGlowPulse, logBreathingSession]);

  const handleSelectExercise = useCallback(
    (idx: number) => {
      if (idx === exerciseIdx) return;
      isRunningRef.current = false;
      setIsRunning(false);
      stopGlowPulse();
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);
      exerciseIdxRef.current = idx;
      phaseIdxRef.current = 0;
      pausedElapsedRef.current = 0;
      sessionSecsRef.current = 0;
      setExerciseIdx(idx);
      setPhaseIdx(0);
      setSessionSecs(0);
      setCountdown(EXERCISES[idx].phases[0].duration);
      setActiveColors(PHASE_COLORS["Inhale"]);
      circleScale.value = withTiming(0.52, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });
      ringProgress.value = withTiming(0, { duration: 300 });
    },
    [exerciseIdx, stopGlowPulse],
  );

  useEffect(() => {
    setCountdown(exercise.phases[0].duration);
    return () => {
      isRunningRef.current = false;
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      cancelAnimation(circleScale);
      cancelAnimation(ringProgress);
      if (sessionStartedRef.current && !sessionLoggedRef.current) {
        sessionLoggedRef.current = true;
        const variant = BREATHING_VARIANT[EXERCISES[exerciseIdxRef.current].id] ?? EXERCISES[exerciseIdxRef.current].id;
        logBreathingSession(variant, sessionSecsRef.current, false);
      }
    };
  }, [logBreathingSession]);

  const phaseLabel =
    isRunning || pausedElapsedRef.current > 0 ? phase.name : "Ready";
  const phaseHint = isRunning
    ? PHASE_HINTS[phase.name]
    : pausedElapsedRef.current > 0
      ? "Session paused"
      : "Press start to begin";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0F0A2A", "#1A1040", "#0F0A2A"]}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        style={[
          styles.ambientGlow,
          glowStyle,
          { backgroundColor: activeColors[0] + "40" },
        ]}
      />

      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <Animated.View entering={FadeInDown.delay(0)} style={styles.topBar}>
          <TouchableOpacity
            onPress={handleStop}
            style={styles.topBarBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.topBarTitle}>Breathing Exercise</Text>
          </View>
          <View style={styles.timerBadge}>
            <View style={[styles.timerDot, { backgroundColor: isRunning ? "#A78BFA" : "#555" }]} />
            <Text style={styles.timerText}>{formatTime(sessionSecs)}</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Exercise selector */}
      <Animated.View
        entering={FadeInDown.delay(80)}
        style={styles.exerciseRow}
      >
        {EXERCISES.map((ex, idx) => (
          <TouchableOpacity
            key={ex.id}
            onPress={() => handleSelectExercise(idx)}
            activeOpacity={0.8}
            style={[
              styles.exerciseChip,
              exerciseIdx === idx
                ? {
                    backgroundColor: ex.colors[0],
                    borderColor: ex.colors[0] + "80",
                  }
                : {
                    backgroundColor: "rgba(255,255,255,0.07)",
                    borderColor: "rgba(255,255,255,0.12)",
                  },
            ]}
          >
            <Text
              style={[
                styles.exerciseChipName,
                {
                  color: exerciseIdx === idx ? "#fff" : "rgba(255,255,255,0.6)",
                },
              ]}
            >
              {ex.name}
            </Text>
            <Text
              style={[
                styles.exerciseChipDesc,
                {
                  color:
                    exerciseIdx === idx
                      ? "rgba(255,255,255,0.75)"
                      : "rgba(255,255,255,0.35)",
                },
              ]}
            >
              {ex.description}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* Circle area */}
      <Animated.View entering={FadeIn.delay(160)} style={styles.circleArea}>
        <Animated.View
          style={[
            styles.outerGlowRing,
            glowStyle,
            { borderColor: activeColors[0] + "30" },
          ]}
        />
        <View
          style={[
            styles.outerGlowRing2,
            { borderColor: activeColors[0] + "15" },
          ]}
        />

        <Svg
          width={SVG_SIZE}
          height={SVG_SIZE}
          style={StyleSheet.absoluteFill}
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        >
          <Circle
            cx={SVG_SIZE / 2}
            cy={SVG_SIZE / 2}
            r={RING_RADIUS}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={3}
            fill="none"
          />
          <AnimatedCircle
            animatedProps={ringAnimProps}
            cx={SVG_SIZE / 2}
            cy={SVG_SIZE / 2}
            r={RING_RADIUS}
            stroke={activeColors[0]}
            strokeWidth={3}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90, ${SVG_SIZE / 2}, ${SVG_SIZE / 2})`}
          />
        </Svg>

        <Animated.View style={[styles.circleWrapper, circleAnimStyle]}>
          <LinearGradient
            colors={[activeColors[0], activeColors[1], activeColors[0] + "CC"]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.breathCircle}
          >
            <View style={styles.circleInnerGlow} />
            <Text style={styles.circlePhaseText}>{phaseLabel}</Text>
            {(isRunning || pausedElapsedRef.current > 0) && (
              <Text style={styles.circleCountdown}>{countdown}</Text>
            )}
          </LinearGradient>
        </Animated.View>
      </Animated.View>

      {/* Phase hint */}
      <Animated.View
        entering={FadeInUp.delay(200)}
        style={styles.hintContainer}
      >
        <Text style={styles.phaseHint}>{phaseHint}</Text>
      </Animated.View>

      {/* Phase pills */}
      <Animated.View
        entering={FadeInUp.delay(240)}
        style={styles.phasePills}
      >
        {exercise.phases.map((ph, i) => (
          <View
            key={`${ph.name}-${i}`}
            style={[
              styles.phasePill,
              isRunning && phaseIdx === i
                ? {
                    backgroundColor: PHASE_COLORS[ph.name][0] + "30",
                    borderColor: PHASE_COLORS[ph.name][0],
                  }
                : {
                    backgroundColor: "rgba(255,255,255,0.06)",
                    borderColor: "rgba(255,255,255,0.12)",
                  },
            ]}
          >
            <Text
              style={[
                styles.phasePillText,
                {
                  color:
                    isRunning && phaseIdx === i
                      ? PHASE_COLORS[ph.name][0]
                      : "rgba(255,255,255,0.45)",
                },
              ]}
            >
              {ph.name} · {ph.duration}s
            </Text>
          </View>
        ))}
      </Animated.View>

      {/* Controls — ghost square removed */}
      <Animated.View
        entering={FadeInUp.delay(280)}
        style={styles.controls}
      >
        <TouchableOpacity
          onPress={handleStop}
          style={styles.stopBtn}
          activeOpacity={0.8}
        >
          <View style={styles.stopBtnInner}>
            <Feather name="square" size={18} color="rgba(255,255,255,0.5)" />
          </View>
          <Text style={styles.stopBtnText}>End</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePlayPause}
          activeOpacity={0.88}
          style={styles.playBtnWrapper}
        >
          <LinearGradient
            colors={[activeColors[0], activeColors[1]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.playBtn}
          >
            <Feather
              name={isRunning ? "pause" : "play"}
              size={34}
              color="#fff"
            />
          </LinearGradient>
        </TouchableOpacity>

        {/* Empty spacer to keep play button centered — no visible square */}
        <View style={{ width: 56 }} />
      </Animated.View>

      {/* Tip card */}
      <Animated.View
        entering={FadeInUp.delay(320)}
        style={styles.tipCard}
      >
        <Feather
          name="info"
          size={14}
          color="rgba(167,139,250,0.8)"
          style={{ marginTop: 1 }}
        />
        <Text style={styles.tipText}>{exercise.tip}</Text>
      </Animated.View>

      <View style={{ height: bottomPadding + 16 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", backgroundColor: "#0F0A2A" },
  ambientGlow: {
    position: "absolute",
    width: SCREEN_WIDTH * 1.2,
    height: SCREEN_WIDTH * 1.2,
    borderRadius: SCREEN_WIDTH * 0.6,
    top: SCREEN_HEIGHT * 0.15,
    alignSelf: "center",
  },
  header: { paddingHorizontal: 20, paddingBottom: 16, overflow: "hidden", alignSelf: "stretch" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topBarBack: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  topBarTitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timerDot: { width: 6, height: 6, borderRadius: 3 },
  timerText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  exerciseRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
    paddingHorizontal: 20,
    width: "100%",
  },
  exerciseChip: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 3,
  },
  exerciseChipName: { fontSize: 13, fontWeight: "700", letterSpacing: -0.2 },
  exerciseChipDesc: { fontSize: 10, fontWeight: "400", textAlign: "center" },
  circleArea: {
    width: SVG_SIZE,
    height: SVG_SIZE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  outerGlowRing: {
    position: "absolute",
    width: SVG_SIZE + 40,
    height: SVG_SIZE + 40,
    borderRadius: (SVG_SIZE + 40) / 2,
    borderWidth: 1,
  },
  outerGlowRing2: {
    position: "absolute",
    width: SVG_SIZE + 80,
    height: SVG_SIZE + 80,
    borderRadius: (SVG_SIZE + 80) / 2,
    borderWidth: 1,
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
    gap: 6,
  },
  circleInnerGlow: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    bottom: 16,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  circlePhaseText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  circleCountdown: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 48,
    fontWeight: "200",
    letterSpacing: -2,
  },
  hintContainer: { marginBottom: 16, paddingHorizontal: 20 },
  phaseHint: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  phasePills: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 28,
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  phasePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  phasePillText: { fontSize: 12, fontWeight: "600", letterSpacing: 0.2 },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
    marginBottom: 24,
    width: "100%",
    paddingHorizontal: 20,
  },
  playBtnWrapper: {
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 16,
  },
  playBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  stopBtn: { alignItems: "center", gap: 6, width: 56 },
  stopBtnInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  stopBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 0.5,
  },
  tipCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "flex-start",
    width: SCREEN_WIDTH - 40,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    lineHeight: 20,
    fontWeight: "400",
  },
});
