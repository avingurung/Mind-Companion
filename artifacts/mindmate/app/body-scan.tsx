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
  cancelAnimation,
  Easing,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useActivitySessions } from "@/hooks/useActivitySessions";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const STEPS = [
  {
    id: 0,
    label: "Feet & Toes",
    emoji: "🦶",
    bodyY: 0.88,
    duration: 30,
    instruction:
      "Focus on your feet. Notice any sensations — warmth, tingling, or pressure. Let them soften and relax completely.",
  },
  {
    id: 1,
    label: "Calves & Shins",
    emoji: "🦵",
    bodyY: 0.76,
    duration: 25,
    instruction:
      "Move your attention up to your calves and shins. Feel the muscles release. Let go of any tightness.",
  },
  {
    id: 2,
    label: "Knees & Thighs",
    emoji: "🦵",
    bodyY: 0.65,
    duration: 25,
    instruction:
      "Bring awareness to your knees and thighs. They carry so much each day — allow them to rest deeply now.",
  },
  {
    id: 3,
    label: "Hips & Pelvis",
    emoji: "🧘",
    bodyY: 0.56,
    duration: 30,
    instruction:
      "Notice your hips and pelvis. This area holds a lot of tension. Breathe into it and let it melt away.",
  },
  {
    id: 4,
    label: "Stomach & Back",
    emoji: "💆",
    bodyY: 0.47,
    duration: 30,
    instruction:
      "Your stomach rises and falls with each breath. Feel your lower back against the surface beneath you. Relax everything here.",
  },
  {
    id: 5,
    label: "Chest & Ribs",
    emoji: "❤️",
    bodyY: 0.38,
    duration: 25,
    instruction:
      "Notice your chest expanding with each inhale. Feel your ribs widen and contract. Your heart is beating steadily — feel its rhythm.",
  },
  {
    id: 6,
    label: "Shoulders & Arms",
    emoji: "💪",
    bodyY: 0.3,
    duration: 30,
    instruction:
      "Let your shoulders drop away from your ears. Feel the weight of your arms. Release any tension in your hands and fingers.",
  },
  {
    id: 7,
    label: "Neck & Throat",
    emoji: "🎵",
    bodyY: 0.22,
    duration: 20,
    instruction:
      "Soften your neck and throat. Unclench your jaw. Let your tongue rest gently at the bottom of your mouth.",
  },
  {
    id: 8,
    label: "Face & Head",
    emoji: "😌",
    bodyY: 0.12,
    duration: 25,
    instruction:
      "Relax your forehead, eyes, and cheeks. Let your whole face soften like a mask gently falling away. Feel peaceful.",
  },
  {
    id: 9,
    label: "Whole Body",
    emoji: "✨",
    bodyY: 0.5,
    duration: 30,
    instruction:
      "Now feel your whole body at once — completely relaxed, heavy, and at peace. You are exactly where you need to be.",
  },
];

function formatTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function BodyFigure({
  activeStep,
  isRunning,
}: {
  activeStep: number;
  isRunning: boolean;
}) {
  const step = STEPS[activeStep] ?? STEPS[0];
  const glowY = step.bodyY;
  const glowAnim = useSharedValue(0.4);

  useEffect(() => {
    if (isRunning) {
      glowAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, {
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(glowAnim);
      glowAnim.value = withTiming(0.4, { duration: 400 });
    }
  }, [isRunning, activeStep]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glowAnim.value }));

  const FIGURE_H = 260;
  const FIGURE_W = 100;

  return (
    <View
      style={[styles.figureContainer, { height: FIGURE_H, width: FIGURE_W }]}
    >
      <View style={styles.figureBody}>
        <View
          style={[
            styles.figureHead,
            {
              backgroundColor:
                activeStep === 8 || activeStep === 9
                  ? "#6C63FF40"
                  : "rgba(255,255,255,0.15)",
            },
          ]}
        />
        <View style={styles.figureNeck} />
        <View
          style={[
            styles.figureTorso,
            {
              backgroundColor:
                (activeStep >= 4 && activeStep <= 6) || activeStep === 9
                  ? "#6C63FF40"
                  : "rgba(255,255,255,0.1)",
            },
          ]}
        />
        <View style={styles.figureArms}>
          <View
            style={[
              styles.figureArm,
              {
                backgroundColor:
                  activeStep === 6 || activeStep === 9
                    ? "#6C63FF40"
                    : "rgba(255,255,255,0.1)",
              },
            ]}
          />
          <View
            style={[
              styles.figureArm,
              {
                backgroundColor:
                  activeStep === 6 || activeStep === 9
                    ? "#6C63FF40"
                    : "rgba(255,255,255,0.1)",
              },
            ]}
          />
        </View>
        <View style={styles.figureLegs}>
          <View
            style={[
              styles.figureLeg,
              {
                backgroundColor:
                  activeStep <= 3 || activeStep === 9
                    ? "#6C63FF40"
                    : "rgba(255,255,255,0.1)",
              },
            ]}
          />
          <View
            style={[
              styles.figureLeg,
              {
                backgroundColor:
                  activeStep <= 3 || activeStep === 9
                    ? "#6C63FF40"
                    : "rgba(255,255,255,0.1)",
              },
            ]}
          />
        </View>
      </View>
      <Animated.View
        style={[
          styles.glowDot,
          glowStyle,
          { top: FIGURE_H * glowY - 10, backgroundColor: "#A78BFA" },
        ]}
      />
    </View>
  );
}

function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <View style={styles.stepDots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.stepDot,
            i < current
              ? { backgroundColor: "#6C63FF", width: 8 }
              : i === current
                ? { backgroundColor: "#A78BFA", width: 20 }
                : { backgroundColor: "rgba(255,255,255,0.2)", width: 8 },
          ]}
        />
      ))}
    </View>
  );
}

export default function MeditationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logBodyScanSession } = useActivitySessions();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const [isRunning, setIsRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [countdown, setCountdown] = useState(STEPS[0].duration);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [completed, setCompleted] = useState(false);

  const isRunningRef = useRef(false);
  const stepIdxRef = useRef(0);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveCountdownRef = useRef(STEPS[0].duration);
  const pausedRemainingRef = useRef<number | null>(null);
  const sessionSecsRef = useRef(0);
  const sessionStartedRef = useRef(false);
  const sessionLoggedRef = useRef(false);

  const pulseAnim = useSharedValue(1);

  const clearStepTimers = () => {
    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  };

  const clearTimers = () => {
    clearStepTimers();
    if (sessionRef.current) clearInterval(sessionRef.current);
  };

  const goToStep = useCallback((idx: number, startFrom?: number) => {
    if (idx >= STEPS.length) {
      setCompleted(true);
      setIsRunning(false);
      isRunningRef.current = false;
      clearTimers();
      sessionLoggedRef.current = true;
      logBodyScanSession(STEPS.length, STEPS.length, sessionSecsRef.current, true);
      return;
    }
    stepIdxRef.current = idx;
    setStepIdx(idx);
    const duration = startFrom ?? STEPS[idx].duration;
    setCountdown(duration);
    liveCountdownRef.current = duration;

    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        const next = prev <= 1 ? 0 : prev - 1;
        liveCountdownRef.current = next;
        if (prev <= 1) clearInterval(countdownRef.current!);
        return next;
      });
    }, 1000);

    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    stepTimerRef.current = setTimeout(() => {
      if (isRunningRef.current) goToStep(stepIdxRef.current + 1);
    }, duration * 1000);
  }, []);

  const handlePlayPause = () => {
    if (isRunning) {
      pausedRemainingRef.current = liveCountdownRef.current;
      isRunningRef.current = false;
      setIsRunning(false);
      clearStepTimers();
      if (sessionRef.current) clearInterval(sessionRef.current);
      cancelAnimation(pulseAnim);
    } else {
      isRunningRef.current = true;
      sessionStartedRef.current = true;
      setIsRunning(true);
      pulseAnim.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000 }),
          withTiming(1, { duration: 1000 }),
        ),
        -1,
        true,
      );
      sessionRef.current = setInterval(() => {
        setSessionSecs((s) => {
          sessionSecsRef.current = s + 1;
          return s + 1;
        });
      }, 1000);
      const remaining = pausedRemainingRef.current;
      pausedRemainingRef.current = null;
      goToStep(stepIdxRef.current, remaining ?? undefined);
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      cancelAnimation(pulseAnim);
      if (sessionStartedRef.current && !sessionLoggedRef.current) {
        sessionLoggedRef.current = true;
        logBodyScanSession(stepIdxRef.current, STEPS.length, sessionSecsRef.current, false);
      }
    };
  }, [logBodyScanSession]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));
  const step = STEPS[stepIdx];

  const isPaused = !isRunning && sessionSecs > 0;
  const remainingAfterCurrent = STEPS.length - stepIdx - 1;

  if (completed) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0F0A2A" }}>
        <LinearGradient
          colors={["#0F0A2A", "#1A1040", "#0F0A2A"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.completedContainer, { paddingTop: topPadding }]}>
          <Animated.View
            entering={FadeInDown}
            style={{ alignItems: "center" }}
          >
            <Text style={{ fontSize: 72, marginBottom: 16 }}>✨</Text>
            <Text style={styles.completedTitle}>Session Complete!</Text>
            <Text style={styles.completedSub}>
              You scanned your entire body in {formatTime(sessionSecs)}. You
              should feel deeply relaxed.
            </Text>
            <View style={styles.completedStats}>
              <View style={styles.completedStat}>
                <Text style={styles.completedStatVal}>{STEPS.length}</Text>
                <Text style={styles.completedStatLabel}>Body parts</Text>
              </View>
              <View style={styles.completedStat}>
                <Text style={styles.completedStatVal}>
                  {formatTime(sessionSecs)}
                </Text>
                <Text style={styles.completedStatLabel}>Duration</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.doneBtn}
            >
              <LinearGradient
                colors={["#6C63FF", "#8B5CF6"]}
                style={styles.doneBtnGrad}
              >
                <Text style={styles.doneBtnText}>Back to Home</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0F0A2A" }}>
      <LinearGradient
        colors={["#0F0A2A", "#1A1040", "#0F0A2A"]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => {
              clearTimers();
              if (sessionStartedRef.current && !sessionLoggedRef.current) {
                sessionLoggedRef.current = true;
                logBodyScanSession(stepIdxRef.current, STEPS.length, sessionSecsRef.current, false);
              }
              router.back();
            }}
            style={styles.topBarBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.topBarTitle}>Body Scan</Text>
          </View>
          <View style={styles.timerBadge}>
            <View
              style={[
                styles.timerDot,
                {
                  backgroundColor: isRunning
                    ? "#A78BFA"
                    : isPaused
                      ? "#F59E0B"
                      : "#555",
                },
              ]}
            />
            <Text style={styles.timerText}>
              {isPaused ? "PAUSED" : formatTime(sessionSecs)}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: bottomPadding + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(0)}>
          <StepProgress current={stepIdx} total={STEPS.length} />
          <Text style={styles.stepCounter}>
            {stepIdx + 1} of {STEPS.length}
          </Text>
        </Animated.View>

        <View style={styles.mainContent}>
          <Animated.View
            entering={FadeInDown.delay(80)}
            style={styles.figureWrapper}
          >
            <LinearGradient
              colors={["rgba(108,99,255,0.15)", "rgba(108,99,255,0.05)"]}
              style={styles.figureCard}
            >
              <BodyFigure activeStep={stepIdx} isRunning={isRunning} />
            </LinearGradient>
          </Animated.View>

          <View style={styles.stepInfo}>
            <Animated.View
              entering={FadeInDown.delay(100)}
              style={styles.activeStepCard}
            >
              <LinearGradient
                colors={["rgba(108,99,255,0.2)", "rgba(108,99,255,0.08)"]}
                style={styles.activeStepGrad}
              >
                <Text style={{ fontSize: 28, marginBottom: 6 }}>
                  {step.emoji}
                </Text>
                <Text style={styles.stepLabel}>{step.label}</Text>
                <View style={styles.countdownRow}>
                  <Feather
                    name="clock"
                    size={12}
                    color="rgba(255,255,255,0.5)"
                  />
                  <Text style={styles.countdownText}>{countdown}s</Text>
                </View>
              </LinearGradient>
            </Animated.View>

            <Animated.View
              entering={FadeInDown.delay(160)}
              style={styles.instructionCard}
            >
              <Text style={styles.instructionText}>{step.instruction}</Text>
            </Animated.View>
          </View>
        </View>

        {remainingAfterCurrent > 0 && (
          <Animated.View entering={FadeInDown.delay(240)}>
            <Text style={styles.upcomingTitle}>Coming up</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.upcomingRow}
            >
              {STEPS.slice(stepIdx + 1, stepIdx + 4).map((s) => (
                <View key={s.id} style={styles.upcomingChip}>
                  <Text style={{ fontSize: 14 }}>{s.emoji}</Text>
                  <Text style={styles.upcomingLabel}>{s.label}</Text>
                </View>
              ))}
              {remainingAfterCurrent > 3 && (
                <View style={styles.upcomingChip}>
                  <Text style={styles.upcomingLabel}>
                    +{remainingAfterCurrent - 3} more
                  </Text>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        )}

        <Animated.View
          entering={FadeInUp.delay(200)}
          style={styles.controls}
        >
          <TouchableOpacity
            onPress={() => {
              if (stepIdx > 0) goToStep(stepIdx - 1);
            }}
            style={[styles.controlBtn, { opacity: stepIdx === 0 ? 0.3 : 1 }]}
          >
            <Feather name="skip-back" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          <Animated.View style={pulseStyle}>
            <TouchableOpacity onPress={handlePlayPause} activeOpacity={0.88}>
              <LinearGradient
                colors={
                  isPaused
                    ? ["#F59E0B", "#EF4444"]
                    : ["#6C63FF", "#8B5CF6"]
                }
                style={styles.playBtn}
              >
                <Feather
                  name={isRunning ? "pause" : "play"}
                  size={32}
                  color="#fff"
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            onPress={() => goToStep(stepIdx + 1)}
            style={[
              styles.controlBtn,
              { opacity: stepIdx >= STEPS.length - 1 ? 0.3 : 1 },
            ]}
            disabled={stepIdx >= STEPS.length - 1}
          >
            <Feather
              name="skip-forward"
              size={20}
              color="rgba(255,255,255,0.7)"
            />
          </TouchableOpacity>
        </Animated.View>

        {isPaused && (
          <Animated.View entering={FadeInDown} style={styles.pausedBanner}>
            <Feather name="pause-circle" size={14} color="#F59E0B" />
            <Text style={styles.pausedText}>
              Paused · tap play to continue from where you left off
            </Text>
          </Animated.View>
        )}

        <Animated.View
          entering={FadeInUp.delay(280)}
          style={styles.tipCard}
        >
          <Feather name="info" size={13} color="rgba(167,139,250,0.7)" />
          <Text style={styles.tipText}>
            {isPaused
              ? "Your position is saved. Resume whenever you're ready."
              : "Lie down if possible. Close your eyes and breathe naturally throughout the session."}
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 14, overflow: "hidden" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topBarBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  topBarTitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 16,
    fontWeight: "700",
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
  },
  body: { paddingHorizontal: 20, paddingTop: 16, alignItems: "center" },
  stepDots: {
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    marginBottom: 6,
  },
  stepDot: { height: 6, borderRadius: 3 },
  stepCounter: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 12,
    textAlign: "center",
    marginBottom: 20,
  },
  mainContent: {
    flexDirection: "row",
    gap: 16,
    width: "100%",
    marginBottom: 24,
  },
  figureWrapper: { width: 120 },
  figureCard: {
    borderRadius: 20,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(108,99,255,0.2)",
    height: 280,
  },
  figureContainer: { alignItems: "center", position: "relative" },
  figureBody: { alignItems: "center", width: "100%", gap: 2 },
  figureHead: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
  },
  figureNeck: {
    width: 14,
    height: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  figureTorso: {
    width: 52,
    height: 70,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
  },
  figureArms: {
    flexDirection: "row",
    gap: 60,
    marginTop: -60,
    marginBottom: 60,
  },
  figureArm: {
    width: 14,
    height: 60,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  figureLegs: { flexDirection: "row", gap: 8 },
  figureLeg: {
    width: 20,
    height: 80,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
  },
  glowDot: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: 10,
    left: "50%",
    marginLeft: -10,
  },
  stepInfo: { flex: 1, gap: 12 },
  activeStepCard: { borderRadius: 18, overflow: "hidden" },
  activeStepGrad: {
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(108,99,255,0.3)",
    borderRadius: 18,
  },
  stepLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  countdownText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    fontWeight: "600",
  },
  instructionCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  instructionText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    lineHeight: 20,
  },
  upcomingTitle: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  upcomingRow: { gap: 8, paddingRight: 20 },
  upcomingChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  upcomingLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    fontWeight: "500",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    marginTop: 28,
    marginBottom: 12,
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  pausedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  pausedText: {
    color: "#F59E0B",
    fontSize: 12,
    fontWeight: "500",
  },
  tipCard: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "flex-start",
  },
  tipText: {
    flex: 1,
    color: "rgba(255,255,255,0.45)",
    fontSize: 12,
    lineHeight: 18,
  },
  completedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  completedTitle: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 12,
    textAlign: "center",
  },
  completedSub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
  },
  completedStats: { flexDirection: "row", gap: 24, marginBottom: 32 },
  completedStat: { alignItems: "center", gap: 4 },
  completedStatVal: { color: "#fff", fontSize: 24, fontWeight: "800" },
  completedStatLabel: { color: "rgba(255,255,255,0.5)", fontSize: 12 },
  doneBtn: { borderRadius: 24, overflow: "hidden" },
  doneBtnGrad: { paddingHorizontal: 36, paddingVertical: 16 },
  doneBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
