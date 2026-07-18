import { colors } from "./colors";
import { radius } from "./radius";
import { shadows } from "./shadows";
import { spacing } from "./spacing";
import { typography } from "./typography";

export const theme = {
  colors: colors.light,
  typography,
  spacing,
  radius,
  shadows,

};

export const lightTheme = {
  dark: false,

  colors: colors.light,

  spacing,

  radius,

  typography,

  shadows,
} as const;

export const darkTheme = {
  dark: true,

  colors: colors.dark,

  spacing,

  radius,

  typography,

  shadows,
} as const;

export type AppTheme = typeof lightTheme;