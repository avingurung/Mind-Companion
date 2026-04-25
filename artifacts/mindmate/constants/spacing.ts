export const spacing = {
  /** 2px — hairline separators */
  "2": 2,
  /** 4px — extra-tight gaps */
  xs: 4,
  /** 6px */
  "6": 6,
  /** 8px — tight gaps, icon padding */
  sm: 8,
  /** 10px */
  "10": 10,
  /** 12px — compact padding */
  md: 12,
  /** 14px */
  "14": 14,
  /** 16px — standard padding (screen edges, card interiors) */
  base: 16,
  /** 18px */
  "18": 18,
  /** 20px — generous padding (screen horizontal inset) */
  lg: 20,
  /** 24px — section gaps */
  xl: 24,
  /** 28px — card-to-card margin */
  "28": 28,
  /** 32px — section-level vertical rhythm */
  "2xl": 32,
  /** 40px */
  "3xl": 40,
  /** 48px */
  "4xl": 48,
  /** 64px */
  "5xl": 64,
} as const;

export type Spacing = typeof spacing;
export type SpacingKey = keyof Spacing;
