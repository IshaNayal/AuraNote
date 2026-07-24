/**
 * AI Service Configuration
 *
 * Centralized endpoints and model identifiers for external AI services.
 * API keys are read from the environment and never exposed to the client.
 */

export const ELEVENLABS_TRANSCRIBE_URL =
  "https://api.elevenlabs.io/v1/speech-to-text";

export const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";

export const OPENAI_MODEL = "gpt-4o-mini";
