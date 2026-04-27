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
  FadeIn,
} from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useActivitySessions } from "@/hooks/useActivitySessions";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

const TOTAL_SECS = STEPS.reduce((s, step) => s + step.duration, 0);

function formatTime(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function BodyFigure({ activeStep, isRunning }: { activeStep: number; isRunning: boolean }) {
  const step = STEPS[activeStep] ?? STEPS[0];
  const glowAnim = useSharedValue(0.4);

  useEffect(() => {
    if (isRunning) {
      glowAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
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

  const FIGURE_H = 220;
  const FIGURE_W = 80;

  const legActive = activeStep <= 3 || activeStep === 9;
  const torsoActive = (activeStep >= 4 && activeStep <= 6) || activeStep === 9;
  const armActive = activeStep === 6 || activeStep === 9;
  const headActive = activeStep === 8 || activeStep === 9;
  const neckActive = activeStep === 7 || activeStep === 9;

  return (
    <View style={{ height: FIGURE_H, width: FIGURE_W, alignItems: "center", position: "relative" }}>
      <View style={styles.figureBody}>
        <View style={[styles.figureHead, { backgroundColor: headActive ? "#6C63FF40" : "rgba(255,255,255,0.15)" }]} />
        <View style={[styles.figureNeck, { backgroundColor: neckActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
        <View style={[styles.figureTorso, { backgroundColor: torsoActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
        <View style={styles.figureArms}>
          <View style={[styles.figureArm, { backgroundColor: armActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
          <View style={[styles.figureArm, { backgroundColor: armActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
        </View>
        <View style={styles.figureLegs}>
          <View style={[styles.figureLeg, { backgroundColor: legActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
          <View style={[styles.figureLeg, { backgroundColor: legActive ? "#6C63FF40" : "rgba(255,255,255,0.1)" }]} />
        </View>
      </View>
      <Animated.View
        style={[
          styles.glowDot,
          glowStyle,
          { top: FIGURE_H * step.bodyY - 10, backgroundColor: "#A78BFA" },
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

// ─── Intro Screen ────────────────────────────────────────────────────────────

function IntroScreen({
  topPadding,
  bottomPadding,
  onStart,
  onBack,
}: {
  topPadding: number;
  bottomPadding: number;
  onStart: () => void;
  onBack: () => void;
}) {
  const totalMin = Math.round(TOTAL_SECS / 60);

  return (
    <View style={{ flex: 1, backgroundColor: "#0F0A2A" }}>
      <LinearGradient colors={["#0F0A2A", "#1A1040", "#0F0A2A"]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={onBack}
            style={styles.topBarBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.topBarTitle}>Body Scan</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.introScroll, { paddingBottom: bottomPadding + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.delay(0)} style={styles.introHero}>
          <LinearGradient
            colors={["rgba(108,99,255,0.25)", "rgba(108,99,255,0.08)"]}
            style={styles.introHeroGrad}
          >
            <Text style={{ fontSize: 56, marginBottom: 8 }}>🧘</Text>
            <Text style={styles.introTitle}>Body Scan Meditation</Text>
            <Text style={styles.introSubtitle}>
              A guided journey through every part of your body, releasing tension and building awareness.
            </Text>
            <View style={styles.introStats}>
              <View style={styles.introStat}>
                <Feather name="layers" size={14} color="#A78BFA" />
                <Text style={styles.introStatText}>{STEPS.length} body regions</Text>
              </View>
              <View style={styles.introStatDivider} />
              <View style={styles.introStat}>
                <Feather name="clock" size={14} color="#A78BFA" />
                <Text style={styles.introStatText}>~{totalMin} min</Text>
              </View>
              <View style={styles.introStatDivider} />
              <View style={styles.introStat}>
                <Feather name="bar-chart-2" size={14} color="#A78BFA" />
                <Text style={styles.introStatText}>All levels</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Tip */}
        <Animated.View entering={FadeInDown.delay(80)} style={styles.introTip}>
          <Feather name="moon" size={14} color="#A78BFA" />
          <Text style={styles.introTipText}>
            Lie down if possible. Close your eyes and breathe naturally throughout.
          </Text>
        </Animated.View>

        {/* Step list */}
        <Animated.View entering={FadeInDown.delay(140)}>
          <Text style={styles.introSectionLabel}>SESSION OVERVIEW</Text>
          {STEPS.map((s, i) => (
            <View key={s.id} style={styles.introStepRow}>
              <View style={styles.introStepLeft}>
                <View style={styles.introStepNumWrap}>
                  <Text style={styles.introStepNum}>{i + 1}</Text>
                </View>
                {i < STEPS.length - 1 && <View style={styles.introStepLine} />}
              </View>
              <View style={styles.introStepCard}>
                <Text style={{ fontSize: 20, marginRight: 10 }}>{s.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.introStepLabel}>{s.label}</Text>
                  <Text style={styles.introStepDuration}>{s.duration}s focus</Text>
                </View>
              </View>
            </View>
          ))}
        </Animated.View>
      </ScrollView>

      {/* Fixed begin button */}
      <Animated.View
        entering={FadeInUp.delay(200)}
        style={[styles.introFooter, { paddingBottom: bottomPadding + 20 }]}
      >
        <TouchableOpacity onPress={onStart} activeOpacity={0.88} style={styles.beginBtnWrap}>
          <LinearGradient
            colors={["#6C63FF", "#8B5CF6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.beginBtn}
          >
            <Feather name="play" size={18} color="#fff" />
            <Text style={styles.beginBtnText}>Begin Session</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function BodyScanScreen() {
  const insets = useSafeAreaInsets();
  const { logBodyScanSession } = useActivitySessions();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const [phase, setPhase] = useState<"intro" | "session" | "completed">("intro");
  const [isRunning, setIsRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [countdown, setCountdown] = useState(STEPS[0].duration);
  const [sessionSecs, setSessionSecs] = useState(0);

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
      setPhase("completed");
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

  const startSession = () => {
    isRunningRef.current = true;
    sessionStartedRef.current = true;
    setIsRunning(true);
    setPhase("session");
    pulseAnim.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1, true,
    );
    sessionRef.current = setInterval(() => {
      setSessionSecs((s) => { sessionSecsRef.current = s + 1; return s + 1; });
    }, 1000);
    goToStep(0);
  };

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
      setIsRunning(true);
      pulseAnim.value = withRepeat(
        withSequence(withTiming(1.05, { duration: 1000 }), withTiming(1, { duration: 1000 })),
        -1, true,
      );
      sessionRef.current = setInterval(() => {
        setSessionSecs((s) => { sessionSecsRef.current = s + 1; return s + 1; });
      }, 1000);
      const remaining = pausedRemainingRef.current;
      pausedRemainingRef.current = null;
      goToStep(stepIdxRef.current, remaining ?? undefined);
    }
  };

  const handleBack = () => {
    clearTimers();
    cancelAnimation(pulseAnim);
    if (sessionStartedRef.current && !sessionLoggedRef.current) {
      sessionLoggedRef.current = true;
      logBodyScanSession(stepIdxRef.current, STEPS.length, sessionSecsRef.current, false);
    }
    if (phase === "session") {
      setPhase("intro");
      setIsRunning(false);
      isRunningRef.current = false;
      setStepIdx(0);
      setSessionSecs(0);
      setCountdown(STEPS[0].duration);
      sessionStartedRef.current = false;
      sessionLoggedRef.current = false;
      sessionSecsRef.current = 0;
      stepIdxRef.current = 0;
      pausedRemainingRef.current = null;
    } else {
      router.back();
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

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseAnim.value }] }));

  // ── Intro ──────────────────────────────────────────────────────────────────
  if (phase === "intro") {
    return (
      <IntroScreen
        topPadding={topPadding}
        bottomPadding={bottomPadding}
        onStart={startSession}
        onBack={() => router.back()}
      />
    );
  }

  // ── Completed ──────────────────────────────────────────────────────────────
  if (phase === "completed") {
    return (
      <View style={{ flex: 1, backgroundColor: "#0F0A2A" }}>
        <LinearGradient colors={["#0F0A2A", "#1A1040", "#0F0A2A"]} style={StyleSheet.absoluteFill} />
        <View style={[styles.completedContainer, { paddingTop: topPadding }]}>
          <Animated.View entering={FadeInDown} style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 72, marginBottom: 16 }}>✨</Text>
            <Text style={styles.completedTitle}>Session Complete!</Text>
            <Text style={styles.completedSub}>
              You scanned your entire body in {formatTime(sessionSecs)}. You should feel deeply relaxed.
            </Text>
            <View style={styles.completedStats}>
              <View style={styles.completedStat}>
                <Text style={styles.completedStatVal}>{STEPS.length}</Text>
                <Text style={styles.completedStatLabel}>Body parts</Text>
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

  // ── Session ────────────────────────────────────────────────────────────────
  const step = STEPS[stepIdx];
  const isPaused = !isRunning && sessionSecs > 0;
  const upcomingSteps = STEPS.slice(stepIdx + 1, stepIdx + 4);

  return (
    <View style={{ flex: 1, backgroundColor: "#0F0A2A" }}>
      <LinearGradient colors={["#0F0A2A", "#1A1040", "#0F0A2A"]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: topPadding + 12 }]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.topBarBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.topBarTitle}>Body Scan</Text>
          </View>
          <View style={styles.timerBadge}>
            <View style={[styles.timerDot, { backgroundColor: isRunning ? "#A78BFA" : isPaused ? "#F59E0B" : "#555" }]} />
            <Text style={styles.timerText}>{isPaused ? "PAUSED" : formatTime(sessionSecs)}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.body, { paddingBottom: bottomPadding + 160 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress */}
        <Animated.View entering={FadeInDown.delay(0)}>
          <StepProgress current={stepIdx} total={STEPS.length} />
          <Text style={styles.stepCounter}>{stepIdx + 1} of {STEPS.length}</Text>
        </Animated.View>

        {/* Body figure + step info */}
        <View style={styles.mainContent}>
          <Animated.View entering={FadeInDown.delay(60)} style={styles.figureWrapper}>
            <LinearGradient
              colors={["rgba(108,99,255,0.15)", "rgba(108,99,255,0.05)"]}
              style={styles.figureCard}
            >
              <BodyFigure activeStep={stepIdx} isRunning={isRunning} />
            </LinearGradient>
          </Animated.View>

          <View style={styles.stepInfo}>
            <Animated.View entering={FadeInDown.delay(100)} style={styles.activeStepCard}>
              <LinearGradient
                colors={["rgba(108,99,255,0.22)", "rgba(108,99,255,0.08)"]}
                style={styles.activeStepGrad}
              >
                <Text style={{ fontSize: 26, marginBottom: 6 }}>{step.emoji}</Text>
                <Text style={styles.stepLabel}>{step.label}</Text>
                <View style={styles.countdownRow}>
                  <Feather name="clock" size={12} color="rgba(255,255,255,0.5)" />
                  <Text style={styles.countdownText}>{countdown}s</Text>
                </View>
              </LinearGradient>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(140)} style={styles.instructionCard}>
              <Text style={styles.instructionText}>{step.instruction}</Text>
            </Animated.View>
          </View>
        </View>

        {/* Coming up */}
        {upcomingSteps.length > 0 && (
          <Animated.View entering={FadeInDown.delay(180)} style={styles.upcomingSection}>
            <Text style={styles.upcomingTitle}>Coming up</Text>
            <View style={styles.upcomingList}>
              {upcomingSteps.map((s, i) => (
                <View key={s.id} style={styles.upcomingCard}>
                  <LinearGradient
                    colors={["rgba(255,255,255,0.07)", "rgba(255,255,255,0.03)"]}
                    style={styles.upcomingCardGrad}
                  >
                    <View style={styles.upcomingCardNum}>
                      <Text style={styles.upcomingCardNumText}>{stepIdx + 2 + i}</Text>
                    </View>
                    <Text style={{ fontSize: 22 }}>{s.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.upcomingCardLabel}>{s.label}</Text>
                      <Text style={styles.upcomingCardDuration}>{s.duration}s</Text>
                    </View>
                    <Feather name="chevron-right" size={14} color="rgba(255,255,255,0.2)" />
                  </LinearGradient>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {isPaused && (
          <Animated.View entering={FadeInDown} style={styles.pausedBanner}>
            <Feather name="pause-circle" size={14} color="#F59E0B" />
            <Text style={styles.pausedText}>Paused · tap play to continue from where you left off</Text>
          </Animated.View>
        )}
      </ScrollView>

      {/* Fixed controls */}
      <Animated.View
        entering={FadeInUp.delay(200)}
        style={[styles.controlsFixed, { paddingBottom: bottomPadding + 16 }]}
      >
        <LinearGradient
          colors={["transparent", "#0F0A2Aee", "#0F0A2A"]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => { if (stepIdx > 0) goToStep(stepIdx - 1); }}
            style={[styles.controlBtn, { opacity: stepIdx === 0 ? 0.3 : 1 }]}
            disabled={stepIdx === 0}
          >
            <Feather name="skip-back" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          <Animated.View style={pulseStyle}>
            <TouchableOpacity onPress={handlePlayPause} activeOpacity={0.88}>
              <LinearGradient
                colors={isPaused ? ["#F59E0B", "#EF4444"] : ["#6C63FF", "#8B5CF6"]}
                style={styles.playBtn}
              >
                <Feather name={isRunning ? "pause" : "play"} size={32} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            onPress={() => goToStep(stepIdx + 1)}
            style={[styles.controlBtn, { opacity: stepIdx >= STEPS.length - 1 ? 0.3 : 1 }]}
            disabled={stepIdx >= STEPS.length - 1}
          >
            <Feather name="skip-forward" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // ── shared header ──────────────────────────────────────────────────────────
  header: { paddingHorizontal: 20, paddingBottom: 14 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topBarBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.2)",
  },
  topBarTitle: { color: "rgba(255,255,255,0.9)", fontSize: 16, fontWeight: "700" },
  timerBadge: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  timerDot: { width: 6, height: 6, borderRadius: 3 },
  timerText: { color: "rgba(255,255,255,0.9)", fontSize: 13, fontWeight: "600" },

  // ── intro ──────────────────────────────────────────────────────────────────
  introScroll: { paddingHorizontal: 20, paddingTop: 20 },
  introHero: { marginBottom: 16, borderRadius: 24, overflow: "hidden" },
  introHeroGrad: {
    padding: 24, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.25)", borderRadius: 24,
  },
  introTitle: { color: "#fff", fontSize: 22, fontWeight: "800", letterSpacing: -0.5, marginBottom: 8, textAlign: "center" },
  introSubtitle: { color: "rgba(255,255,255,0.55)", fontSize: 13, textAlign: "center", lineHeight: 20, marginBottom: 20 },
  introStats: { flexDirection: "row", alignItems: "center", gap: 0 },
  introStat: { flexDirection: "row", alignItems: "center", gap: 5 },
  introStatText: { color: "rgba(255,255,255,0.65)", fontSize: 12, fontWeight: "600" },
  introStatDivider: { width: 1, height: 14, backgroundColor: "rgba(255,255,255,0.2)", marginHorizontal: 12 },
  introTip: {
    flexDirection: "row", alignItems: "flex-start", gap: 10,
    backgroundColor: "rgba(167,139,250,0.1)",
    borderRadius: 14, padding: 14, marginBottom: 24,
    borderWidth: 1, borderColor: "rgba(167,139,250,0.2)",
  },
  introTipText: { flex: 1, color: "rgba(255,255,255,0.6)", fontSize: 13, lineHeight: 18 },
  introSectionLabel: {
    color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: "700",
    letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 16,
  },
  introStepRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 0 },
  introStepLeft: { alignItems: "center", width: 32, marginRight: 12 },
  introStepNumWrap: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: "rgba(108,99,255,0.3)",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.5)",
    alignItems: "center", justifyContent: "center",
  },
  introStepNum: { color: "#A78BFA", fontSize: 11, fontWeight: "800" },
  introStepLine: { width: 1, flex: 1, minHeight: 16, backgroundColor: "rgba(108,99,255,0.2)", marginVertical: 4 },
  introStepCard: {
    flex: 1, flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 14, padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
  },
  introStepLabel: { color: "#fff", fontSize: 14, fontWeight: "700", marginBottom: 2 },
  introStepDuration: { color: "rgba(255,255,255,0.4)", fontSize: 12 },
  introFooter: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 20,
    backgroundColor: "#0F0A2A",
    borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.07)",
  },
  beginBtnWrap: { borderRadius: 18, overflow: "hidden" },
  beginBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 18, borderRadius: 18,
  },
  beginBtnText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },

  // ── session body ───────────────────────────────────────────────────────────
  body: { paddingHorizontal: 20, paddingTop: 16, alignItems: "center" },
  stepDots: { flexDirection: "row", gap: 4, justifyContent: "center", marginBottom: 6 },
  stepDot: { height: 6, borderRadius: 3 },
  stepCounter: { color: "rgba(255,255,255,0.4)", fontSize: 12, textAlign: "center", marginBottom: 20 },
  mainContent: { flexDirection: "row", gap: 14, width: "100%", marginBottom: 24 },
  figureWrapper: { width: 110 },
  figureCard: {
    borderRadius: 20, padding: 12, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.2)", height: 260,
  },
  figureBody: { alignItems: "center", width: "100%", gap: 2 },
  figureHead: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.3)" },
  figureNeck: { width: 12, height: 9 },
  figureTorso: { width: 46, height: 62, borderRadius: 8, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.2)" },
  figureArms: { flexDirection: "row", gap: 52, marginTop: -54, marginBottom: 54 },
  figureArm: { width: 12, height: 54, borderRadius: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  figureLegs: { flexDirection: "row", gap: 6 },
  figureLeg: { width: 18, height: 70, borderRadius: 9, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.2)" },
  glowDot: { position: "absolute", width: 20, height: 20, borderRadius: 10, left: "50%", marginLeft: -10 },
  stepInfo: { flex: 1, gap: 12 },
  activeStepCard: { borderRadius: 18, overflow: "hidden" },
  activeStepGrad: {
    padding: 16, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.3)", borderRadius: 18,
  },
  stepLabel: { color: "#fff", fontSize: 15, fontWeight: "800", textAlign: "center", letterSpacing: -0.3 },
  countdownRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  countdownText: { color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: "600" },
  instructionCard: {
    backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
  },
  instructionText: { color: "rgba(255,255,255,0.7)", fontSize: 13, lineHeight: 20 },

  // ── coming up ──────────────────────────────────────────────────────────────
  upcomingSection: { width: "100%", marginBottom: 12 },
  upcomingTitle: {
    color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: "700",
    textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10,
  },
  upcomingList: { gap: 8 },
  upcomingCard: { borderRadius: 16, overflow: "hidden" },
  upcomingCardGrad: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", borderRadius: 16,
  },
  upcomingCardNum: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: "rgba(108,99,255,0.25)",
    borderWidth: 1, borderColor: "rgba(108,99,255,0.4)",
    alignItems: "center", justifyContent: "center",
  },
  upcomingCardNumText: { color: "#A78BFA", fontSize: 10, fontWeight: "800" },
  upcomingCardLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "700" },
  upcomingCardDuration: { color: "rgba(255,255,255,0.35)", fontSize: 11, marginTop: 1 },

  // ── paused banner ──────────────────────────────────────────────────────────
  pausedBanner: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4, marginBottom: 8 },
  pausedText: { color: "#F59E0B", fontSize: 12, fontWeight: "500" },

  // ── fixed controls ─────────────────────────────────────────────────────────
  controlsFixed: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 40,
    alignItems: "center",
  },
  controlsRow: { flexDirection: "row", alignItems: "center", gap: 32 },
  controlBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.09)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center", justifyContent: "center",
  },
  playBtn: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: "rgba(255,255,255,0.2)",
  },

  // ── completed ──────────────────────────────────────────────────────────────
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
