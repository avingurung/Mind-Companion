import { Platform, ViewStyle } from "react-native";

const ios = (color: string, offset: { width: number; height: number }, opacity: number, blur: number): ViewStyle =>
  Platform.OS === "ios"
    ? { shadowColor: color, shadowOffset: offset, shadowOpacity: opacity, shadowRadius: blur }
    : {};

const elevation = (level: number): ViewStyle =>
  Platform.OS === "android" ? { elevation: level } : {};

const shadow = (color: string, offset: { width: number; height: number }, opacity: number, blur: number, level: number): ViewStyle => ({
  ...ios(color, offset, opacity, blur),
  ...elevation(level),
});

export const shadows = {
  none: {} as ViewStyle,

  /** Subtle lift — used for cards on a light background */
  sm: shadow("#6C63FF", { width: 0, height: 2 }, 0.07, 8, 2),

  /** Standard card shadow */
  md: shadow("#6C63FF", { width: 0, height: 4 }, 0.10, 14, 4),

  /** Elevated card or modal sheet */
  lg: shadow("#6C63FF", { width: 0, height: 8 }, 0.14, 22, 8),

  /** Prominent — hero section, gradient cards */
  xl: shadow("#6C63FF", { width: 0, height: 12 }, 0.18, 30, 12),

  /** Glow effect on primary-colored buttons */
  primaryGlow: shadow("#6C63FF", { width: 0, height: 8 }, 0.45, 16, 10),

  /** Soft glow for accent elements */
  accentGlow: shadow("#A78BFA", { width: 0, height: 6 }, 0.35, 12, 8),
} as const;

export type ShadowKey = keyof typeof shadows;
