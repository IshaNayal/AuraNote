/**
 * Notes List Screen
 * 
 * DONE:
 * - Full notes list UI with FlatList, create button, delete with confirmation
 * - Wired to database via getNotes() and deleteNote()
 * - loadNotes() called on screen focus via useFocusEffect
 * 
 * NEXT:
 * - Add search/filter bar at top
 * - Add swipe actions (archive, share, edit)
 * - Add pull-to-refresh
 * - Add empty state illustration
 */

import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  FlatList,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { getNotes, deleteNote, Note } from "../../database/queries/notes";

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

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const loadNotes = async () => {
    const loadedNotes = await getNotes();
    setNotes(loadedNotes);
  };

  const handleCreateNote = () => {
    const newId = Date.now().toString();
    router.push(`/note/${newId}`);
  };

  const handleDeleteNote = (id: string) => {
    Alert.alert(
      "Delete Note",
      "Are you sure you want to delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Yes", 
          style: "destructive", 
          onPress: async () => {
            await deleteNote(id);
            await loadNotes();
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Animated.Text entering={FadeInDown.delay(100).springify()} style={styles.title}>
          My Notes 🌸
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.subtitle}>
          Tap a note to read or edit.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(300).springify().damping(15)}>
        <Pressable
          style={({ pressed }) => [styles.createButton, pressed && { opacity: 0.7 }]}
          onPress={handleCreateNote}
        >
          <Text style={styles.createButtonText}>✨ Create New Note</Text>
        </Pressable>
      </Animated.View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 10 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInRight.delay(100 + index * 50).springify().damping(14)}>
            <Pressable
              style={({ pressed }) => [
                styles.noteCard,
                pressed && { backgroundColor: girlyTheme.colors.background },
              ]}
              onPress={() => router.push(`/note/${item.id}`)}
            >
              <View style={styles.noteContent}>
                <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
                {item.text.replace(/<[^>]*>?/gm, '').trim() !== "" && (
                  <Text style={styles.notePreview} numberOfLines={2}>
                    {item.text.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim()}
                  </Text>
                )}
                <Text style={styles.noteDate}>{item.date}</Text>
              </View>
              
              <Pressable
                style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.6 }]}
                onPress={() => handleDeleteNote(item.id)}
              >
                <Text style={styles.deleteIcon}>❌</Text>
              </Pressable>
            </Pressable>
          </Animated.View>
        )}
        ListEmptyComponent={
          <Animated.Text entering={FadeInDown.delay(400).springify()} style={styles.emptyText}>
            No notes yet. Create your first one above!
          </Animated.Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: girlyTheme.colors.background,
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: girlyTheme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: girlyTheme.colors.textSecondary,
    fontWeight: "500",
  },
  createButton: {
    backgroundColor: girlyTheme.colors.primary,
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: "center",
    marginBottom: 24,
    elevation: 4,
    shadowColor: girlyTheme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  createButtonText: {
    color: girlyTheme.colors.surface,
    fontWeight: "bold",
    fontSize: 16,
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
    fontSize: 18,
    color: girlyTheme.colors.textPrimary,
    fontWeight: "700",
    marginBottom: 4,
  },
  notePreview: {
    fontSize: 14,
    color: girlyTheme.colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  noteDate: {
    fontSize: 12,
    color: girlyTheme.colors.textSecondary,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 10,
    backgroundColor: girlyTheme.colors.iconBg,
    borderRadius: 20,
  },
  deleteIcon: {
    fontSize: 20,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: girlyTheme.colors.textSecondary,
    fontStyle: "italic",
  },
});