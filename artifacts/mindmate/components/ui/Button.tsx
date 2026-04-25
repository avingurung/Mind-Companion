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
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useColors";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "outline";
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
}: ButtonProps) {
  const { colors, radius, shadows, typography } = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 14 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14 });
  };
  const handlePress = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const sizeStyles: Record<ButtonSize, { paddingVertical: number; paddingHorizontal: number; minHeight: number }> = {
    sm: { paddingVertical: 9,  paddingHorizontal: 16, minHeight: 36 },
    md: { paddingVertical: 13, paddingHorizontal: 22, minHeight: 48 },
    lg: { paddingVertical: 17, paddingHorizontal: 28, minHeight: 56 },
  };

  const textSizes: Record<ButtonSize, TextStyle> = {
    sm: { ...typography.textPresets.label, fontSize: 13 },
    md: { ...typography.textPresets.title },
    lg: { ...typography.textPresets.h5 },
  };

  const isDisabled = disabled || loading;

  const variantContainer = (): ViewStyle => {
    switch (variant) {
      case "primary":
        return {
          ...shadows.primaryGlow,
          backgroundColor: colors.primary,
          borderRadius: radius.full,
        };
      case "secondary":
        return {
          backgroundColor: colors.primaryLight,
          borderRadius: radius.full,
        };
      case "ghost":
        return {
          backgroundColor: "transparent",
          borderRadius: radius.full,
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: radius.full,
        };
      case "destructive":
        return {
          backgroundColor: colors.error,
          borderRadius: radius.full,
        };
    }
  };

  const variantLabel = (): TextStyle => {
    switch (variant) {
      case "primary":
      case "destructive":
        return { color: "#FFFFFF" };
      case "secondary":
        return { color: colors.primary };
      case "ghost":
      case "outline":
        return { color: colors.primary };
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
          colors={[colors.primary, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.base,
            sizeStyles[size],
            { borderRadius: radius.full },
            isDisabled && styles.disabled,
          ]}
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
        <ActivityIndicator size="small" color={variant === "destructive" ? "#FFF" : colors.primary} />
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
