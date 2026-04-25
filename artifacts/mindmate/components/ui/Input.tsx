import React, { useState, forwardRef } from "react";
import {
  TextInput,
  TextInputProps,
  View,
  Text,
  ViewStyle,
  StyleSheet,
  Pressable,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/hooks/useColors";

interface InputProps extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  /** `filled` uses a solid background; `outline` uses a bordered box */
  variant?: "filled" | "outline";
}

const AnimatedView = Animated.createAnimatedComponent(View);

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightIcon,
    onRightIconPress,
    containerStyle,
    variant = "filled",
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const { colors, radius, spacing, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderOpacity = useSharedValue(0);

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: focused ? colors.primary : error ? colors.error : colors.border,
    borderWidth: withTiming(focused ? 2 : 1, { duration: 150 }),
  }));

  const handleFocus: TextInputProps["onFocus"] = (e) => {
    setFocused(true);
    borderOpacity.value = 1;
    onFocus?.(e);
  };

  const handleBlur: TextInputProps["onBlur"] = (e) => {
    setFocused(false);
    borderOpacity.value = 0;
    onBlur?.(e);
  };

  const bgColor =
    variant === "filled"
      ? focused
        ? colors.surface
        : colors.muted
      : "transparent";

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={[
            typography.textPresets.label,
            { color: colors.textSecondary, marginBottom: spacing.xs },
          ]}
        >
          {label}
        </Text>
      )}

      <AnimatedView
        style={[
          styles.row,
          animatedBorder,
          {
            borderRadius: radius.input,
            backgroundColor: bgColor,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            minHeight: 50,
          },
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          ref={ref}
          style={[
            styles.input,
            typography.textPresets.body,
            { color: colors.foreground, flex: 1 },
            style,
          ]}
          placeholderTextColor={colors.mutedForeground}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />

        {rightIcon && (
          <Pressable
            onPress={onRightIconPress}
            style={styles.rightIcon}
            hitSlop={8}
          >
            {rightIcon}
          </Pressable>
        )}
      </AnimatedView>

      {(error || hint) && (
        <Text
          style={[
            typography.textPresets.caption,
            {
              color: error ? colors.error : colors.mutedForeground,
              marginTop: spacing.xs,
              marginLeft: 4,
            },
          ]}
        >
          {error ?? hint}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    padding: 0,
  },
  leftIcon: { marginRight: 8 },
  rightIcon: { marginLeft: 8 },
});
