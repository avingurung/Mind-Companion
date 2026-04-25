export const radius = {
  /** 4px — tags, tiny badges */
  xs: 4,
  /** 8px — small chips */
  sm: 8,
  /** 12px — icon containers, compact cards */
  md: 12,
  /** 14px — input fields */
  input: 14,
  /** 16px — default card radius */
  base: 16,
  /** 20px — large cards */
  lg: 20,
  /** 22px — section cards */
  xl: 22,
  /** 24px — pro/hero cards */
  "2xl": 24,
  /** 28px — mood card, large surfaces */
  "3xl": 28,
  /** 9999px — pill buttons, tags, badges */
  full: 9999,
} as const;

export type Radius = typeof radius;
export type RadiusKey = keyof Radius;
