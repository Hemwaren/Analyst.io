import type { NextRequest } from "next/server";
import { asTrimmedString, jsonError, jsonOk, readJsonBody, requireUser } from "@/lib/validators/api";

const ALLOWED_STATUSES = ["active", "on-hold", "completed", "archived"];

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/projects/[id]  Project detail with folders and documents.
export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !project) return jsonError("Project not found.", 404);

  const [foldersResult, documentsResult] = await Promise.all([
    supabase
      .from("folders")
      .select("*")
      .eq("project_id", id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("documents")
      .select("id, title, type, agent_type, folder_id, version, created_at, updated_at")
      .eq("project_id", id)
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  return jsonOk({
    project,
    folders: foldersResult.data ?? [],
    documents: documentsResult.data ?? [],
  });
}

// PATCH /api/projects/[id]
export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const updates: Record<string, unknown> = {};
  const name = asTrimmedString(body.name, 140);
  if (name) updates.name = name;
  if ("description" in body) updates.description = asTrimmedString(body.description, 2000) ?? null;
  const status = asTrimmedString(body.status, 30);
  if (status) {
    if (!ALLOWED_STATUSES.includes(status)) return jsonError("Invalid project status.", 400);
    updates.status = status;
  }

  if (Object.keys(updates).length === 0) return jsonError("Nothing to update.", 400);

  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) return jsonError("Failed to update project.", 500);
  return jsonOk({ project: data });
}

// DELETE /api/projects/[id]
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;
  const { id } = await context.params;

  const { error } = await supabase.from("projects").delete().eq("id", id).eq("user_id", user.id);
  if (error) return jsonError("Failed to delete project.", 500);

  return jsonOk({ deleted: true });
}
