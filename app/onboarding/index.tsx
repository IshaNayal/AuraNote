import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";

import ScreenContainer from "@/components/common/ScreenContainer";
import Button from "@/components/ui/Button";
import { router } from "expo-router";



// --- GIRLY THEME COLORS ---
const girlyTheme = {
  colors: {
    background: "#FFF5F8", // Very soft blush pink for the main background
    surface: "#FFFFFF", // Crisp white for cards and logos
    primary: "#B28DFF", // Beautiful soft purple (Main accent)
    secondary: "#FFB7B2", // Soft pastel pink (Secondary accent)
    textPrimary: "#1A1A1A", // Soft black for main text (Easier on the eyes than pure black)
    textSecondary: "#6B5B6B", // Dark grayish-purple for subtitles
    border: "#FCE7F3", // Very light pink for delicate borders
    iconBg: "#F5F3FF", // Extremely light purple for icon backgrounds
    shadow: "#FFD1DC", // Soft pink shadow color
  },
};

const FEATURES_DATA = [
  {
    id: "voice",
    icon: "🎙️", // Swapped to cuter emojis!
    title: "Voice Recording",
    subtitle: "Capture ideas instantly",
  },
  {
    id: "ai",
    icon: "📝",
    title: "AI Transcription",
    subtitle: "Convert speech into text",
  },
  {
    id: "summary",
    icon: "✨", // Swapped to cuter emojis!
    title: "Smart Summaries",
    subtitle: "Get key insights in seconds",
  },
];

// Extract FeatureRow and wrap it in Animated.View for staggered entrance
interface FeatureRowProps {
  icon: string;
  title: string;
  subtitle: string;
  isLast: boolean;
  index: number;
}

const FeatureRow = ({ icon, title, subtitle, isLast, index }: FeatureRowProps) => (
  <Animated.View 
    entering={FadeInDown.delay(400 + index * 150).springify().damping(14)}
  >
    <View style={styles.featureRow} accessible={true} accessibilityRole="text">
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.featureTextContainer}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureSubtitle}>{subtitle}</Text>
      </View>
    </View>
    {!isLast && <View style={styles.divider} />}
  </Animated.View>
);

export default function OnboardingScreen() {
  const handleGetStarted = () => {
    console.log("BUTTON PRESSED");
    router.push("/(tabs)");
  };

  

  return (
    <ScreenContainer>
      <View style={[styles.container, { backgroundColor: girlyTheme.colors.background }]}>
        
        <View style={styles.headerSection}>
          <Animated.View 
            entering={ZoomIn.duration(600).springify()}
            style={styles.logoContainer} 
            accessibilityRole="image"
          >
            <Text style={styles.logo}>🌸</Text> 
          </Animated.View>

          <Animated.Text 
            entering={FadeInDown.delay(200).springify()}
            style={styles.title} 
            accessibilityRole="header"
          >
            AuraNote
          </Animated.Text>
          
          <Animated.Text 
            entering={FadeInDown.delay(300).springify()}
            style={styles.tagline}
          >
            Your AI Note Companion
          </Animated.Text>
        </View>

        <Animated.View 
          entering={FadeInUp.delay(350).springify()}
          style={styles.card}
        >
          {FEATURES_DATA.map((feature, index) => (
            <FeatureRow
              key={feature.id}
              index={index}
              icon={feature.icon}
              title={feature.title}
              subtitle={feature.subtitle}
              isLast={index === FEATURES_DATA.length - 1}
            />
          ))}
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(800).springify()}
          style={styles.actionSection}
        >
          <Button 
            title="Get Started" 
            onPress={handleGetStarted} 
            accessibilityLabel="Get started with AuraNote by signing up"
          />

          
        </Animated.View>

      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-evenly", 
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  
  headerSection: {
    alignItems: "center",
    marginTop: 20,
  },
  
  actionSection: {
    marginTop: 20,
    gap: 12, 
  },

  /* Logo */
  logoContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: girlyTheme.colors.surface,
    marginBottom: 28,
    elevation: 8, 
    // Using a soft pink shadow for a magical glow effect
    shadowColor: girlyTheme.colors.shadow, 
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  logo: {
    fontSize: 40,
  },

  /* Typography */
  title: {
    textAlign: "center",
    fontSize: 38,
    fontWeight: "900", 
    color: girlyTheme.colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: girlyTheme.colors.primary, // Soft purple tagline
    marginTop: 8,
  },

  /* Feature Card */
  card: {
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 32, // Extra rounded and bubbly
    padding: 24,
    marginVertical: 20,
    elevation: 4,
    shadowColor: girlyTheme.colors.shadow, // Pinkish shadow
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border, // Delicate pink border
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25, // Perfectly round for a softer look
    backgroundColor: girlyTheme.colors.iconBg, // Very light purple background
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  icon: {
    fontSize: 24,
  },
  featureTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: girlyTheme.colors.textPrimary, // Black text
    marginBottom: 2,
  },
  featureSubtitle: {
    fontSize: 14,
    color: girlyTheme.colors.textSecondary,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: girlyTheme.colors.border, // Soft pink divider
    marginVertical: 16,
    marginLeft: 66, 
  },

  /* Links & Pressables */
  loginPressable: {
    paddingVertical: 16, 
  },
  loginText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
    color: girlyTheme.colors.textSecondary,
  },
  loginLink: {
    color: girlyTheme.colors.primary, // Soft purple link
    fontWeight: "900",
  },
});