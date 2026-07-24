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
import { useTheme, ThemeColors } from "../../context/ThemeContext";

export default function NotesScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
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
          My Notes 📝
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
                pressed && { backgroundColor: theme.background },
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
  },
  createButton: {
    backgroundColor: theme.primary,
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: "center",
    marginBottom: 24,
    elevation: 4,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  createButtonText: {
    color: theme.surface,
    fontWeight: "bold",
    fontSize: 16,
  },
  noteCard: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 2,
    shadowColor: theme.shadow,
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
    color: theme.textPrimary,
    fontWeight: "700",
    marginBottom: 4,
  },
  notePreview: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  noteDate: {
    fontSize: 12,
    color: theme.textSecondary,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 10,
    backgroundColor: theme.iconBg,
    borderRadius: 20,
  },
  deleteIcon: {
    fontSize: 20,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: theme.textSecondary,
    fontStyle: "italic",
  },
});