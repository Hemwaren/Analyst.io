import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { embedQuery } from "./embeddings";

export interface RetrievedChunk {
  documentId: string;
  title: string;
  content: string;
  similarity: number;
}

// Retrieves the most relevant document chunks for a query from the user's
// workspace. Returns an empty array if the vector layer is not set up or the
// workspace has no embeddings yet, so callers degrade gracefully.
export async function retrieveContext(
  supabase: SupabaseClient,
  userId: string,
  query: string,
  matchCount = 6
): Promise<RetrievedChunk[]> {
  try {
    const embedding = await embedQuery(query);
    if (embedding.length === 0) return [];

    const { data, error } = await supabase.rpc("match_document_chunks", {
      query_embedding: embedding,
      match_count: matchCount,
      p_user_id: userId,
    });

    if (error || !Array.isArray(data)) return [];

    return (data as { document_id: string; title: string; content: string; similarity: number }[]).map((row) => ({
      documentId: row.document_id,
      title: row.title,
      content: row.content,
      similarity: row.similarity,
    }));
  } catch {
    return [];
  }
}
