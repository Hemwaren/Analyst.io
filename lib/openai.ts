import "server-only";

import OpenAI from "openai";

export const OPENAI_NOT_CONFIGURED_MESSAGE = "OpenAI API key is not configured.";

export class OpenAIConfigError extends Error {
  constructor() {
    super(OPENAI_NOT_CONFIGURED_MESSAGE);
    this.name = "OpenAIConfigError";
  }
}

let cachedClient: OpenAI | null = null;

// Server side OpenAI client. The API key is read exclusively from
// process.env.OPENAI_API_KEY and never leaves the server.
export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw new OpenAIConfigError();
  }
  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });
  }
  return cachedClient;
}

export function isOpenAIConfigured(): boolean {
  const apiKey = process.env.OPENAI_API_KEY;
  return Boolean(apiKey && apiKey.trim().length > 0);
}

// Maps a thrown OpenAI API error to a clear, honest user-facing message.
// Returns null when the error is not a recognised OpenAI API error, so the
// caller can fall back to a generic message.
export function describeOpenAIError(error: unknown): string | null {
  const e = error as { status?: number; code?: string };
  if (!e || typeof e.status !== "number") return null;
  if (e.status === 401) {
    return "Your OpenAI API key was rejected. Check OPENAI_API_KEY in your environment settings.";
  }
  if (e.status === 429) {
    if (e.code === "insufficient_quota") {
      return "Your OpenAI account has no remaining quota. Add credits or a payment method at platform.openai.com, then try again.";
    }
    return "OpenAI is rate limiting requests right now. Wait a few seconds and try again.";
  }
  if (e.status === 404) {
    return "The configured OpenAI model is not available to your account. Check OPENAI_MODEL_LARGE and OPENAI_MODEL_SMALL.";
  }
  if (e.status >= 500) {
    return "OpenAI had a server error. Please try again in a moment.";
  }
  return null;
}
