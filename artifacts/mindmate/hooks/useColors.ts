import colors from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { radius } from "@/constants/radius";
import { shadows } from "@/constants/shadows";
import { textPresets, fontSize, fontWeight } from "@/constants/typography";

export function useColors() {
  const palette = (colors as Record<string, typeof colors.light>).dark;

  return {
    ...palette,
    // Keep legacy `radius` scalar (used by old screens as colors.radius)
    radius: colors.radius,
  };
}

/** Returns the full design-system theme (colors + spacing + radius + shadows + typography). */
export function useTheme() {
  const palette = (colors as Record<string, typeof colors.light>).dark;

  return {
    colors: { ...palette, radius: colors.radius },
    spacing,
    radius,
    shadows,
    typography: { textPresets, fontSize, fontWeight },
    isDark: true,
  };
}
