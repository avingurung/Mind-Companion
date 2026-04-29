import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/hooks/useColors";

type SectionHeaderVariant =
  | "title"    // Large bold label between content blocks (e.g. "Quick Actions", "Recommended for You")
  | "overline"; // Small uppercase label above a settings group or inside a card

interface SectionHeaderProps {
  label: string;
  /** Optional right-side slot — "See all" link, count badge, etc. */
  rightSlot?: React.ReactNode;
  variant?: SectionHeaderVariant;
  style?: ViewStyle;
}

export function SectionHeader({
  label,
  rightSlot,
  variant = "title",
  style,
}: SectionHeaderProps) {
  const { colors, typography } = useTheme();

  if (variant === "overline") {
    return (
      <View style={[styles.row, style]}>
        <Text style={[typography.textPresets.overline, { color: colors.mutedForeground, flex: 1 }]}>
          {label}
        </Text>
        {rightSlot}
      </View>
    );
  }

  return (
    <View style={[styles.row, style]}>
      <Text style={[typography.textPresets.h5, { color: colors.foreground, flex: 1 }]}>
        {label}
      </Text>
      {rightSlot}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
