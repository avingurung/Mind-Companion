import React from "react";
import { View, Text, StyleSheet, ViewStyle, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTheme } from "@/hooks/useColors";
import { IconButton } from "./IconButton";

type HeaderVariant =
  | "flat"      // flat colors.background — for modal/flow screens
  | "gradient"; // #1A1838→#201E42 — for tab screens and settings pages

interface HeaderProps {
  title: string;
  /** Shows an arrow-left icon button on the left. */
  showBack?: boolean;
  /** Custom handler — defaults to router.back(). */
  onBack?: () => void;
  /** Small uppercase text rendered above the title (gradient only). */
  eyebrow?: string;
  /** Content rendered on the right side. */
  rightSlot?: React.ReactNode;
  variant?: HeaderVariant;
  style?: ViewStyle;
}

export function Header({
  title,
  showBack = false,
  onBack,
  eyebrow,
  rightSlot,
  variant = "flat",
  style,
}: HeaderProps) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleBack = onBack ?? (() => router.back());

  if (variant === "gradient") {
    const hasEyebrow = Boolean(eyebrow);

    return (
      <LinearGradient
        colors={["#1A1838", "#201E42"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradientOuter, { paddingTop: topPad + 8 }, style]}
      >
        {/* Decorative circles — intentional visual signature of gradient headers */}
        <View style={styles.decor1} />
        <View style={styles.decor2} />

        {hasEyebrow ? (
          // Left-aligned layout: back (optional) + eyebrow/title block + right slot
          <View style={styles.row}>
            {showBack && (
              <IconButton
                icon={<Feather name="arrow-left" size={20} color="#fff" />}
                onPress={handleBack}
                variant="white"
                size="md"
                accessibilityLabel="Go back"
                style={{ marginRight: spacing.md }}
              />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.gradientEyebrow}>{eyebrow}</Text>
              <Text style={styles.gradientTitleLarge}>{title}</Text>
            </View>
            {rightSlot && <View style={styles.rightSlot}>{rightSlot}</View>}
          </View>
        ) : (
          // Centered layout: back (or spacer) + title + right slot (or spacer)
          <View style={styles.row}>
            {showBack ? (
              <IconButton
                icon={<Feather name="arrow-left" size={20} color="#fff" />}
                onPress={handleBack}
                variant="white"
                size="md"
                accessibilityLabel="Go back"
              />
            ) : (
              <View style={{ width: 40 }} />
            )}
            <Text style={[styles.gradientTitleCenter, { flex: 1 }]}>{title}</Text>
            {rightSlot ? (
              <View style={styles.rightSlot}>{rightSlot}</View>
            ) : (
              <View style={{ width: 40 }} />
            )}
          </View>
        )}
      </LinearGradient>
    );
  }

  // flat variant — used for modal-style screens (check-in, edit-profile, etc.)
  return (
    <View
      style={[
        styles.flatOuter,
        {
          paddingTop: topPad + 8,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      {showBack ? (
        <IconButton
          icon={<Feather name="arrow-left" size={18} color={colors.foreground} />}
          onPress={handleBack}
          variant="solid"
          size="sm"
          accessibilityLabel="Go back"
        />
      ) : (
        <View style={{ width: 34 }} />
      )}

      <Text style={[styles.flatTitle, { color: colors.foreground }]}>{title}</Text>

      {rightSlot ? (
        <View style={styles.rightSlot}>{rightSlot}</View>
      ) : (
        <View style={{ width: 34 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flatOuter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 0.5,
  },
  flatTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
    textAlign: "center",
  },
  gradientOuter: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    overflow: "hidden",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(108,99,255,0.15)",
  },
  decor1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(108,99,255,0.06)",
    top: -60,
    right: -40,
  },
  decor2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(108,99,255,0.04)",
    bottom: -30,
    left: 60,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gradientEyebrow: {
    fontSize: 11,
    color: "rgba(255,255,255,0.35)",
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  gradientTitleLarge: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  gradientTitleCenter: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  rightSlot: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
});
