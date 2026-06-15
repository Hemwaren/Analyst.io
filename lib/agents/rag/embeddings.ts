import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getOpenAIClient } from "@/lib/openai";

const EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL?.trim() || "text-embedding-3-small";
const MAX_CHUNKS = 20;
const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 150;

// Produces clean, searchable text for any document type, including the
// structured JSON used by slides, diagrams, and dashboards.
export function extractSearchableText(type: string, title: string, content: string): string {
  const header = `# ${title}`;
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;

    if (parsed.kind === "editable-deck" && Array.isArray(parsed.slides)) {
      const parts: string[] = [];
      for (const slide of parsed.slides as Record<string, unknown>[]) {
        for (const element of (slide.elements as Record<string, unknown>[]) ?? []) {
          if (typeof element.text === "string") parts.push(element.text);
          if (Array.isArray(element.bullets)) parts.push((element.bullets as string[]).join(". "));
        }
      }
      return `${header}\n${parts.join("\n")}`;
    }

    if (parsed.kind === "datalens-dashboard" && Array.isArray(parsed.widgets)) {
      const titles = (parsed.widgets as Record<string, unknown>[]).map((widget) => String(widget.title ?? ""));
      return `${header}\nDashboard charts: ${titles.join(", ")}`;
    }

    if (parsed.kind === "excalidraw-scene") {
      return `${header}\nDiagram: ${typeof parsed.mermaid === "string" ? parsed.mermaid : "visual diagram"}`;
    }

    // Some other JSON payload: fall back to the raw text.
    return `${header}\n${content}`;
  } catch {
    // Plain markdown or text content.
    return `${header}\n${content}`;
  }
}

function chunkText(text: string): string[] {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (clean.length <= CHUNK_SIZE) return clean ? [clean] : [];
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length && chunks.length < MAX_CHUNKS) {
    const end = Math.min(start + CHUNK_SIZE, clean.length);
    chunks.push(clean.slice(start, end));
    if (end >= clean.length) break;
    start = end - CHUNK_OVERLAP;
  }
  return chunks;
}

export async function embedQuery(query: string): Promise<number[]> {
  const client = getOpenAIClient();
  const response = await client.embeddings.create({ model: EMBEDDING_MODEL, input: query });
  return response.data[0]?.embedding ?? [];
}

// Embeds a document and stores its chunks. Replaces any existing embeddings for
// the document so re-saves stay in sync. Throws on failure; callers treat
// embedding as best-effort and swallow errors so saving never breaks.
export async function embedDocument(params: {
  supabase: SupabaseClient;
  userId: string;
  documentId: string;
  type: string;
  title: string;
  content: string;
}): Promise<void> {
  const { supabase, userId, documentId, type, title, content } = params;
  const text = extractSearchableText(type, title, content);
  const chunks = chunkText(text);
  if (chunks.length === 0) return;

  const client = getOpenAIClient();
  const response = await client.embeddings.create({ model: EMBEDDING_MODEL, input: chunks });

  const rows = response.data.map((item, index) => ({
    user_id: userId,
    document_id: documentId,
    title,
    chunk_index: index,
    content: chunks[index],
    embedding: item.embedding,
  }));

  await supabase.from("document_embeddings").delete().eq("document_id", documentId).eq("user_id", userId);
  await supabase.from("document_embeddings").insert(rows);
}

export async function deleteDocumentEmbeddings(
  supabase: SupabaseClient,
  userId: string,
  documentId: string
): Promise<void> {
  await supabase.from("document_embeddings").delete().eq("document_id", documentId).eq("user_id", userId);
}
