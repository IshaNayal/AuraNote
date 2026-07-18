import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

import { theme } from "@/styles";

interface ButtonProps {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
}

export default function Button({
  title,
  onPress,
  accessibilityLabel,
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={styles.text}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },

  text: {
    color: "#FFFFFF",
    fontSize: theme.typography.body.fontSize,
    fontWeight: "600",
  },
});