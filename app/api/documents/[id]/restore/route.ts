import type { NextRequest } from "next/server";
import { jsonError, jsonOk, readJsonBody, requireUser } from "@/lib/validators/api";

type RouteContext = { params: Promise<{ id: string }> };

// POST /api/documents/[id]/restore  { version: number }
// Restores a previous version by writing its content as a new version,
// preserving the full history chain.
export async function POST(request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const body = await readJsonBody(request);
  const versionNumber = Number(body?.version);
  if (!Number.isInteger(versionNumber) || versionNumber < 1) {
    return jsonError("A valid version number is required.", 400);
  }

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .select("id, version")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (documentError || !document) return jsonError("Document not found.", 404);

  const { data: versionRow, error: versionError } = await supabase
    .from("document_versions")
    .select("content, version")
    .eq("document_id", id)
    .eq("user_id", user.id)
    .eq("version", versionNumber)
    .single();

  if (versionError || !versionRow) return jsonError("Version not found.", 404);

  const nextVersion = (document.version ?? 1) + 1;

  const { error: updateError } = await supabase
    .from("documents")
    .update({ content: versionRow.content, version: nextVersion })
    .eq("id", id)
    .eq("user_id", user.id);

  if (updateError) return jsonError("Failed to restore version.", 500);

  const { error: insertError } = await supabase.from("document_versions").insert({
    document_id: id,
    user_id: user.id,
    version: nextVersion,
    content: versionRow.content,
    change_note: `Restored from version ${versionNumber}`,
  });

  if (insertError) console.error("[documents] restore version insert failed:", insertError.message);

  return jsonOk({ documentId: id, version: nextVersion, restoredFrom: versionNumber });
}
