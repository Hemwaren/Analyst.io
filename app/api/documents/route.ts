import type { NextRequest } from "next/server";
import { jsonError, jsonOk, requireUser } from "@/lib/validators/api";

// GET /api/documents?search=&type=&projectId=&folderId=&limit=
export async function GET(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim();
  const type = params.get("type")?.trim();
  const projectId = params.get("projectId")?.trim();
  const folderId = params.get("folderId")?.trim();
  const limitParam = Number(params.get("limit"));
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 200) : 100;

  let query = supabase
    .from("documents")
    .select("id, title, type, agent_type, project_id, folder_id, version, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (search) query = query.ilike("title", `%${search}%`);
  if (type && type !== "all") query = query.eq("type", type);
  if (projectId === "none") query = query.is("project_id", null);
  else if (projectId) query = query.eq("project_id", projectId);
  if (folderId === "none") query = query.is("folder_id", null);
  else if (folderId) query = query.eq("folder_id", folderId);

  const { data, error } = await query;
  if (error) return jsonError("Failed to load documents.", 500);

  return jsonOk({ documents: data ?? [] });
}
