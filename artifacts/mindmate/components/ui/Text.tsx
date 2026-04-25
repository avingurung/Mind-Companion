import React from "react";
import { Text as RNText, TextProps, TextStyle } from "react-native";

import { useTheme } from "@/hooks/useColors";
import { TextPreset } from "@/constants/typography";

type TextColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "onPrimary"
  | "success"
  | "error"
  | "warning"
  | "inherit";

interface ThemedTextProps extends TextProps {
  /** One of the semantic text-style presets from constants/typography.ts */
  variant?: TextPreset;
  /** Semantic color name. Defaults to "primary" (foreground). */
  color?: TextColor;
  style?: TextStyle | TextStyle[];
}

export function ThemedText({
  variant = "body",
  color = "primary",
  style,
  children,
  ...rest
}: ThemedTextProps) {
  const { colors, typography } = useTheme();

  const colorMap: Record<TextColor, string | undefined> = {
    primary: colors.foreground,
    secondary: colors.textSecondary,
    tertiary: colors.mutedForeground,
    onPrimary: colors.textOnPrimary,
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    inherit: undefined,
  };

  const resolvedColor = colorMap[color];

  return (
    <RNText
      style={[
        typography.textPresets[variant],
        resolvedColor ? { color: resolvedColor } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
