import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  withSpring,
  withTiming,
  withSequence,
  withRepeat,
  withDelay,
  interpolate,
  Extrapolation,
  Easing,
} from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const ONBOARDING_KEY = "mindmate_onboarded";

// ─── Slides ───────────────────────────────────────────────────────────────────
const SLIDES = [
  {
    id: "1",
    emoji: "🧠",
    title: "Welcome to\nMindMate",
    subtitle:
      "Your personal AI companion for mental wellness. Check in daily, track your mood, and feel better — one step at a time.",
    gradient: ["#0F0E1A", "#1A1838", "#201E42"] as [string, string, string],
    accentColor: "#A78BFA",
    features: ["Daily mood check-ins", "AI-powered support", "Breathing exercises"],
  },
  {
    id: "2",
    emoji: "📊",
    title: "Track Your\nMood Journey",
    subtitle:
      "See patterns in how you feel over time. Understanding your emotions is the first step to improving them.",
    gradient: ["#0F0E1A", "#171525", "#1E1B38"] as [string, string, string],
    accentColor: "#8B5CF6",
    features: ["7-day mood charts", "Streak tracking", "Personal insights"],
  },
  {
    id: "3",
    emoji: "🌬️",
    title: "Breathe &\nFind Calm",
    subtitle:
      "Guided breathing exercises proven to reduce anxiety and stress. Your calm is just a few breaths away.",
    gradient: ["#0D0E1A", "#111827", "#152240"] as [string, string, string],
    accentColor: "#60A5FA",
    features: ["4-7-8 breathing", "Box breathing", "Deep calm sessions"],
  },
  {
    id: "4",
    emoji: "💜",
    title: "You're Not\nAlone",
    subtitle:
      "MindMate AI listens without judgment, 24/7. Share how you feel and get personalized support whenever you need it.",
    gradient: ["#0F0E1A", "#171525", "#1E1B38"] as [string, string, string],
    accentColor: "#C4B5FD",
    features: ["AI chat support", "No judgment, ever", "Available 24/7"],
  },
];

// ─── Floating orb ─────────────────────────────────────────────────────────────
function FloatingOrb({
  delay,
  x,
  y,
  size,
}: {
  delay: number;
  x: number;
  y: number;
  size: number;
}) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-14, { duration: 2200 + delay * 150, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2200 + delay * 150, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    position: "absolute",
    left: x,
    top: y,
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: "rgba(255,255,255,0.12)",
  }));

  return <Animated.View style={style} />;
}

// ─── Animated emoji ───────────────────────────────────────────────────────────
function AnimatedEmoji({
  emoji,
  accentColor,
}: {
  emoji: string;
  accentColor: string;
}) {
  const scale = useSharedValue(0);
  const rotate = useSharedValue(-8);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 8, stiffness: 100 });
    rotate.value = withSpring(0, { damping: 10 });
  }, [emoji]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    <Animated.View style={[styles.emojiWrapper, style]}>
      <View style={[styles.emojiOuter, { borderColor: accentColor + "45" }]}>
        <LinearGradient
          colors={[accentColor + "35", accentColor + "12"]}
          style={styles.emojiInner}
        >
          <Text style={styles.emojiText}>{emoji}</Text>
        </LinearGradient>
      </View>
    </Animated.View>
  );
}

// ─── Feature pill ─────────────────────────────────────────────────────────────
function FeaturePill({
  text,
  index,
  accentColor,
}: {
  text: string;
  index: number;
  accentColor: string;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    opacity.value = withDelay(300 + index * 90, withTiming(1, { duration: 350 }));
    translateY.value = withDelay(
      300 + index * 90,
      withSpring(0, { damping: 14, stiffness: 120 })
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={style}>
      <View
        style={[
          styles.featurePill,
          { borderColor: accentColor + "BB", backgroundColor: accentColor + "38" },
        ]}
      >
        <View style={[styles.featureDot, { backgroundColor: accentColor }]} />
        <Text style={[styles.featureText, { color: "#fff" }]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Single slide ─────────────────────────────────────────────────────────────
function Slide({ slide }: { slide: (typeof SLIDES)[0] }) {
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);

  useEffect(() => {
    titleOpacity.value = withDelay(80, withTiming(1, { duration: 400 }));
    titleY.value = withDelay(80, withSpring(0, { damping: 14 }));
  }, [slide.id]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  return (
    <View style={styles.slide}>
      <FloatingOrb delay={0} x={16} y={90} size={110} />
      <FloatingOrb delay={320} x={SCREEN_WIDTH - 90} y={170} size={75} />
      <FloatingOrb delay={640} x={50} y={SCREEN_HEIGHT * 0.42} size={55} />
      <FloatingOrb delay={960} x={SCREEN_WIDTH - 110} y={SCREEN_HEIGHT * 0.52} size={90} />

      <AnimatedEmoji emoji={slide.emoji} accentColor={slide.accentColor} />

      <Animated.View style={[styles.textBlock, titleStyle]}>
        <Text style={styles.slideTitle}>{slide.title}</Text>
        <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
      </Animated.View>

      <View style={styles.featurePills}>
        {slide.features.map((f, i) => (
          <FeaturePill key={f} text={f} index={i} accentColor={slide.accentColor} />
        ))}
      </View>
    </View>
  );
}

// ─── Dot indicator ────────────────────────────────────────────────────────────
function DotIndicator({
  index,
  activeIdx,
  scrollX,
}: {
  index: number;
  activeIdx: number;
  scrollX: Animated.SharedValue<number>;
}) {
  const inputRange = [
    (index - 1) * SCREEN_WIDTH,
    index * SCREEN_WIDTH,
    (index + 1) * SCREEN_WIDTH,
  ];

  const style = useAnimatedStyle(() => ({
    width: interpolate(scrollX.value, inputRange, [8, 28, 8], Extrapolation.CLAMP),
    opacity: interpolate(scrollX.value, inputRange, [0.45, 1, 0.45], Extrapolation.CLAMP),
    backgroundColor: index === activeIdx ? "#fff" : "rgba(255,255,255,0.4)",
  }));

  return <Animated.View style={[styles.dot, style]} />;
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const [activeIdx, setActiveIdx] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const isLast = activeIdx === SLIDES.length - 1;
  const activeSlide = SLIDES[activeIdx];

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    router.replace("/(tabs)");
  };

  const goNext = () => {
    if (isLast) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      completeOnboarding();
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const next = activeIdx + 1;
      setActiveIdx(next);
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
    }
  };

  const goBack = () => {
    if (activeIdx === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const prev = activeIdx - 1;
    setActiveIdx(prev);
    flatListRef.current?.scrollToIndex({ index: prev, animated: true });
  };

  const skip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    completeOnboarding();
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Background gradient — changes per slide */}
      <LinearGradient
        colors={activeSlide.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPadding + 12 }]}>
        <TouchableOpacity
          onPress={goBack}
          style={[styles.navBtn, { opacity: activeIdx === 0 ? 0 : 1 }]}
          disabled={activeIdx === 0}
        >
          <Feather name="arrow-left" size={20} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>

        {/* Step counter */}
        <View style={styles.stepCounter}>
          <Text style={styles.stepText}>
            {activeIdx + 1} / {SLIDES.length}
          </Text>
        </View>

        <TouchableOpacity onPress={skip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
          <Feather name="chevron-right" size={14} color="rgba(255,255,255,0.75)" />
        </TouchableOpacity>
      </View>

      {/* Slide list */}
      <Animated.FlatList
        ref={flatListRef as any}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Slide slide={item} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      />

      {/* Bottom controls */}
      <View style={[styles.bottomBar, { paddingBottom: bottomPadding + 24 }]}>
        {/* Dot indicators — each is its own component to avoid hooks-in-loop */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <DotIndicator key={i} index={i} activeIdx={activeIdx} scrollX={scrollX} />
          ))}
        </View>

        {/* Next / Get Started */}
        <TouchableOpacity
          onPress={goNext}
          activeOpacity={0.88}
          style={styles.nextBtnWrapper}
        >
          <LinearGradient
            colors={["#6C63FF", "#8B5CF6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextBtn}
          >
            <Text style={styles.nextBtnText}>
              {isLast ? "Get Started" : "Continue"}
            </Text>
            <View style={styles.nextBtnIcon}>
              <Feather
                name={isLast ? "check" : "arrow-right"}
                size={18}
                color="#fff"
              />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Sign-in link on last slide */}
        {isLast && (
          <View style={styles.signinRow}>
            <Text style={styles.signinText}>Already have an account? </Text>
            <TouchableOpacity onPress={completeOnboarding}>
              <Text style={styles.signinLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  stepCounter: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  stepText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "600",
  },
  skipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  skipText: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 13,
    fontWeight: "600",
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingTop: 120,
    paddingBottom: 220,
    overflow: "hidden",
  },
  emojiWrapper: {
    marginBottom: 36,
  },
  emojiOuter: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  emojiInner: {
    width: 126,
    height: 126,
    borderRadius: 63,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiText: {
    fontSize: 68,
  },
  textBlock: {
    alignItems: "center",
    marginBottom: 36,
  },
  slideTitle: {
    fontSize: 38,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    lineHeight: 46,
    letterSpacing: -1,
    marginBottom: 16,
  },
  slideSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.73)",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  featurePills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  featureText: {
    fontSize: 13,
    fontWeight: "600",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 18,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  nextBtnWrapper: {
    width: SCREEN_WIDTH - 48,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 10,
    borderRadius: 16,
  },
  nextBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  nextBtnIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  signinRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  signinText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
  },
  signinLink: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
