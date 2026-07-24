import React from "react";
import { StyleSheet, Text, View, Switch, ScrollView } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme, ThemeColors } from "../../context/ThemeContext";
import CVBuilder from "../../components/CVBuilder";

export default function ProfileScreen() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Animated.Text entering={FadeInDown.delay(100).springify()} style={styles.title}>
          Profile 👤
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.subtitle}>
          Your personal space and settings.
        </Animated.Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.card}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Dark Mode</Text>
            <Switch 
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={theme.surface}
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <Text style={styles.cvSectionTitle}>CV Builder</Text>
          <CVBuilder />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: theme.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: theme.textSecondary,
    fontWeight: "500",
    lineHeight: 22,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 2,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  settingLabel: {
    fontSize: 18,
    color: theme.textPrimary,
    fontWeight: "600",
  },
  cvSectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.textPrimary,
    marginTop: 24,
    marginBottom: -8,
    letterSpacing: -0.5,
  }
});