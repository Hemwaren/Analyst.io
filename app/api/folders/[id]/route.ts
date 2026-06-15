import type { NextRequest } from "next/server";
import { asTrimmedString, jsonError, jsonOk, readJsonBody, requireUser } from "@/lib/validators/api";

type RouteContext = { params: Promise<{ id: string }> };

// PATCH /api/folders/[id]  { name }
export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const name = asTrimmedString(body.name, 120);
  if (!name || name.length < 2) return jsonError("Folder name must be at least 2 characters.", 400);

  const { data, error } = await supabase
    .from("folders")
    .update({ name })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) return jsonError("Failed to rename folder.", 500);
  return jsonOk({ folder: data });
}

// DELETE /api/folders/[id]
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { error } = await supabase.from("folders").delete().eq("id", id).eq("user_id", user.id);
  if (error) return jsonError("Failed to delete folder.", 500);

  return jsonOk({ deleted: true });
}
