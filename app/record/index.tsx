/**
 * Audio Recording Screen
 *
 * DONE:
 * - Full recording UI with expo-av (Audio.Recording)
 * - Start / Pause / Resume / Stop recording
 * - Live waveform animation and timer
 * - Playback with progress bar after recording
 * - Discard and Save actions
 * - Auto-transcribe after save via ai/pipelines/transcribe.pipeline
 * - Routes to /note/:id?audioUri=...&transcript=... on success
 * - Falls back to saving without text if transcription fails
 *
 * NEXT:
 * - Auto-generate title/summary/tasks from transcript (summarize pipeline)
 * - Allow renaming recording before creating note
 * - Support attaching recording to existing note
 */

import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
  Animated,
} from "react-native";
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from "expo-av";
import { useRouter } from "expo-router";
import { transcribeAudio } from "../../ai/pipelines/transcribe.pipeline";

type RecordingStatus = "idle" | "recording" | "paused" | "transcribing";

export default function RecordScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [duration, setDuration] = useState(0);
  const [soundUri, setSoundUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [transcribeStatus, setTranscribeStatus] = useState<string | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playbackIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current);
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
      }
    };
  }, []);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const requestPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Microphone Permission",
        "AuraNote needs microphone access to record voice notes."
      );
      return false;
    }
    return true;
  };

  const startRecording = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
        playsInSilentModeIOS: true,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
        playThroughEarpieceAndroid: false,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setStatus("recording");
      setDuration(0);
      setSoundUri(null);
      setIsPlaying(false);
      setPlaybackPosition(0);

      intervalRef.current = setInterval(() => {
        recordingRef.current?.getStatusAsync().then((status) => {
          if (status.isRecording && status.durationMillis) {
            setDuration(status.durationMillis);
          }
        });
      }, 100);
    } catch (error) {
      console.error("Failed to start recording", error);
      Alert.alert("Error", "Could not start recording. Please try again.");
    }
  };

  const pauseRecording = async () => {
    if (recordingRef.current && status === "recording") {
      await recordingRef.current.pauseAsync();
      setStatus("paused");
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  };

  const resumeRecording = async () => {
    if (recordingRef.current && status === "paused") {
      await recordingRef.current.startAsync();
      setStatus("recording");

      intervalRef.current = setInterval(() => {
        recordingRef.current?.getStatusAsync().then((status) => {
          if (status.isRecording && status.durationMillis) {
            setDuration(status.durationMillis);
          }
        });
      }, 100);
    }
  };

  const stopRecording = async () => {
    if (!recordingRef.current) return;

    try {
      if (intervalRef.current) clearInterval(intervalRef.current);
      const status = await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setStatus("idle");

      if (uri && status.durationMillis && status.durationMillis > 500) {
        setSoundUri(uri);
        setDuration(status.durationMillis);
      } else {
        Alert.alert(
          "Recording Too Short",
          "Please record for at least 1 second."
        );
      }
    } catch (error) {
      console.error("Failed to stop recording", error);
      Alert.alert("Error", "Could not stop recording. Please try again.");
      setStatus("idle");
    }
  };

  const discardRecording = async () => {
    if (recordingRef.current && status !== "idle") {
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch (error) {
        console.error("Failed to discard recording", error);
      }
      recordingRef.current = null;
    }

    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }

    if (intervalRef.current) clearInterval(intervalRef.current);
    if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current);

    setStatus("idle");
    setDuration(0);
    setSoundUri(null);
    setIsPlaying(false);
    setPlaybackPosition(0);
    setPlaybackDuration(0);
  };

  const togglePlayback = async () => {
    if (!soundUri) return;

    if (isPlaying && soundRef.current) {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
      if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current);
      return;
    }

    try {
      if (!soundRef.current) {
        const { sound } = await Audio.Sound.createAsync(
          { uri: soundUri },
          { shouldPlay: true },
          onPlaybackStatusUpdate
        );
        soundRef.current = sound;
      } else {
        await soundRef.current.playAsync();
      }
      setIsPlaying(true);

      playbackIntervalRef.current = setInterval(async () => {
        const status = await soundRef.current?.getStatusAsync();
        if (status?.isLoaded && status.positionMillis !== undefined) {
          setPlaybackPosition(status.positionMillis);
          if (status.durationMillis) {
            setPlaybackDuration(status.durationMillis);
          }
        }
      }, 100);
    } catch (error) {
      console.error("Failed to play audio", error);
      Alert.alert("Error", "Could not play audio. Please try again.");
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPlaybackPosition(status.positionMillis);
      if (status.durationMillis) {
        setPlaybackDuration(status.durationMillis);
      }
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPlaybackPosition(0);
        if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current);
      }
    }
  };

  const seekPlayback = async (positionMillis: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(positionMillis);
      setPlaybackPosition(positionMillis);
    }
  };

  const saveRecording = async () => {
    if (!soundUri) return;

    try {
      setStatus("transcribing");
      setTranscribeStatus("Transcribing your voice note…");

      const { transcript } = await transcribeAudio(soundUri, setTranscribeStatus);

      const noteId = Date.now().toString();
      const params = new URLSearchParams({ audioUri: soundUri });
      if (transcript) params.set("transcript", transcript);

      router.replace(`/note/${noteId}?${params.toString()}`);
    } catch (error) {
      console.error("Failed to save recording", error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Could not transcribe this recording.";
      Alert.alert("Transcription Failed", message, [
        {
          text: "Save Without Text",
          onPress: () => {
            const noteId = Date.now().toString();
            router.replace(
              `/note/${noteId}?audioUri=${encodeURIComponent(soundUri)}`
            );
          },
        },
        { text: "Try Again", style: "cancel" },
      ]);
      setStatus("idle");
      setTranscribeStatus(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.title}>🎙️ Record</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.timerContainer}>
          <Text style={styles.timer}>{formatTime(duration)}</Text>
          {status !== "idle" && (
            <Text style={styles.statusText}>
              {status === "recording" ? "Recording..." : "Paused"}
            </Text>
          )}
        </View>

        <View style={styles.waveformContainer}>
          <View style={styles.waveform}>
            {[...Array(20)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.waveformBar,
                  {
                    height: status === "recording"
                      ? 20 + Math.random() * 60
                      : 20 + Math.sin(i * 0.8) * 25 + 25,
                    backgroundColor: status === "idle"
                      ? "rgba(178,141,255,0.2)"
                      : "rgba(178,141,255,0.7)",
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.controls}>
          {status === "idle" ? (
            <Pressable style={styles.recordButton} onPress={startRecording}>
              <View style={styles.recordButtonInner} />
            </Pressable>
          ) : (
            <View style={styles.recordingControls}>
              {status === "recording" ? (
                <Pressable style={styles.pauseButton} onPress={pauseRecording}>
                  <View style={styles.pauseIcon} />
                </Pressable>
              ) : (
                <Pressable style={styles.resumeButton} onPress={resumeRecording}>
                  <Text style={styles.resumeIcon}>▶</Text>
                </Pressable>
              )}
              <Pressable style={styles.stopButton} onPress={stopRecording}>
                <View style={styles.stopIcon} />
              </Pressable>
            </View>
          )}
        </View>

        {soundUri && status === "idle" && (
          <View style={styles.playbackContainer}>
            <Pressable
              style={styles.playButton}
              onPress={togglePlayback}
            >
              <Text style={styles.playIcon}>{isPlaying ? "⏸" : "▶️"}</Text>
            </Pressable>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: playbackDuration > 0
                        ? `${(playbackPosition / playbackDuration) * 100}%`
                        : "0%",
                    },
                  ]}
                />
              </View>
              <View style={styles.timeLabels}>
                <Text style={styles.timeText}>
                  {formatTime(playbackPosition)}
                </Text>
                <Text style={styles.timeText}>
                  {formatTime(playbackDuration)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {soundUri && (status === "idle" || status === "transcribing") && (
          <View style={styles.actionButtons}>
            <Pressable
              style={styles.discardButton}
              onPress={discardRecording}
              disabled={status === "transcribing"}
            >
              <Text style={styles.discardButtonText}>🗑 Discard</Text>
            </Pressable>
            <Pressable
              style={[styles.saveButton, status === "transcribing" && styles.saveButtonDisabled]}
              onPress={saveRecording}
              disabled={status === "transcribing"}
            >
              <Text style={styles.saveButtonText}>
                {status === "transcribing"
                  ? "✨ Transcribing…"
                  : "✨ Save Note"}
              </Text>
            </Pressable>
          </View>
        )}

        {status === "transcribing" && transcribeStatus && (
          <Text style={styles.transcribeStatus}>{transcribeStatus}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5F8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    width: 60,
  },
  backIcon: {
    fontSize: 28,
    color: "#B28DFF",
    marginRight: 4,
    lineHeight: 32,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#B28DFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A1A",
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
  },
  timerContainer: {
    marginTop: 60,
    alignItems: "center",
  },
  timer: {
    fontSize: 64,
    fontWeight: "200",
    color: "#1A1A1A",
    fontVariant: ["tabular-nums"],
  },
  statusText: {
    marginTop: 12,
    fontSize: 16,
    color: "#B28DFF",
    fontWeight: "600",
  },
  waveformContainer: {
    marginTop: 60,
    alignItems: "center",
  },
  waveform: {
    flexDirection: "row",
    alignItems: "center",
    height: 100,
    gap: 3,
  },
  waveformBar: {
    width: 4,
    borderRadius: 2,
  },
  controls: {
    marginTop: 80,
    alignItems: "center",
  },
  recordButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFB7B2",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#FFB7B2",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  recordButtonInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
  },
  recordingControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 40,
  },
  pauseButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#B28DFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pauseIcon: {
    width: 24,
    height: 28,
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
  },
  resumeButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
  },
  resumeIcon: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
  },
  stopButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFB7B2",
    alignItems: "center",
    justifyContent: "center",
  },
  stopIcon: {
    width: 24,
    height: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
  },
  playbackContainer: {
    width: "100%",
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#B28DFF",
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: {
    fontSize: 24,
  },
  progressContainer: {
    flex: 1,
  },
  progressBar: {
    height: 6,
    backgroundColor: "rgba(178,141,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#B28DFF",
  },
  timeLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  timeText: {
    fontSize: 12,
    color: "#6B5B6B",
    fontWeight: "500",
  },
  actionButtons: {
    width: "100%",
    marginTop: 40,
    gap: 12,
  },
  discardButton: {
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255,183,178,0.3)",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFB7B2",
  },
  discardButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#B28DFF",
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#B28DFF",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#B28DFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  transcribeStatus: {
    width: "100%",
    marginTop: 16,
    textAlign: "center",
    fontSize: 14,
    color: "#B28DFF",
    fontWeight: "600",
  },
});
