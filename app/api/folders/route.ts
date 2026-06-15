import type { NextRequest } from "next/server";
import {
  asNullableUuid,
  asTrimmedString,
  jsonError,
  jsonOk,
  readJsonBody,
  requireUser,
} from "@/lib/validators/api";

// GET /api/folders?projectId=
export async function GET(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const projectId = request.nextUrl.searchParams.get("projectId")?.trim();

  let query = supabase
    .from("folders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (projectId === "none") query = query.is("project_id", null);
  else if (projectId) query = query.eq("project_id", projectId);

  const { data, error } = await query;
  if (error) return jsonError("Failed to load folders.", 500);

  return jsonOk({ folders: data ?? [] });
}

// POST /api/folders  { name, projectId? }
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const name = asTrimmedString(body.name, 120);
  const projectId = asNullableUuid(body.projectId) ?? null;

  if (!name || name.length < 2) return jsonError("Folder name must be at least 2 characters.", 400);

  const { data, error } = await supabase
    .from("folders")
    .insert({ user_id: user.id, name, project_id: projectId })
    .select("*")
    .single();

  if (error || !data) return jsonError("Failed to create folder.", 500);

  return jsonOk({ folder: data }, 201);
}
