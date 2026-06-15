import type { NextRequest } from "next/server";
import { asTrimmedString, asUuid, jsonError, jsonOk, readJsonBody, requireUser } from "@/lib/validators/api";

const ALLOWED_EXPORT_TYPES = ["pdf", "docx", "csv", "svg", "png", "json", "markdown"];

// POST /api/exports  { documentId?, exportType }
// Records an export event. Files are generated client side and downloaded
// directly, so file_url stays null.
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const exportType = asTrimmedString(body.exportType, 20);
  const documentId = asUuid(body.documentId) ?? null;

  if (!exportType || !ALLOWED_EXPORT_TYPES.includes(exportType)) {
    return jsonError("Invalid export type.", 400);
  }

  const { data, error } = await supabase
    .from("exports")
    .insert({ user_id: user.id, document_id: documentId, export_type: exportType, file_url: null })
    .select("id")
    .single();

  if (error) return jsonError("Failed to record export.", 500);

  return jsonOk({ exportId: data?.id ?? null }, 201);
}
