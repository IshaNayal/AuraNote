import { Platform, ViewStyle } from "react-native";

const iosShadow = (
  color: string,
  opacity: number,
  radius: number,
  height: number
): ViewStyle => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radius,
  shadowOffset: {
    width: 0,
    height,
  },
});

export const shadows = {
  none: {},

  xs: Platform.select<ViewStyle>({
    ios: iosShadow("#000", 0.08, 2, 1),
    android: {
      elevation: 1,
    },
    default: {},
  }),

  sm: Platform.select<ViewStyle>({
    ios: iosShadow("#000", 0.1, 4, 2),
    android: {
      elevation: 2,
    },
    default: {},
  }),

  md: Platform.select<ViewStyle>({
    ios: iosShadow("#000", 0.12, 8, 4),
    android: {
      elevation: 4,
    },
    default: {},
  }),

  lg: Platform.select<ViewStyle>({
    ios: iosShadow("#000", 0.15, 12, 6),
    android: {
      elevation: 8,
    },
    default: {},
  }),

  xl: Platform.select<ViewStyle>({
    ios: iosShadow("#000", 0.18, 20, 10),
    android: {
      elevation: 12,
    },
    default: {},
  }),
} as const;

export type Shadows = typeof shadows;