/**
 * AuraNote Design System
 * ----------------------
 * Centralized color palette used throughout the application.
 */

export const colors = {
  light: {
    // Brand
    primary: "#6366F1",
    primaryLight: "#818CF8",
    secondary: "#14B8A6",
    accent: "#F59E0B",

    // Backgrounds
    background: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceVariant: "#F1F5F9",

    // Text
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#94A3B8",
    textInverse: "#FFFFFF",

    // Border
    border: "#E2E8F0",
    divider: "#CBD5E1",

    // Status
    success: "#22C55E",
    warning: "#F59E0B",
    error: "#EF4444",
    info: "#3B82F6",

    // Misc
    overlay: "rgba(15,23,42,0.45)",
    shadow: "#000000",
  },

  dark: {
    // Brand
    primary: "#818CF8",
    primaryLight: "#A5B4FC",
    secondary: "#2DD4BF",
    accent: "#FBBF24",

    // Backgrounds
    background: "#020617",
    surface: "#0F172A",
    surfaceVariant: "#1E293B",

    // Text
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    textInverse: "#020617",

    // Border
    border: "#334155",
    divider: "#475569",

    // Status
    success: "#22C55E",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",

    // Misc
    overlay: "rgba(0,0,0,0.6)",
    shadow: "#000000",
  },
};

export type ThemeColors = typeof colors.light;