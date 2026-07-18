import React from "react";
import {
  View,
  StyleSheet,
  ViewProps,
} from "react-native";

import { theme } from "@/styles";

export default function Card({
  children,
  style,
  ...props
}: ViewProps) {
  return (
    <View
      style={[styles.card, style]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.sm,
  },
});