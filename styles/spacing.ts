export const fontFamily = {
  regular: "System",
  medium: "System",
  semibold: "System",
  bold: "System",
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;
export const spacing = {
  none: 0,

  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
  "7xl": 80,
  "8xl": 96,
} as const;

export type Spacing = typeof spacing;
export const typography = {
  displayLarge: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: fontWeight.bold,
  },

  displayMedium: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: fontWeight.bold,
  },

  headingLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: fontWeight.bold,
  },

  headingMedium: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: fontWeight.semibold,
  },

  headingSmall: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: fontWeight.semibold,
  },

  titleLarge: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: fontWeight.semibold,
  },

  titleMedium: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeight.medium,
  },

  titleSmall: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: fontWeight.medium,
  },

  bodyLarge: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeight.regular,
  },

  bodyMedium: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: fontWeight.regular,
  },

  bodySmall: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: fontWeight.regular,
  },

  labelLarge: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeight.medium,
  },

  labelMedium: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: fontWeight.medium,
  },

  caption: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: fontWeight.regular,
  },
} as const;

