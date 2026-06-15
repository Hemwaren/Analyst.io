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
    cachedClient = new OpenAI({ apiKey });
  }
  return cachedClient;
}

export function isOpenAIConfigured(): boolean {
  const apiKey = process.env.OPENAI_API_KEY;
  return Boolean(apiKey && apiKey.trim().length > 0);
}
