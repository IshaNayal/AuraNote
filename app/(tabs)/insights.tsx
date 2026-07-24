import React, { useState, useCallback } from "react";
import { StyleSheet, Text, View, ScrollView, Pressable, Alert, TextInput } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useTheme, ThemeColors } from "../../context/ThemeContext";

const defaultWeeklyPlan = [
  { day: "Monday", task: "AI papers and project", icon: "📄" },
  { day: "Tuesday", task: "System Design", icon: "🏗️" },
  { day: "Wednesday", task: "Gen AI", icon: "🧠" },
  { day: "Thursday", task: "Libraries", icon: "📚" },
  { day: "Friday", task: "Computer Vision", icon: "👁️" },
  { day: "Saturday", task: "Deep Learning", icon: "🔮" },
  { day: "Sunday", task: "AI books + React Native", icon: "📱" },
];

const getHeatColor = (intensity: number, theme: ThemeColors) => {
  if (intensity > 0) return "rgba(178, 141, 255, 1.0)";
  return theme.iconBg;
};

const getPastDays = (numDays: number) => {
  const days = [];
  const today = new Date();
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
};

export default function DailyProgressScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [history, setHistory] = useState<Record<string, number>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [weeklyPlan, setWeeklyPlan] = useState(defaultWeeklyPlan);
  const [isEditing, setIsEditing] = useState(false);
  
  useFocusEffect(
    useCallback(() => {
      loadHistory();
      loadWeeklyPlan();
    }, [])
  );

  const loadWeeklyPlan = async () => {
    try {
      const data = await AsyncStorage.getItem("WEEKLY_PLAN");
      if (data) {
        setWeeklyPlan(JSON.parse(data));
      }
    } catch (e) {
      console.error("Failed to load weekly plan", e);
    }
  };

  const loadHistory = async () => {
    try {
      const data = await AsyncStorage.getItem("DAILY_PROGRESS_HISTORY");
      if (data) {
        setHistory(JSON.parse(data));
      }
    } catch (e) {
      console.error("Failed to load progress history", e);
    }
  };

  const handleTapDay = async (dayName: string) => {
    const today = new Date();
    const todayName = today.toLocaleDateString("en-US", { weekday: "long" });
    
    if (dayName !== todayName) {
       Alert.alert("Not Today! 🙅‍♀️", `You can only mark today's subject (${todayName}) as done!`);
       return;
    }
    
    const dateStr = today.toISOString().split("T")[0];
    const currentCount = history[dateStr] || 0;
    
    if (currentCount > 0) {
      Alert.alert(
        "Remove Progress?",
        "Do you want to unmark today's task?",
        [
          {
            text: "Remove",
            onPress: () => updateProgress(dateStr, 0),
            style: "destructive"
          },
          { text: "Cancel", style: "cancel" }
        ]
      );
      return;
    }
    
    updateProgress(dateStr, 1);
  };

  const updateProgress = async (dateStr: string, newCount: number) => {
    const newHistory = {
      ...history,
      [dateStr]: Math.max(0, newCount),
    };
    
    setHistory(newHistory);
    try {
      await AsyncStorage.setItem("DAILY_PROGRESS_HISTORY", JSON.stringify(newHistory));
      if (newCount > (history[dateStr] || 0)) {
        Alert.alert("Great job! ✨", "Your daily progress has been recorded on the heatmap!");
      }
    } catch (e) {
      console.error("Failed to save progress", e);
    }
  };

  const handleUpdateTask = (index: number, newTask: string) => {
    const newPlan = [...weeklyPlan];
    newPlan[index].task = newTask;
    setWeeklyPlan(newPlan);
  };

  const handleUpdateIcon = (index: number, newIcon: string) => {
    const newPlan = [...weeklyPlan];
    newPlan[index].icon = newIcon;
    setWeeklyPlan(newPlan);
  };

  const handleSavePlan = async () => {
    try {
      await AsyncStorage.setItem("WEEKLY_PLAN", JSON.stringify(weeklyPlan));
      setIsEditing(false);
      Alert.alert("Saved! ✨", "Your weekly plan has been successfully updated.");
    } catch (e) {
      Alert.alert("Error", "Failed to save weekly plan.");
    }
  };

  // 15 weeks * 7 days = 105 days
  const past105Days = getPastDays(105);
  const weeksData = [];
  for (let i = 0; i < past105Days.length; i += 7) {
    weeksData.push(past105Days.slice(i, i + 7));
  }

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Animated.Text entering={FadeInDown.delay(100).springify()} style={styles.title}>
          Daily Progress 🌱
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.subtitle}>
          Track your productivity and achievements.
        </Animated.Text>
      </View>

      {/* Heatmap Section */}
      <Animated.View entering={FadeInDown.delay(300).springify().damping(14)}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Activity Heatmap</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.heatmapContainer}>
            {weeksData.map((week, weekIndex) => (
              <View key={`week-${weekIndex}`} style={styles.heatWeek}>
                {week.map((dateStr) => {
                  const intensity = history[dateStr] || 0; 
                  return (
                    <Pressable 
                      key={dateStr} 
                      onPress={() => setSelectedDate(dateStr)}
                      style={[
                        styles.heatSquare, 
                        { backgroundColor: getHeatColor(intensity, theme) },
                        selectedDate === dateStr && styles.heatSquareSelected
                      ]} 
                    />
                  );
                })}
              </View>
            ))}
          </ScrollView>
          <View style={styles.heatmapFooter}>
            <Text style={styles.heatmapInfoText}>
              {selectedDate ? 
                `${new Date(selectedDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}: ${history[selectedDate] || 0} tasks` 
                : "Tap a block for details"}
            </Text>
            <Text style={styles.heatmapLabel}>Less  →  More</Text>
          </View>
        </View>
      </Animated.View>

      {/* Scrollable Weekly Plan Section */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={styles.sectionHeaderRow}>
          <Animated.Text entering={FadeInDown.delay(400).springify()} style={styles.sectionTitle}>
            My Weekly Plan
          </Animated.Text>
        <Pressable onPress={() => setIsEditing(!isEditing)} style={styles.editBadge}>
          <Text style={styles.editBadgeText}>{isEditing ? "Cancel" : "Edit"}</Text>
        </Pressable>
      </View>
      {!isEditing && <Text style={styles.sectionSubtitle}>Tap today's card to log your progress!</Text>}

      {weeklyPlan.map((item, index) => {
        const isToday = item.day === new Date().toLocaleDateString("en-US", { weekday: "long" });
        const isDoneToday = isToday && (history[todayStr] || 0) > 0;
        
        return (
          <Animated.View 
            key={item.day} 
            entering={FadeInRight.delay(400 + index * 100).springify().damping(14)}
          >
            {isEditing ? (
              <View style={styles.planEditorCard}>
                <Text style={styles.planDayLabel}>{item.day}</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.iconInput}
                    value={item.icon}
                    onChangeText={(text) => handleUpdateIcon(index, text)}
                    maxLength={4}
                  />
                  <TextInput
                    style={styles.taskInput}
                    value={item.task}
                    onChangeText={(text) => handleUpdateTask(index, text)}
                    placeholder="What to study?"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>
              </View>
            ) : (
              <Pressable 
                onPress={() => handleTapDay(item.day)}
                style={({ pressed }) => [
                  styles.planCard,
                  isToday && styles.planCardToday,
                  isDoneToday && styles.planCardDone,
                  pressed && { opacity: 0.7 }
                ]}
              >
                <View style={[styles.planIconContainer, isDoneToday && styles.planIconContainerDone]}>
                  <Text style={styles.planIcon}>{item.icon}</Text>
                </View>
                <View style={styles.planContent}>
                  <Text style={[styles.planDay, isDoneToday && styles.textDone]}>
                    {item.day} {isToday && !isDoneToday && "• Today"}
                  </Text>
                  <Text style={[styles.planTask, isDoneToday && styles.textDone]}>{item.task}</Text>
                </View>
                {isDoneToday && (
                  <Text style={styles.checkIcon}>✅</Text>
                )}
              </Pressable>
            )}
          </Animated.View>
        );
      })}

      {isEditing && (
        <Animated.View entering={FadeInDown.delay(100).springify().damping(14)}>
          <Pressable 
            style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.7 }]}
            onPress={handleSavePlan}
          >
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </Pressable>
        </Animated.View>
      )}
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
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 2,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    color: theme.textPrimary,
    fontWeight: "700",
    marginBottom: 16,
  },
  /* Heatmap Styles */
  heatmapContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  heatWeek: {
    flexDirection: "column",
    marginRight: 4,
  },
  heatSquare: {
    width: 14,
    height: 14,
    borderRadius: 4,
    marginBottom: 4,
  },
  heatSquareSelected: {
    borderWidth: 1.5,
    borderColor: theme.primary,
  },
  heatmapFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  heatmapInfoText: {
    fontSize: 12,
    color: theme.primary,
    fontWeight: "600",
  },
  heatmapLabel: {
    fontSize: 12,
    color: theme.textSecondary,
    fontStyle: "italic",
  },
  /* Weekly Plan Styles */
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.textPrimary,
    letterSpacing: -0.5,
  },
  editBadge: {
    backgroundColor: theme.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  editBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.textSecondary,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: theme.primary,
    fontWeight: "600",
    marginBottom: 16,
  },
  planEditorCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 1,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  planDayLabel: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconInput: {
    backgroundColor: theme.background,
    borderRadius: 12,
    padding: 10,
    fontSize: 20,
    width: 50,
    textAlign: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  taskInput: {
    flex: 1,
    backgroundColor: theme.background,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: theme.textPrimary,
    fontWeight: "500",
    borderWidth: 1,
    borderColor: theme.border,
  },
  saveButton: {
    backgroundColor: theme.primary,
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 12,
    marginBottom: 24,
    elevation: 4,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  saveButtonText: {
    color: theme.surface,
    fontWeight: "bold",
    fontSize: 16,
  },
  planCard: {
    backgroundColor: theme.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 1,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  planCardToday: {
    borderColor: theme.primary,
    borderWidth: 2,
  },
  planCardDone: {
    backgroundColor: theme.iconBg,
    borderColor: theme.primary,
  },
  planIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: theme.iconBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  planIconContainerDone: {
    backgroundColor: theme.surface,
  },
  planIcon: {
    fontSize: 22,
  },
  planContent: {
    flex: 1,
  },
  planDay: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: "600",
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  planTask: {
    fontSize: 16,
    color: theme.textPrimary,
    fontWeight: "700",
  },
  textDone: {
    color: theme.primary,
  },
  checkIcon: {
    fontSize: 18,
    marginLeft: 10,
  }
});