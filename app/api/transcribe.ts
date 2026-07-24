/**
 * Transcription API Route
 *
 * Receives an audio file (multipart/form-data, field name: "audio") and returns
 * a plain-text transcript using ElevenLabs Scribe (speech-to-text).
 *
 * Server-side only. Requires ELEVENLABS_API_KEY in the environment (.env).
 * Returns a clear error if the key is missing so the client can surface it.
 *
 * NEXT:
 * - Support speaker diarization via Scribe `diarize: true`
 * - Pass through language hints / file metadata
 * - Add request size limits and auth
 */

import { ELEVENLABS_TRANSCRIBE_URL } from "../../lib/ai/config";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error:
          "Transcription is not configured. Set ELEVENLABS_API_KEY in your .env file.",
      },
      { status: 503 }
    );
  }

  let formData: any;
  try {
    formData = await request.formData();
  } catch {
    return Response.json(
      { error: "Invalid request. Expected multipart/form-data with an audio file." },
      { status: 400 }
    );
  }

  const audio = formData.get("audio");
  if (!(audio instanceof Blob)) {
    return Response.json(
      { error: "Missing 'audio' file in request body." },
      { status: 400 }
    );
  }

  formData.set("model_id", "scribe_v1");
  formData.set("output_format", "json");
  const elevenForm = formData;

  try {
    const upstream = await fetch(ELEVENLABS_TRANSCRIBE_URL, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
      },
      body: elevenForm,
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      console.error("ElevenLabs error", upstream.status, text);
      return Response.json(
        { error: "Speech-to-text service returned an error." },
        { status: 502 }
      );
    }

    const data = await upstream.json();
    const transcript: string =
      data?.text ?? data?.transcript ?? "";

    return Response.json({ transcript });
  } catch (error) {
    console.error("Transcription route failed", error);
    return Response.json(
      { error: "Transcription service unavailable." },
      { status: 502 }
    );
  }
}

export default function TranscribeApiRoute() { return null; }
