import React from "react";
import { View, ActivityIndicator, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/hooks/useColors";

interface LoadingStateProps {
  /** Expands to fill the parent flex container. */
  fullScreen?: boolean;
  size?: "small" | "large";
  /** Override spinner color. Defaults to colors.primary. */
  color?: string;
  style?: ViewStyle;
}

export function LoadingState({
  fullScreen = false,
  size = "large",
  color,
  style,
}: LoadingStateProps) {
  const { colors } = useTheme();
  const tint = color ?? colors.primary;

  return (
    <View style={[styles.base, fullScreen && styles.fullScreen, style]}>
      <ActivityIndicator size={size} color={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center", padding: 24 },
  fullScreen: { flex: 1 },
});
