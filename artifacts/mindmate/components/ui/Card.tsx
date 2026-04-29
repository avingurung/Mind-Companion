import React from "react";
import {
  View,
  TouchableOpacity,
  ViewStyle,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/hooks/useColors";

type CardVariant = "default" | "elevated" | "ghost" | "gradient" | "tinted" | "danger";

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  /** For `gradient` variant — provide two hex colors */
  gradientColors?: [string, string];
  /** For `tinted` variant — base tint color (e.g. "#6C63FF") */
  tintColor?: string;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  onPress?: () => void;
  padded?: boolean;
  radius?: number;
  haptic?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Card({
  children,
  variant = "default",
  gradientColors,
  tintColor,
  style,
  contentStyle,
  onPress,
  padded = true,
  radius: radiusProp,
  haptic = true,
}: CardProps) {
  const { colors, radius: r, shadows, spacing } = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (onPress) scale.value = withTiming(0.97, { duration: 100 });
  };
  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 100 });
  };
  const handlePress = () => {
    onPress?.();
  };

  const borderRadius = radiusProp ?? r.xl;
  const paddingValue = padded ? spacing.base : 0;

  const baseStyle: ViewStyle = {
    borderRadius,
    overflow: "hidden",
  };

  const variantStyle = (): ViewStyle => {
    switch (variant) {
      case "default":
        return {
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          ...shadows.sm,
        };
      case "elevated":
        return {
          backgroundColor: colors.surface,
          ...shadows.md,
        };
      case "ghost":
        return { backgroundColor: colors.primaryLight };
      case "danger":
        return {
          backgroundColor: colors.error + "0D",
          borderWidth: 1,
          borderColor: colors.error + "22",
        };
      case "gradient":
      case "tinted":
        return {};
    }
  };

  const inner = (
    <View style={[{ padding: paddingValue }, contentStyle]}>{children}</View>
  );

  const withGradient = (gc: [string, string]) => (
    <LinearGradient
      colors={gc}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ padding: paddingValue, borderRadius }}
    >
      {children}
    </LinearGradient>
  );

  const withTint = (tc: string) => (
    <LinearGradient
      colors={[tc + "22", tc + "0D"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ padding: paddingValue }, contentStyle]}
    >
      {children}
    </LinearGradient>
  );

  const content =
    variant === "gradient" && gradientColors
      ? withGradient(gradientColors)
      : variant === "tinted" && tintColor
      ? withTint(tintColor)
      : inner;

  if (onPress) {
    return (
      <Animated.View style={[baseStyle, variantStyle(), style, animStyle]}>
        <AnimatedTouchable
          activeOpacity={1}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          style={StyleSheet.absoluteFill}
        />
        {content}
      </Animated.View>
    );
  }

  return (
    <View style={[baseStyle, variantStyle(), style]}>
      {content}
    </View>
  );
}
