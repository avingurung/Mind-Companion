import React from "react";
import { TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/hooks/useColors";

type IconButtonVariant =
  | "solid"   // card bg + border — use on flat/background surfaces
  | "ghost"   // transparent — use when the surface already has context
  | "white";  // rgba-white bg + border — use on dark gradient headers

type IconButtonSize =
  | "sm"  // 34px — modal close/dismiss
  | "md"  // 40px — back button on gradient headers
  | "lg"; // 46px — primary action (bell, prominent close)

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  style?: ViewStyle;
  hitSlop?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const DIMS: Record<IconButtonSize, number> = { sm: 34, md: 40, lg: 46 };

export function IconButton({
  icon,
  onPress,
  variant = "solid",
  size = "md",
  style,
  hitSlop = 8,
  disabled = false,
  accessibilityLabel,
}: IconButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const dim = DIMS[size];

  const variantStyle = (): ViewStyle => {
    switch (variant) {
      case "solid":
        return { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border };
      case "ghost":
        return { backgroundColor: "transparent" };
      case "white":
        return {
          backgroundColor: "rgba(255,255,255,0.18)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.2)",
        };
    }
  };

  return (
    <AnimatedTouchable
      activeOpacity={1}
      disabled={disabled}
      onPressIn={() => { scale.value = withTiming(0.88, { duration: 100 }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: 100 }); }}
      onPress={onPress}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[
        animStyle,
        styles.base,
        { width: dim, height: dim, borderRadius: dim / 2 },
        variantStyle(),
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.4 },
});
