import React from "react";
import {
  TextInput,
  StyleSheet,
  TextInputProps,
} from "react-native";

import { theme } from "@/styles";

export default function Input(
  props: TextInputProps
) {
  return (
    <TextInput
      style={styles.input}
      placeholderTextColor={
        theme.colors.textMuted
      }
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    color: theme.colors.textPrimary,
  },
});