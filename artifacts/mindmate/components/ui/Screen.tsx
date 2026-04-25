import React from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ViewStyle,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/useColors";

interface ScreenProps {
  children: React.ReactNode;
  /** Wrap content in a ScrollView */
  scrollable?: boolean;
  /** Add horizontal padding from spacing.lg (20px) */
  padded?: boolean;
  /** Override background color */
  backgroundColor?: string;
  /** Extra style for the outermost container */
  style?: ViewStyle;
  /** Extra style for the scroll/inner content container */
  contentStyle?: ViewStyle;
  /** Respect safe area top inset (default true) */
  safeTop?: boolean;
  /** Respect safe area bottom inset (default true) */
  safeBottom?: boolean;
  /** Adds KeyboardAvoidingView wrapper */
  keyboardAvoiding?: boolean;
  /** ScrollView contentContainerStyle padding bottom */
  bottomPadding?: number;
}

export function Screen({
  children,
  scrollable = false,
  padded = true,
  backgroundColor,
  style,
  contentStyle,
  safeTop = true,
  safeBottom = true,
  keyboardAvoiding = false,
  bottomPadding,
}: ScreenProps) {
  const { colors, spacing, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const bg = backgroundColor ?? colors.background;

  const topPad = safeTop
    ? Platform.OS === "web"
      ? 67
      : insets.top
    : 0;

  const bottomPad = safeBottom
    ? Platform.OS === "web"
      ? 34
      : insets.bottom
    : 0;

  const hPad = padded ? spacing.lg : 0;

  const container = (
    scrollable ? (
      <ScrollView
        style={[styles.flex, { backgroundColor: bg }]}
        contentContainerStyle={[
          { paddingTop: topPad, paddingBottom: (bottomPadding ?? 100) + bottomPad, paddingHorizontal: hPad },
          contentStyle,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    ) : (
      <View
        style={[
          styles.flex,
          {
            backgroundColor: bg,
            paddingTop: topPad,
            paddingBottom: bottomPad,
            paddingHorizontal: hPad,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    )
  );

  const wrapped = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {container}
    </KeyboardAvoidingView>
  ) : (
    container
  );

  return (
    <View style={[styles.flex, { backgroundColor: bg }, style]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
        translucent
      />
      {wrapped}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
