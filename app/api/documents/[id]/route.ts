import type { NextRequest } from "next/server";
import {
  asNullableUuid,
  asTrimmedString,
  jsonError,
  jsonOk,
  readJsonBody,
  requireUser,
} from "@/lib/validators/api";
import { embedDocument } from "@/lib/agents/rag/embeddings";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/documents/[id]
export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return jsonError("Document not found.", 404);
  return jsonOk({ document: data });
}

// PATCH /api/documents/[id]
// Updates title, location, or content. A content change creates a new version.
export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const { data: existing, error: fetchError } = await supabase
    .from("documents")
    .select("id, version, content, type, title")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !existing) return jsonError("Document not found.", 404);

  const updates: Record<string, unknown> = {};

  const title = asTrimmedString(body.title, 200);
  if (title) updates.title = title;

  if ("projectId" in body) updates.project_id = asNullableUuid(body.projectId) ?? null;
  if ("folderId" in body) updates.folder_id = asNullableUuid(body.folderId) ?? null;

  const content = typeof body.content === "string" ? body.content : undefined;
  const changeNote = asTrimmedString(body.changeNote, 500);

  let newVersion: number | null = null;
  if (content !== undefined && content !== existing.content) {
    if (!content.trim()) return jsonError("Document content cannot be empty.", 400);
    newVersion = (existing.version ?? 1) + 1;
    updates.content = content;
    updates.version = newVersion;
  }

  if (Object.keys(updates).length === 0) {
    return jsonOk({ documentId: id, version: existing.version, updated: false });
  }

  const { error: updateError } = await supabase
    .from("documents")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id);

  if (updateError) return jsonError("Failed to update document.", 500);

  if (newVersion !== null) {
    const { error: versionError } = await supabase.from("document_versions").insert({
      document_id: id,
      user_id: user.id,
      version: newVersion,
      content: content as string,
      change_note: changeNote ?? "Edited content",
    });
    if (versionError) console.error("[documents] version insert failed:", versionError.message);

    // Keep the workspace search index in sync. Best effort: never block a save.
    try {
      await embedDocument({
        supabase,
        userId: user.id,
        documentId: id,
        type: existing.type,
        title: title ?? existing.title,
        content: content as string,
      });
    } catch (error) {
      console.error("[documents] embedding update failed:", error instanceof Error ? error.message : error);
    }
  }

  return jsonOk({ documentId: id, version: newVersion ?? existing.version, updated: true });
}

// DELETE /api/documents/[id]
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { error } = await supabase.from("documents").delete().eq("id", id).eq("user_id", user.id);
  if (error) return jsonError("Failed to delete document.", 500);

  return jsonOk({ deleted: true });
}
