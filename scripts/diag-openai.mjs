// One-off diagnostic: tests the OpenAI key from .env.local and reports the
// real error. It never prints the key itself.
import OpenAI from "openai";
import { readFileSync, existsSync } from "node:fs";

function loadEnv(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[line.slice(0, eq).trim()] = val;
  }
  return out;
}

const env = { ...loadEnv(".env"), ...loadEnv(".env.local") };
const key = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || "";
const baseURL = env.OPENAI_BASE_URL || process.env.OPENAI_BASE_URL || "";
const model = env.OPENAI_MODEL_SMALL || "gpt-4o-mini";

console.log("Key present:", key ? "yes" : "NO");
console.log("Key length:", key.length);
console.log("Key prefix:", key ? key.slice(0, 7) + "..." : "(none)");
console.log("Has stray whitespace/newline:", /\s/.test(key) ? "YES (problem)" : "no");
console.log("Base URL:", baseURL || "(default OpenAI)");
console.log("Testing model:", model);

if (!key) {
  console.log("RESULT: No OPENAI_API_KEY found in .env.local.");
  process.exit(0);
}

const client = new OpenAI({ apiKey: key, ...(baseURL ? { baseURL } : {}) });
try {
  const r = await client.chat.completions.create({
    model,
    messages: [{ role: "user", content: "Reply with the single word: ok" }],
    max_tokens: 5,
  });
  console.log("RESULT: SUCCESS ->", r.choices[0]?.message?.content);
} catch (e) {
  console.log("RESULT: FAILED");
  console.log("status:", e?.status);
  console.log("code:", e?.code);
  console.log("type:", e?.type ?? e?.error?.type);
  console.log("message:", e?.message);
}
