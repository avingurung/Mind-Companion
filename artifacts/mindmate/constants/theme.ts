import colors, { ColorTokens } from "./colors";
import { textPresets, fontSize, fontWeight, lineHeight, letterSpacing, TextPreset } from "./typography";
import { spacing, SpacingKey } from "./spacing";
import { radius, RadiusKey } from "./radius";
import { shadows, ShadowKey } from "./shadows";

export const theme = {
  colors,
  typography: { textPresets, fontSize, fontWeight, lineHeight, letterSpacing },
  spacing,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;

export { ColorTokens, TextPreset, SpacingKey, RadiusKey, ShadowKey };

export { colors, textPresets, fontSize, fontWeight, lineHeight, letterSpacing, spacing, radius, shadows };
