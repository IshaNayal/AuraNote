import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  ViewProps,
} from "react-native";

import { theme } from "@/styles";

interface ScreenContainerProps extends ViewProps {
  children: React.ReactNode;
}

export default function ScreenContainer({
  children,
  style,
  ...props
}: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, style]} {...props}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  container: {
    flex: 1,
    padding: theme.spacing.md,
  },
});