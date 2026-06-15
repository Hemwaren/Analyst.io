import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireUser } from "@/lib/validators/api";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/documents/[id]/versions
export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { data, error } = await supabase
    .from("document_versions")
    .select("id, version, change_note, created_at")
    .eq("document_id", id)
    .eq("user_id", user.id)
    .order("version", { ascending: false });

  if (error) return jsonError("Failed to load version history.", 500);
  return jsonOk({ versions: data ?? [] });
}
