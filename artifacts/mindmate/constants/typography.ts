import { Platform, TextStyle } from "react-native";

export const fontFamily = {
  regular: Platform.select({ ios: "System", android: "Roboto", default: "System" }),
  medium: Platform.select({ ios: "System", android: "Roboto", default: "System" }),
  bold: Platform.select({ ios: "System", android: "Roboto", default: "System" }),
};

export const fontSize = {
  xs: 11,
  sm: 12,
  base: 13,
  md: 15,
  lg: 17,
  xl: 20,
  "2xl": 24,
  "3xl": 28,
  "4xl": 32,
  "5xl": 40,
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
} as const;

export const lineHeight = {
  xs: 16,
  sm: 18,
  base: 20,
  md: 22,
  lg: 26,
  xl: 30,
  "2xl": 34,
  "3xl": 38,
  "4xl": 42,
} as const;

export const letterSpacing = {
  tight: -0.5,
  snug: -0.3,
  normal: 0,
  wide: 0.5,
  wider: 0.8,
  widest: 1.2,
} as const;

export const textPresets = {
  h1: {
    fontSize: fontSize["4xl"],
    fontWeight: fontWeight.extrabold,
    lineHeight: lineHeight["4xl"],
    letterSpacing: letterSpacing.tight,
  } satisfies TextStyle,

  h2: {
    fontSize: fontSize["3xl"],
    fontWeight: fontWeight.extrabold,
    lineHeight: lineHeight["3xl"],
    letterSpacing: letterSpacing.tight,
  } satisfies TextStyle,

  h3: {
    fontSize: fontSize["2xl"],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight["2xl"],
    letterSpacing: letterSpacing.snug,
  } satisfies TextStyle,

  h4: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.xl,
    letterSpacing: letterSpacing.snug,
  } satisfies TextStyle,

  h5: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.lg,
    letterSpacing: letterSpacing.snug,
  } satisfies TextStyle,

  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.md,
    letterSpacing: letterSpacing.snug,
  } satisfies TextStyle,

  body: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.lg,
    letterSpacing: letterSpacing.normal,
  } satisfies TextStyle,

  bodySmall: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.md,
    letterSpacing: letterSpacing.normal,
  } satisfies TextStyle,

  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.sm,
    letterSpacing: letterSpacing.normal,
  } satisfies TextStyle,

  caption: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.xs,
    letterSpacing: letterSpacing.normal,
  } satisfies TextStyle,

  overline: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.extrabold,
    lineHeight: lineHeight.xs,
    letterSpacing: letterSpacing.widest,
    textTransform: "uppercase" as const,
  } satisfies TextStyle,
} as const;

export type TextPreset = keyof typeof textPresets;
