import React from "react";
import { Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { TouchableOpacity } from "react-native";
import { useTheme } from "@/hooks/useColors";

type ChipSize = "sm" | "md";

interface ChipProps {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Accent color for selected state. Defaults to colors.primary. */
  color?: string;
  size?: ChipSize;
  /** Optional left decoration (e.g. an emoji or small icon) */
  prefix?: string;
  style?: ViewStyle;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Chip({
  label,
  selected = false,
  disabled = false,
  onPress,
  color,
  size = "md",
  prefix,
  style,
}: ChipProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const accent = color ?? colors.primary;

  const containerStyle: ViewStyle = selected
    ? { backgroundColor: accent + "22", borderColor: accent, borderWidth: 2 }
    : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1.5 };

  const paddingStyle =
    size === "sm"
      ? { paddingHorizontal: spacing.sm, paddingVertical: 5 }
      : { paddingHorizontal: spacing.md, paddingVertical: spacing.sm };

  const textStyle: TextStyle = {
    ...typography.textPresets.label,
    color: selected ? accent : colors.mutedForeground,
    fontWeight: selected ? "700" : "500",
  };

  return (
    <AnimatedTouchable
      activeOpacity={1}
      disabled={disabled || !onPress}
      onPressIn={() => { if (onPress) scale.value = withTiming(0.93, { duration: 100 }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: 100 }); }}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      style={[
        animStyle,
        styles.base,
        { borderRadius: radius.full },
        containerStyle,
        paddingStyle,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={textStyle}>
        {prefix ? `${prefix} ${label}` : label}
      </Text>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: "flex-start" },
  disabled: { opacity: 0.45 },
});
