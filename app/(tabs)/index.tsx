/**
 * Home / Dashboard Tab
 * 
 * DONE:
 * - Placeholder home screen with recent notes preview
 * - Wired to database for recent notes list
 * 
 * NEXT:
 * - Add "Today's Tasks" widget
 * - Add "Recent Notes" horizontal scroll
 * - Add "Weekly Summary" card
 * - Add quick record button (FAB) -> navigates to /record
 * - Add AI insights section
 * - Pull to refresh
 */

import { router, useFocusEffect } from "expo-router";
import React, { useState, useCallback } from "react";
import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  ZoomIn,
} from "react-native-reanimated";
import { getNotes, Note } from "../../database/queries/notes";

const girlyTheme = {
  colors: {
    background: "#FFF5F8",
    surface: "#FFFFFF",
    primary: "#B28DFF",
    secondary: "#FFB7B2",
    textPrimary: "#1A1A1A",
    textSecondary: "#6B5B6B",
    border: "#FCE7F3",
    iconBg: "#F5F3FF",
    shadow: "#FFD1DC",
  },
};

export default function HomeScreen() {
  const [starredNotes, setStarredNotes] = useState<Note[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadStarredNotes();
    }, [])
  );

  const loadStarredNotes = async () => {
    const allNotes = await getNotes();
    const starred = allNotes.filter(n => n.isStarred);
    setStarredNotes(starred);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Animated.Text
          entering={FadeInDown.delay(100).springify()}
          style={styles.greeting}
        >
          
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(200).springify()}
          style={styles.appName}
        >
          AuraNote
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(300).springify()}
          style={styles.subtitle}
        >
          Capture every idea before it's gone.
        </Animated.Text>
      </View>

      

      <Animated.View entering={FadeInDown.delay(500).springify().damping(14)}>
        <Pressable
          style={styles.recordCard}
          onPress={() => router.push("/record")}
        >
          <Text style={styles.recordIcon}>✨</Text>
          <Text style={styles.recordTitle}>New Recording</Text>
          <Text style={styles.recordSubtitle}>Tap to start capturing</Text>
        </Pressable>
      </Animated.View>

      <Animated.Text
        entering={FadeInDown.delay(600).springify()}
        style={styles.sectionTitle}
      >
        Star Notes
      </Animated.Text>

      {starredNotes.length === 0 ? (
        <Animated.Text
          entering={FadeInDown.delay(700).springify()}
          style={styles.emptyText}
        >
          You haven't starred any notes yet!
        </Animated.Text>
      ) : (
        starredNotes.map((note, index) => (
          <Animated.View
            key={note.id}
            entering={FadeInRight.delay(700 + index * 100).springify().damping(14)}
          >
            <Pressable
              style={({ pressed }) => [
                styles.noteCard,
                pressed && { opacity: 0.7, backgroundColor: girlyTheme.colors.background }
              ]}
              onPress={() => router.push(`/note/${note.id}`)}
            >
              <View style={styles.noteContent}>
                <Text style={styles.noteTitle} numberOfLines={1}>{note.title}</Text>
                <Text style={styles.noteMeta}>
                  {note.date}
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          </Animated.View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: girlyTheme.colors.background,
    paddingHorizontal: 24,
  },

  /* Header */
  header: {
    marginTop: 60,
    marginBottom: 28,
  },
  greeting: {
    fontSize: 18,
    fontWeight: "600",
    color: girlyTheme.colors.primary,
  },
  appName: {
    fontSize: 36,
    fontWeight: "900",
    color: girlyTheme.colors.textPrimary,
    marginTop: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: girlyTheme.colors.textSecondary,
    lineHeight: 22,
    fontWeight: "500",
  },

  /* Search Bar */
  searchBar: {
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 20, 
    padding: 18,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
    marginBottom: 28,
    elevation: 2,
    shadowColor: girlyTheme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  searchText: {
    color: girlyTheme.colors.textSecondary,
    fontSize: 15,
    fontWeight: "500",
  },

  /* Main Record Card */
  recordCard: {
    backgroundColor: girlyTheme.colors.primary, 
    borderRadius: 32, 
    paddingVertical: 36,
    alignItems: "center",
    marginBottom: 36,
    elevation: 8,
    shadowColor: girlyTheme.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
  recordIcon: {
    fontSize: 54,
    marginBottom: 12,
  },
  recordTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: girlyTheme.colors.surface, 
    letterSpacing: -0.5,
  },
  recordSubtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.85)", 
    fontWeight: "600",
  },

  /* Notes List */
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: girlyTheme.colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  noteCard: {
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 24, 
    padding: 20,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
    elevation: 2,
    shadowColor: girlyTheme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  noteContent: {
    flex: 1,
    marginRight: 12,
  },
  noteTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: girlyTheme.colors.textPrimary,
    marginBottom: 4,
  },
  noteMeta: {
    color: girlyTheme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  arrow: {
    fontSize: 28,
    color: girlyTheme.colors.secondary, 
    fontWeight: "300",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: girlyTheme.colors.textSecondary,
    fontStyle: "italic",
  }
});