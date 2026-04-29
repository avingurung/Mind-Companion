import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useTheme } from "@/hooks/useColors";
import { Button } from "./Button";

type AlertButtonVariant = "primary" | "destructive" | "ghost" | "outline";

export interface ThemedAlertButton {
  label: string;
  onPress: () => void;
  variant?: AlertButtonVariant;
}

interface ThemedAlertProps {
  visible: boolean;
  title: string;
  message?: string;
  buttons: ThemedAlertButton[];
  /** Called when the backdrop is tapped. */
  onDismiss?: () => void;
}

const AnimatedView = Animated.createAnimatedComponent(View);

export function ThemedAlert({
  visible,
  title,
  message,
  buttons,
  onDismiss,
}: ThemedAlertProps) {
  const { colors, spacing, typography } = useTheme();

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onDismiss}>
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(150)}
        style={styles.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />

        <AnimatedView
          entering={SlideInDown.springify().damping(20)}
          exiting={SlideOutDown.duration(150)}
          style={[
            styles.sheet,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
          ]}
        >
          <View style={styles.handle} />

          <Text
            style={[
              typography.textPresets.h4,
              { color: colors.foreground, marginBottom: spacing.xs },
            ]}
          >
            {title}
          </Text>

          {message ? (
            <Text
              style={[
                typography.textPresets.body,
                { color: colors.mutedForeground, marginBottom: spacing.xl },
              ]}
            >
              {message}
            </Text>
          ) : (
            <View style={{ height: spacing.lg }} />
          )}

          <View style={styles.buttons}>
            {buttons.map((btn, i) => (
              <Button
                key={i}
                label={btn.label}
                onPress={btn.onPress}
                variant={btn.variant ?? "ghost"}
                size="md"
                fullWidth
              />
            ))}
          </View>
        </AnimatedView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "center",
    marginBottom: 20,
  },
  buttons: { gap: 8, marginTop: 4 },
});
