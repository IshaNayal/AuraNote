/**
 * Transcription Pipeline
 *
 * DONE:
 * - Reads the local audio file produced by expo-av recording
 * - Sends it directly to ElevenLabs Scribe (speech-to-text) from the client
 * - Returns the plain-text transcript
 *
 * The ElevenLabs API key is read from EXPO_PUBLIC_ELEVENLABS_API_KEY (inlined
 * by Expo at build time). For production, prefer proxying through a backend so
 * the key is not shipped in the app bundle.
 *
 * NEXT:
 * - Proxy through a server route to keep the key secret
 * - Stream partial transcripts for live captions while recording
 * - Support diarization / speaker labels
 * - Cache transcripts offline and retry on failure
 */

import { ELEVENLABS_TRANSCRIBE_URL } from "../../lib/ai/config";

export interface TranscribeResult {
  transcript: string;
}

const MIME_TYPE_BY_EXTENSION: Record<string, string> = {
  m4a: "audio/m4a",
  mp4: "audio/mp4",
  aac: "audio/aac",
  caf: "audio/x-caf",
  wav: "audio/wav",
  webm: "audio/webm",
  mp3: "audio/mpeg",
};

function getMimeType(uri: string): string {
  const ext = uri.split(".").pop()?.toLowerCase() ?? "";
  return MIME_TYPE_BY_EXTENSION[ext] ?? "audio/m4a";
}

export async function transcribeAudio(
  audioUri: string,
  onStatus?: (message: string) => void
): Promise<TranscribeResult> {
  onStatus?.("Preparing audio…");

  const apiKey = process.env.EXPO_PUBLIC_ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Transcription is not configured. Set EXPO_PUBLIC_ELEVENLABS_API_KEY in your .env file."
    );
  }

  const mimeType = getMimeType(audioUri);
  const fileName = audioUri.split("/").pop() ?? "recording.m4a";

  onStatus?.("Uploading for transcription…");

  const formData = new FormData();
  formData.append("file", {
    uri: audioUri,
    name: fileName,
    type: mimeType,
  } as any);
  formData.append("model_id", "scribe_v1");
  formData.append("output_format", "json");

  let response: Response;
  try {
    response = await fetch(ELEVENLABS_TRANSCRIBE_URL, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
        "xi-api-key": apiKey,
      },
    });
  } catch (networkError) {
    console.error("Transcription request failed", networkError);
    throw new Error(
      "Could not reach the transcription service. Check your connection and try again."
    );
  }

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = body?.error ? `: ${body.error}` : "";
    } catch {
      // ignore parse errors
    }
    throw new Error(`Transcription failed (${response.status})${detail}`);
  }

  const data = await response.json();
  const transcript = ((data?.text ?? data?.transcript) ?? "").trim();

  if (!transcript) {
    throw new Error("No speech was detected. Try recording again.");
  }

  return { transcript };
}
