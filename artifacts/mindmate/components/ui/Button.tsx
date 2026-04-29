import React from "react";
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/hooks/useColors";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "outline" | "link" | "white";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  fullWidth?: boolean;
  haptic?: boolean;
  /** Override the accent color for dynamic-color buttons (e.g. mood-colored Save button) */
  color?: string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  labelStyle,
  fullWidth = false,
  haptic = true,
  color,
}: ButtonProps) {
  const { colors, radius, shadows, typography } = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.95, { duration: 100 });
  };
  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 100 });
  };
  const handlePress = () => {
    onPress();
  };

  const sizeStyles: Record<ButtonSize, { paddingVertical: number; paddingHorizontal: number; minHeight: number }> = {
    sm: { paddingVertical: 9,  paddingHorizontal: 16, minHeight: 36 },
    md: { paddingVertical: 14, paddingHorizontal: 24, minHeight: 50 },
    lg: { paddingVertical: 17, paddingHorizontal: 28, minHeight: 56 },
  };

  // sm stays full-pill for inline action chips; md/lg use the app's standard rounded-rect
  const buttonRadius = size === "sm" ? radius.full : radius.lg;

  const textSizes: Record<ButtonSize, TextStyle> = {
    sm: { ...typography.textPresets.label, fontSize: 13 },
    md: { ...typography.textPresets.title },
    lg: { ...typography.textPresets.h5 },
  };

  const isDisabled = disabled || loading;

  const accent = color ?? colors.primary;

  const variantContainer = (): ViewStyle => {
    switch (variant) {
      case "primary":
        return { ...shadows.primaryGlow, backgroundColor: accent, borderRadius: buttonRadius };
      case "secondary":
        return { backgroundColor: colors.primaryLight, borderRadius: buttonRadius };
      case "ghost":
        return { backgroundColor: "transparent", borderRadius: buttonRadius };
      case "outline":
        return { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.border, borderRadius: buttonRadius };
      case "destructive":
        return { backgroundColor: colors.error, borderRadius: buttonRadius };
      case "white":
        return { backgroundColor: "rgba(255,255,255,0.95)", borderRadius: buttonRadius };
      case "link":
        return { backgroundColor: "transparent", paddingHorizontal: 0, paddingVertical: 0 };
    }
  };

  const variantLabel = (): TextStyle => {
    switch (variant) {
      case "primary":
      case "destructive":
        return { color: "#FFFFFF" };
      case "secondary":
        return { color: accent };
      case "ghost":
      case "outline":
        return { color: accent };
      case "link":
        return { color: accent };
      case "white":
        return { color: accent };
    }
  };

  if (variant === "primary") {
    return (
      <AnimatedTouchable
        activeOpacity={1}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[animStyle, fullWidth && { width: "100%" }, style]}
      >
        <LinearGradient
          colors={[accent, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, sizeStyles[size], { borderRadius: buttonRadius }, isDisabled && styles.disabled]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
              <Text style={[textSizes[size], variantLabel(), labelStyle]}>{label}</Text>
              {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
            </>
          )}
        </LinearGradient>
      </AnimatedTouchable>
    );
  }

  if (variant === "link") {
    return (
      <AnimatedTouchable
        activeOpacity={0.7}
        disabled={isDisabled}
        onPress={handlePress}
        style={[animStyle, isDisabled && styles.disabled, style]}
      >
        <Text style={[textSizes[size], variantLabel(), labelStyle]}>{label}</Text>
      </AnimatedTouchable>
    );
  }

  return (
    <AnimatedTouchable
      activeOpacity={1}
      disabled={isDisabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[
        animStyle,
        styles.base,
        sizeStyles[size],
        variantContainer(),
        isDisabled && styles.disabled,
        fullWidth && { width: "100%" },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === "destructive" ? "#FFF" : accent} />
      ) : (
        <>
          {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
          <Text style={[textSizes[size], variantLabel(), labelStyle]}>{label}</Text>
          {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
        </>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.45,
  },
  iconLeft: { marginRight: 8 },
  iconRight: { marginLeft: 8 },
});
