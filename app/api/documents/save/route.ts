import type { NextRequest } from "next/server";
import {
  asNullableUuid,
  asTrimmedString,
  asUuid,
  jsonError,
  jsonOk,
  readJsonBody,
  requireUser,
} from "@/lib/validators/api";
import { embedDocument } from "@/lib/agents/rag/embeddings";
import type { SupabaseClient } from "@supabase/supabase-js";

// Best effort indexing for workspace RAG. Never block or fail a save.
async function indexDocument(
  supabase: SupabaseClient,
  userId: string,
  documentId: string,
  type: string,
  title: string,
  content: string
) {
  try {
    await embedDocument({ supabase, userId, documentId, type, title, content });
  } catch (error) {
    console.error("[documents] embedding failed:", error instanceof Error ? error.message : error);
  }
}

const ALLOWED_TYPES = [
  "brd",
  "user-story",
  "gap-analysis",
  "acceptance-criteria",
  "rtm",
  "use-case",
  "slides",
  "diagram",
  "datalens",
  "copilot",
  "note",
];

// POST /api/documents/save
// Creates a new workspace document, or saves a new version over an existing
// one when documentId is provided.
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const title = asTrimmedString(body.title, 200);
  const content = typeof body.content === "string" ? body.content : undefined;
  const type = asTrimmedString(body.type, 60);
  const agentType = asTrimmedString(body.agentType, 60) ?? null;
  const projectId = asNullableUuid(body.projectId) ?? null;
  const folderId = asNullableUuid(body.folderId) ?? null;
  const documentId = asUuid(body.documentId);
  const changeNote = asTrimmedString(body.changeNote, 500) ?? null;

  if (!title) return jsonError("Document title is required.", 400);
  if (!content || !content.trim()) return jsonError("Document content is empty.", 400);
  if (!type || !ALLOWED_TYPES.includes(type)) return jsonError("Invalid document type.", 400);

  if (documentId) {
    // Save over an existing document: bump version and record history.
    const { data: existing, error: fetchError } = await supabase
      .from("documents")
      .select("id, version")
      .eq("id", documentId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existing) return jsonError("Document not found.", 404);

    const nextVersion = (existing.version ?? 1) + 1;

    const { error: updateError } = await supabase
      .from("documents")
      .update({
        title,
        content,
        type,
        agent_type: agentType,
        project_id: projectId,
        folder_id: folderId,
        version: nextVersion,
      })
      .eq("id", documentId)
      .eq("user_id", user.id);

    if (updateError) return jsonError("Failed to update document.", 500);

    const { error: versionError } = await supabase.from("document_versions").insert({
      document_id: documentId,
      user_id: user.id,
      version: nextVersion,
      content,
      change_note: changeNote ?? "Updated from generator",
    });

    if (versionError) console.error("[documents] version insert failed:", versionError.message);

    await indexDocument(supabase, user.id, documentId, type, title, content);

    return jsonOk({ documentId, version: nextVersion });
  }

  // Create a brand new document plus its first version row.
  const { data: created, error: insertError } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      title,
      content,
      type,
      agent_type: agentType,
      project_id: projectId,
      folder_id: folderId,
      version: 1,
    })
    .select("id")
    .single();

  if (insertError || !created) return jsonError("Failed to save document.", 500);

  const { error: versionError } = await supabase.from("document_versions").insert({
    document_id: created.id,
    user_id: user.id,
    version: 1,
    content,
    change_note: changeNote ?? "Initial version",
  });

  if (versionError) console.error("[documents] version insert failed:", versionError.message);

  await indexDocument(supabase, user.id, created.id, type, title, content);

  return jsonOk({ documentId: created.id, version: 1 }, 201);
}
