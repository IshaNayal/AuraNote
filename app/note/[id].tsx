/**
 * Note Editor Screen
 * 
 * DONE:
 * - Rich text editor with react-native-pell-rich-editor (RichEditor + RichToolbar)
 * - Floating draggable toolbar with vertical/horizontal modes and minimize toggle
 * - Title input, star/unstar, save status indicator
 * - Debounced autosave to SQLite via saveNote() (1s delay)
 * - Load note from DB on mount via getNoteById()
 * - Audio playback widget when audioUri param is present
 * - Transcription integration: receives `transcript` param, auto-fills editor,
 *   displays transcript card, and persists transcript on save
 * - undo/redo, bold, italic, underline, headings, lists, colors, font sizes
 *
 * NEXT:
 * - Summarize pipeline: auto-generate summary from transcript
 * - Task extraction UI (show detected todos, reminders, deadlines)
 * - Share note / export as PDF
 * - Add note tags/folders picker
 * - Fix undo/redo on iOS (need to force WebView focus before sendAction)
 */

import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  useWindowDimensions,
  Animated as RNAnimated,
  PanResponder,
  LogBox
} from "react-native";

LogBox.ignoreLogs([
  'VirtualizedLists should never be nested', // Suppress warning for nested RichToolbar FlatList
]);

import { useLocalSearchParams, useRouter } from "expo-router";
import { getNoteById, saveNote, Note } from "../../database/queries/notes";
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Audio } from 'expo-av';
import { Ionicons } from "@expo/vector-icons";
import { processNoteWithAI } from "../../services/ai/pipeline";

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

export default function NotepadScreen() {
  const { id, audioUri, transcript } = useLocalSearchParams<{
    id: string;
    audioUri?: string;
    transcript?: string;
  }>();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [isStarred, setIsStarred] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isVertical, setIsVertical] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [editorHeight, setEditorHeight] = useState(400);
  const [audioUriState, setAudioUriState] = useState<string | null>(null);
  const [transcriptState, setTranscriptState] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioPosition, setAudioPosition] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiTasks, setAiTasks] = useState<string[]>([]);
  const [aiClassification, setAiClassification] = useState<string | null>(null);
  
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const richText = useRef<any>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const audioIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  
  const pan = useRef(new RNAnimated.ValueXY({ x: 20, y: screenHeight - 350 })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: RNAnimated.event(
        [
          null,
          { dx: pan.x, dy: pan.y }
        ],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gestureState) => {
        const isTap = Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5;
        if (isTap) {
          setIsMinimized(m => !m);
          return;
        }

        pan.flattenOffset();
        
        const currentX = (pan.x as any)._value;
        const currentY = (pan.y as any)._value;
        
        const isTop = currentY < screenHeight * 0.2;
        const isLeft = currentX < screenWidth * 0.25;
        const isRight = currentX > screenWidth * 0.75;

        if (isTop) {
          setIsVertical(false);
          RNAnimated.spring(pan, {
            toValue: { x: currentX, y: 20 },
            friction: 7,
            tension: 40,
            useNativeDriver: false
          }).start();
        } else if (isLeft || isRight) {
          setIsVertical(true);
          const verticalWidth = 70; 
          const verticalHeight = 650;
          const snapX = isLeft ? 16 : screenWidth - verticalWidth - 16;
          let snapY = currentY;
          if (snapY < 100) snapY = 100;
          if (snapY > screenHeight - verticalHeight - 20) snapY = screenHeight - verticalHeight - 20;

          RNAnimated.spring(pan, {
            toValue: { x: snapX, y: snapY },
            friction: 7,
            tension: 40,
            useNativeDriver: false
          }).start();
        } else {
          setIsVertical(false);
          const horizWidth = 340;
          const horizHeight = 130;
          let snapX = currentX;
          if (snapX < 16) snapX = 16;
          if (snapX > screenWidth - horizWidth - 16) snapX = screenWidth - horizWidth - 16;
          
          const snapY = screenHeight - horizHeight - 40;

          RNAnimated.spring(pan, {
            toValue: { x: snapX, y: snapY },
            friction: 7,
            tension: 40,
            useNativeDriver: false
          }).start();
        }
      }
    })
  ).current;

  useEffect(() => {
    if (id) {
      loadNote();
    }
    if (audioUri) {
      setAudioUriState(audioUri);
    }
    if (transcript && typeof transcript === "string" && transcript.trim()) {
      const cleaned = transcript.trim();
      setTranscriptState(cleaned);
      setText((prev) => (prev ? prev : cleaned));
    }
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
      }
    };
  }, [id, audioUri, transcript]);

  const loadNote = async () => {
    if (!id) return;
    const note = await getNoteById(id);
    if (note) {
      setTitle(note.title);
      setText(note.text);
      setIsStarred(note.isStarred || false);
      if (note.transcript) setTranscriptState(note.transcript);
      if (note.summary) setAiSummary(note.summary);
      if (note.tasks) setAiTasks(note.tasks);
      if (note.classification) setAiClassification(note.classification);
    }
  };

  const handleSave = async (currentTitle: string, currentText: string, currentStarred: boolean) => {
    if (!id) return;
    if (currentTitle.trim() === "" && currentText.trim() === "") return;

    setIsSaving(true);
    const noteToSave: any = {
      id: id as string,
      title: currentTitle.trim() === "" ? "Untitled Note" : currentTitle,
      text: currentText,
      transcript: transcriptState || null,
      summary: aiSummary || undefined,
      tasks: aiTasks || undefined,
      classification: aiClassification || undefined,
      date: new Date().toLocaleDateString(),
      lastModified: new Date(), 
      isStarred: currentStarred,
    };

    await saveNote(noteToSave as Note);
    setIsSaving(false);
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    scheduleSave(newTitle, text, isStarred);
  };

  const handleTextChange = (newText: string) => {
    setText(newText);
    scheduleSave(title, newText, isStarred);
  };

  const toggleStar = () => {
    Alert.alert(
      "Star Note",
      isStarred ? "Are you sure you want to unstar this note?" : "Are you sure you want to star this note?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes",
          onPress: () => {
            const newStarred = !isStarred;
            setIsStarred(newStarred);
            scheduleSave(title, text, newStarred);
          }
        }
      ]
    );
  };

  const toggleAudioPlayback = async () => {
    if (!audioUriState) return;

    if (isAudioPlaying && soundRef.current) {
      await soundRef.current.pauseAsync();
      setIsAudioPlaying(false);
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      return;
    }

    try {
      if (!soundRef.current) {
        const { sound } = await Audio.Sound.createAsync(
          { uri: audioUriState },
          { shouldPlay: true },
          (status) => {
            if (status.isLoaded) {
              setAudioPosition(status.positionMillis);
              if (status.durationMillis) setAudioDuration(status.durationMillis);
              if (status.didJustFinish) {
                setIsAudioPlaying(false);
                setAudioPosition(0);
                if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
              }
            }
          }
        );
        soundRef.current = sound;
      } else {
        await soundRef.current.playAsync();
      }
      setIsAudioPlaying(true);

      audioIntervalRef.current = setInterval(async () => {
        const status = await soundRef.current?.getStatusAsync();
        if (status?.isLoaded && status.positionMillis !== undefined) {
          setAudioPosition(status.positionMillis);
          if (status.durationMillis) setAudioDuration(status.durationMillis);
        }
      }, 100);
    } catch (error) {
      console.error("Failed to play audio", error);
      Alert.alert("Error", "Could not play audio. Please try again.");
    }
  };

  const scheduleSave = (t: string, txt: string, starred: boolean) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      handleSave(t, txt, starred);
    }, 1000); 
  };

  const handleAIEnhance = async () => {
    const contentToProcess = transcriptState || text || title;
    if (!contentToProcess) {
      Alert.alert("Empty", "Add some text or record audio before enhancing.");
      return;
    }
    
    setIsProcessingAI(true);
    try {
      const result = await processNoteWithAI(contentToProcess);
      setTitle(result.title);
      setAiSummary(result.summary);
      setAiTasks(result.tasks);
      setAiClassification(result.classification);
      scheduleSave(result.title, text, isStarred); 
    } catch (e: any) {
      if (e.message === "API_KEY_MISSING") {
        Alert.alert("Missing Key", "Please add your Gemini API Key in the Profile tab.");
      } else {
        Alert.alert("AI Error", "Failed to process note.");
      }
    } finally {
      setIsProcessingAI(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backIcon}>‹</Text>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <View style={styles.headerRight}>
              <Pressable onPress={handleAIEnhance} style={styles.aiButton}>
                <Text style={styles.aiButtonText}>{isProcessingAI ? "⏳ Processing..." : "✨ AI Enhance"}</Text>
              </Pressable>
              {isSaving ? (
                <Text style={styles.savingText}>Saving...</Text>
              ) : (
                <Text style={styles.savingText}>Saved</Text>
              )}
              <Pressable onPress={toggleStar} style={styles.starButton}>
                <Text style={styles.starIcon}>{isStarred ? "⭐" : "☆"}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.editorContainer}>
            <TextInput
              style={styles.titleInput}
              placeholder="Note Title"
              placeholderTextColor={girlyTheme.colors.textSecondary}
              value={title}
              onChangeText={handleTitleChange}
              maxLength={60}
            />
            
            {audioUriState && (
              <View style={styles.audioPlayer}>
                <Pressable style={styles.audioPlayButton} onPress={toggleAudioPlayback}>
                  <Text style={styles.audioPlayIcon}>{isAudioPlaying ? "⏸" : "▶️"}</Text>
                </Pressable>
                <View style={styles.audioProgressContainer}>
                  <View style={styles.audioProgressBar}>
                    <View
                      style={[
                        styles.audioProgressFill,
                        {
                          width: audioDuration > 0
                            ? `${(audioPosition / audioDuration) * 100}%`
                            : "0%",
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.audioTimeLabels}>
                    <Text style={styles.audioTimeText}>
                      {Math.floor(audioPosition / 1000)}:{((audioPosition % 1000) / 100).toFixed(0).padStart(2, '0')}
                    </Text>
                    <Text style={styles.audioTimeText}>
                      {Math.floor(audioDuration / 1000)}:{((audioDuration % 1000) / 100).toFixed(0).padStart(2, '0')}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {transcriptState && (
              <View style={styles.transcriptCard}>
                <Text style={styles.transcriptLabel}>🎙 Transcript</Text>
                <Text style={styles.transcriptText}>{transcriptState}</Text>
              </View>
            )}

            {aiClassification && (
              <View style={styles.classificationBadge}>
                <Text style={styles.classificationText}>{aiClassification}</Text>
              </View>
            )}
            
            {aiSummary && (
              <View style={styles.aiCard}>
                <Text style={styles.aiLabel}>✨ AI Summary</Text>
                <Text style={styles.aiText}>{aiSummary}</Text>
              </View>
            )}

            {aiTasks && aiTasks.length > 0 && (
              <View style={styles.aiCard}>
                <Text style={styles.aiLabel}>📋 Extracted Tasks</Text>
                {aiTasks.map((t, i) => (
                  <View key={i} style={styles.taskRow}>
                    <Ionicons name="ellipse-outline" size={16} color={girlyTheme.colors.primary} />
                    <Text style={styles.taskText}>{t}</Text>
                  </View>
                ))}
              </View>
            )}
            
            <RichEditor
              ref={richText}
              style={styles.richEditor}
              placeholder="Start typing..."
              initialContentHTML={text}
              onChange={handleTextChange}
              useContainer={true}
              editorStyle={{
                backgroundColor: girlyTheme.colors.background,
                color: girlyTheme.colors.textPrimary,
                placeholderColor: girlyTheme.colors.textSecondary,
                contentCSSText: `font-family: sans-serif; font-size: 16px; line-height: 26px; padding-bottom: 200px;`,
              }}
            />
          </View>
        </ScrollView>

        {/* Floating Draggable Toolbar */}
        <RNAnimated.View style={[
          styles.floatingToolbarContainer, 
          { transform: pan.getTranslateTransform() },
          { 
            width: isVertical ? 70 : (isMinimized ? 200 : 440),
            height: isMinimized ? 40 : (isVertical ? 650 : 130),
          }
        ]}>
          
          {/* Drag Handle / Minimize Toggle */}
          <View {...panResponder.panHandlers} style={[styles.dragHandle, { paddingVertical: isVertical ? 16 : 10 }]}>
            <View style={[styles.handleBar, { width: isVertical ? 30 : 40, height: isVertical ? 8 : 5 }]} />
          </View>

          {!isMinimized && (
            <>
              {/* Extra Formatting Bar */}
              <View style={[
                styles.extraFormattingBar, 
                { 
                  flexDirection: isVertical ? 'column' : 'row',
                  paddingVertical: isVertical ? 4 : 10,
                  alignItems: 'center',
                  flex: isVertical ? 1 : undefined,
                  borderBottomWidth: isVertical ? 1 : 0
                }
              ]}>
                <ScrollView 
                  horizontal={!isVertical} 
                  showsHorizontalScrollIndicator={false} 
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ alignItems: 'center' }}
                  style={isVertical ? { flex: 1, width: '100%' } : {}}
                >
                  {!isVertical && <Text style={styles.extraFmtLabel}>Colors</Text>}
                  {["#1A1A1A", "#B28DFF", "#FFB7B2", "#FF69B4", "#4CAF50", "#2196F3"].map(c => (
                    <Pressable 
                      key={c} 
                      onPress={() => richText.current?.setForeColor(c)} 
                      style={[styles.colorSwatch, {backgroundColor: c, marginBottom: isVertical ? 10 : 0}]} 
                    />
                  ))}
                  
                  {isVertical && <View style={[styles.verticalDivider, { width: 40, height: 1, marginVertical: 12 }]} />}
                  {!isVertical && <View style={[styles.verticalDivider, { width: 1, height: 20, marginHorizontal: 12 }]} />}
                  
                  {!isVertical && <Text style={styles.extraFmtLabel}>Size</Text>}
                  {[
                    { label: "SM", size: 2 },
                    { label: "MD", size: 4 },
                    { label: "LG", size: 6 },
                    { label: "XL", size: 7 }
                  ].map(s => (
                    <Pressable 
                      key={s.label} 
                      onPress={() => richText.current?.setFontSize(s.size)} 
                      style={({ pressed }) => [
                        styles.sizeBtn, 
                        pressed && { opacity: 0.7 },
                        { marginBottom: isVertical ? 10 : 0 }
                      ]}
                    >
                      <Text style={styles.sizeBtnText}>{s.label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                {isVertical && (
                  <>
                    <View style={[styles.verticalDivider, { width: 40, height: 1, marginVertical: 12 }]} />
                    <RichToolbar
                      editor={richText}
                      horizontal={false}
                      actions={[
                        actions.setBold,
                        actions.setItalic,
                        actions.setUnderline,
                        actions.heading1,
                        actions.insertBulletsList,
                        actions.insertOrderedList,
                        actions.checkboxList,
                        actions.undo,
                        actions.redo,
                      ]}
                      iconTint={girlyTheme.colors.textSecondary}
                      selectedIconTint={girlyTheme.colors.primary}
                      style={[
                        styles.richToolbar,
                        { width: 70, height: 'auto', backgroundColor: 'transparent' }
                      ]}
                    />
                  </>
                )}
              </View>

              {/* Standard Formatting Toolbar for Horizontal Mode */}
              {!isVertical && (
                <RichToolbar
                  editor={richText}
                  actions={[
                    actions.setBold,
                    actions.setItalic,
                    actions.setUnderline,
                    actions.heading1,
                    actions.insertBulletsList,
                    actions.insertOrderedList,
                    actions.checkboxList,
                    actions.undo,
                    actions.redo,
                  ]}
                  iconTint={girlyTheme.colors.textSecondary}
                  selectedIconTint={girlyTheme.colors.primary}
                  style={styles.richToolbar}
                />
              )}
            </>
          )}
        </RNAnimated.View>

      </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: girlyTheme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50, 
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: girlyTheme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: girlyTheme.colors.border,
    zIndex: 10,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 28,
    color: girlyTheme.colors.primary,
    marginRight: 4,
    lineHeight: 32,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
    color: girlyTheme.colors.primary,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  savingText: {
    fontSize: 14,
    color: girlyTheme.colors.textSecondary,
    fontStyle: "italic",
    marginRight: 12,
  },
  starButton: {
    padding: 4,
  },
  starIcon: {
    fontSize: 22,
  },
  editorContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: "800",
    color: girlyTheme.colors.textPrimary,
    marginBottom: 16,
  },
  richEditor: {
    minHeight: 350,
    backgroundColor: girlyTheme.colors.background,
  },
  
  // Floating Toolbar Styles
  floatingToolbarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 24,
    elevation: 8,
    shadowColor: girlyTheme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
    overflow: 'hidden',
    padding: 2,
  },
  dragHandle: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: girlyTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: girlyTheme.colors.border,
  },
  handleBar: {
    borderRadius: 3,
    backgroundColor: girlyTheme.colors.border,
  },
  extraFormattingBar: {
    backgroundColor: girlyTheme.colors.surface,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: girlyTheme.colors.border,
  },
  extraFmtLabel: {
    color: girlyTheme.colors.textSecondary,
    fontWeight: "700",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginRight: 8,
    marginLeft: 4,
  },
  colorSwatch: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  verticalDivider: {
    backgroundColor: girlyTheme.colors.border,
  },
  sizeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 9,
    backgroundColor: girlyTheme.colors.iconBg,
    borderRadius: 29,
    marginRight: 6,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: girlyTheme.colors.primary + '30', 
  },
  sizeBtnText: {
    color: girlyTheme.colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  richToolbar: {
    backgroundColor: girlyTheme.colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 12,
  },
  audioPlayer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
  },
  audioPlayButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: girlyTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  audioPlayIcon: {
    fontSize: 20,
  },
  audioProgressContainer: {
    flex: 1,
  },
  audioProgressBar: {
    height: 4,
    backgroundColor: 'rgba(178,141,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  audioProgressFill: {
    height: '100%',
    backgroundColor: girlyTheme.colors.primary,
  },
  audioTimeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  audioTimeText: {
    fontSize: 11,
    color: girlyTheme.colors.textSecondary,
    fontWeight: '600',
  },
  transcriptCard: {
    backgroundColor: girlyTheme.colors.iconBg,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
  },
  transcriptLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: girlyTheme.colors.primary,
    marginBottom: 8,
  },
  transcriptText: {
    fontSize: 14,
    color: girlyTheme.colors.textPrimary,
    lineHeight: 22,
  },
  aiButton: {
    backgroundColor: girlyTheme.colors.iconBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 1,
    borderColor: girlyTheme.colors.primary + "40",
  },
  aiButtonText: {
    color: girlyTheme.colors.primary,
    fontSize: 12,
    fontWeight: "bold",
  },
  classificationBadge: {
    alignSelf: "flex-start",
    backgroundColor: girlyTheme.colors.primary + "20",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  classificationText: {
    color: girlyTheme.colors.primary,
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  aiCard: {
    backgroundColor: girlyTheme.colors.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: girlyTheme.colors.border,
  },
  aiLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: girlyTheme.colors.primary,
    marginBottom: 8,
  },
  aiText: {
    fontSize: 14,
    color: girlyTheme.colors.textPrimary,
    lineHeight: 22,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
    paddingRight: 16,
  },
  taskText: {
    fontSize: 14,
    color: girlyTheme.colors.textPrimary,
    marginLeft: 8,
    lineHeight: 20,
  }
});
