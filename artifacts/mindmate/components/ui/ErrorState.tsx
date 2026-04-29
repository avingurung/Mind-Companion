import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/hooks/useColors";
import { Button } from "./Button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  /** Expands to fill the parent flex container. */
  fullScreen?: boolean;
  style?: ViewStyle;
}

export function ErrorState({
  message = "Something went wrong.",
  onRetry,
  fullScreen = false,
  style,
}: ErrorStateProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={[styles.base, fullScreen && styles.fullScreen, style]}>
      <Text style={[typography.textPresets.h5, { color: colors.foreground, marginBottom: spacing.xs }]}>
        Oops
      </Text>
      <Text
        style={[
          typography.textPresets.bodySmall,
          { color: colors.mutedForeground, textAlign: "center", maxWidth: 260, marginBottom: spacing.lg },
        ]}
      >
        {message}
      </Text>
      {onRetry ? (
        <Button label="Try Again" onPress={onRetry} variant="secondary" size="sm" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center", padding: 24 },
  fullScreen: { flex: 1 },
});
