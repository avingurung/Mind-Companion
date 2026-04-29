import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useColors";
import { Button } from "./Button";

interface EmptyStateAction {
  label: string;
  onPress: () => void;
}

interface EmptyStateProps {
  emoji: string;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  /**
   * "card" — wraps in a rounded container with a gradient tint (for use inside a screen).
   * "default" — bare layout, no surrounding card (for use inside an existing card).
   */
  variant?: "card" | "default";
  style?: ViewStyle;
}

export function EmptyState({
  emoji,
  title,
  description,
  action,
  variant = "card",
  style,
}: EmptyStateProps) {
  const { colors, spacing, typography } = useTheme();

  const inner = (
    <View style={styles.inner}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[typography.textPresets.h3, { color: colors.foreground, textAlign: "center" }]}>
        {title}
      </Text>
      {description ? (
        <Text
          style={[
            typography.textPresets.bodySmall,
            { color: colors.mutedForeground, textAlign: "center", maxWidth: 260, marginTop: spacing.xs },
          ]}
        >
          {description}
        </Text>
      ) : null}
      {action ? (
        <Button
          label={action.label}
          onPress={action.onPress}
          variant="primary"
          size="md"
          style={{ marginTop: spacing.lg }}
        />
      ) : null}
    </View>
  );

  if (variant === "card") {
    return (
      <View style={[styles.cardWrapper, { borderColor: colors.border }, style]}>
        <LinearGradient
          colors={[colors.primary + "18", colors.primary + "08"]}
          style={styles.cardGradient}
        >
          {inner}
        </LinearGradient>
      </View>
    );
  }

  return <View style={style}>{inner}</View>;
}

const styles = StyleSheet.create({
  cardWrapper: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardGradient: {
    padding: 36,
  },
  inner: {
    alignItems: "center",
    gap: 8,
  },
  emoji: {
    fontSize: 52,
    marginBottom: 4,
  },
});
