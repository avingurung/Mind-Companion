import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/hooks/useColors";

type PillVariant =
  | "tinted"  // colored bg at low opacity, colored text — most common
  | "ghost"   // transparent bg, colored text
  | "solid";  // filled bg, white text

type PillSize = "xs" | "sm" | "md";

interface PillProps {
  label: string;
  /** Accent color. Defaults to colors.primary. */
  color?: string;
  variant?: PillVariant;
  size?: PillSize;
  /** Small node before the label (e.g. <Feather name="zap" />) */
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Pill({
  label,
  color,
  variant = "tinted",
  size = "sm",
  icon,
  style,
}: PillProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const accent = color ?? colors.primary;

  const bgMap: Record<PillVariant, string> = {
    tinted: accent + "18",
    ghost: "transparent",
    solid: accent,
  };

  const textColorMap: Record<PillVariant, string> = {
    tinted: accent,
    ghost: accent,
    solid: "#FFFFFF",
  };

  const padMap: Record<PillSize, ViewStyle> = {
    xs: { paddingHorizontal: spacing.xs + 2, paddingVertical: 2 },
    sm: { paddingHorizontal: spacing.sm,     paddingVertical: 3 },
    md: { paddingHorizontal: spacing.md,     paddingVertical: spacing.xs },
  };

  const fontMap = {
    xs: typography.textPresets.caption,
    sm: typography.textPresets.label,
    md: typography.textPresets.label,
  };

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: bgMap[variant], borderRadius: radius.full },
        padMap[size],
        style,
      ]}
    >
      {icon && <View style={styles.iconWrap}>{icon}</View>}
      <Text style={[fontMap[size], { color: textColorMap[variant] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start" },
  iconWrap: { marginRight: 4 },
});
