const colors = {
  light: {
    // ── Brand ───────────────────────────────────────────────────────────────
    primary: "#6C63FF",
    primaryLight: "#EDE9FF",
    primaryDark: "#5A52D5",

    secondary: "#A78BFA",
    secondaryLight: "#F3EEFF",
    secondaryDark: "#7C3AED",

    accent: "#8B5CF6",

    // ── Surfaces ─────────────────────────────────────────────────────────────
    background: "#F5F3FF",
    surface: "#FFFFFF",
    surfaceElevated: "#FAFAFF",
    card: "#FFFFFF",

    // ── Text ─────────────────────────────────────────────────────────────────
    text: "#1A1033",
    foreground: "#1A1033",
    textSecondary: "#6B6A8C",
    textTertiary: "#9B92C4",
    mutedForeground: "#9B92C4",
    cardForeground: "#1A1033",
    textOnPrimary: "#FFFFFF",

    // ── Borders & Inputs ──────────────────────────────────────────────────────
    border: "#E5E0FF",
    borderStrong: "#C4BAF5",
    input: "#E5E0FF",
    muted: "#EDE9FF",

    // ── Semantic ─────────────────────────────────────────────────────────────
    success: "#10B981",
    successLight: "#D1FAE5",
    successDark: "#059669",

    warning: "#F59E0B",
    warningLight: "#FEF3C7",
    warningDark: "#D97706",

    error: "#EF4444",
    errorLight: "#FEE2E2",
    destructive: "#EF4444",
    destructiveForeground: "#FFFFFF",

    info: "#3B82F6",
    infoLight: "#DBEAFE",

    // ── Mood palette ─────────────────────────────────────────────────────────
    moodSad: "#6B7DB3",
    moodAnxious: "#F59E0B",
    moodOkay: "#A78BFA",
    moodGood: "#7C3AED",
    moodAmazing: "#6C63FF",

    // ── Legacy tokens (keep for existing screens) ─────────────────────────────
    tint: "#6C63FF",
    primaryForeground: "#FFFFFF",
    secondaryForeground: "#6C63FF",
    accentForeground: "#FFFFFF",
    gradientStart: "#6C63FF",
    gradientEnd: "#A78BFA",
    gradientSoft: "#EDE9FF",
  },

  dark: {
    // ── Brand ───────────────────────────────────────────────────────────────
    primary: "#9B93FF",
    primaryLight: "#2D2B5E",
    primaryDark: "#7A72E0",

    secondary: "#C4B5FD",
    secondaryLight: "#2A2050",
    secondaryDark: "#A78BFA",

    accent: "#A78BFA",

    // ── Surfaces ─────────────────────────────────────────────────────────────
    background: "#171525",
    surface: "#201E33",
    surfaceElevated: "#2A2845",
    card: "#201E33",

    // ── Text ─────────────────────────────────────────────────────────────────
    text: "#F0EEFF",
    foreground: "#F0EEFF",
    textSecondary: "#B8B0E0",
    textTertiary: "#7A7299",
    mutedForeground: "#7A7299",
    cardForeground: "#F0EEFF",
    textOnPrimary: "#FFFFFF",

    // ── Borders & Inputs ──────────────────────────────────────────────────────
    border: "#2A2750",
    borderStrong: "#3D3A70",
    input: "#2A2750",
    muted: "#2A2750",

    // ── Semantic ─────────────────────────────────────────────────────────────
    success: "#34D399",
    successLight: "#064E3B",
    successDark: "#10B981",

    warning: "#FCD34D",
    warningLight: "#451A03",
    warningDark: "#F59E0B",

    error: "#F87171",
    errorLight: "#450A0A",
    destructive: "#F87171",
    destructiveForeground: "#FFFFFF",

    info: "#60A5FA",
    infoLight: "#1E3A5F",

    // ── Mood palette ─────────────────────────────────────────────────────────
    moodSad: "#8FA3D4",
    moodAnxious: "#FCD34D",
    moodOkay: "#C4B5FD",
    moodGood: "#A78BFA",
    moodAmazing: "#9B93FF",

    // ── Legacy tokens ─────────────────────────────────────────────────────────
    tint: "#9B93FF",
    primaryForeground: "#FFFFFF",
    secondaryForeground: "#C4B5FD",
    accentForeground: "#FFFFFF",
    gradientStart: "#9B93FF",
    gradientEnd: "#C4B5FD",
    gradientSoft: "#2D2B5E",
  },

  radius: 16,
};

export default colors;

export type ColorTokens = typeof colors.light;
