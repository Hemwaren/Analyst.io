import type { NextRequest } from "next/server";
import { asTrimmedString, jsonError, jsonOk, readJsonBody, requireUser } from "@/lib/validators/api";

const ALLOWED_STATUSES = ["active", "on-hold", "completed", "archived"];

// GET /api/projects
export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const [projectsResult, documentsResult, foldersResult] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    supabase.from("documents").select("project_id").eq("user_id", user.id),
    supabase.from("folders").select("project_id").eq("user_id", user.id),
  ]);

  if (projectsResult.error) return jsonError("Failed to load projects.", 500);

  const documentCounts = new Map<string, number>();
  for (const row of documentsResult.data ?? []) {
    if (row.project_id) {
      documentCounts.set(row.project_id, (documentCounts.get(row.project_id) ?? 0) + 1);
    }
  }
  const folderCounts = new Map<string, number>();
  for (const row of foldersResult.data ?? []) {
    if (row.project_id) {
      folderCounts.set(row.project_id, (folderCounts.get(row.project_id) ?? 0) + 1);
    }
  }

  const projects = (projectsResult.data ?? []).map((project) => ({
    ...project,
    document_count: documentCounts.get(project.id) ?? 0,
    folder_count: folderCounts.get(project.id) ?? 0,
  }));

  return jsonOk({ projects });
}

// POST /api/projects  { name, description?, status? }
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const name = asTrimmedString(body.name, 140);
  const description = asTrimmedString(body.description, 2000) ?? null;
  const status = asTrimmedString(body.status, 30) ?? "active";

  if (!name || name.length < 2) return jsonError("Project name must be at least 2 characters.", 400);
  if (!ALLOWED_STATUSES.includes(status)) return jsonError("Invalid project status.", 400);

  const { data, error } = await supabase
    .from("projects")
    .insert({ user_id: user.id, name, description, status })
    .select("*")
    .single();

  if (error || !data) return jsonError("Failed to create project.", 500);

  return jsonOk({ project: data }, 201);
}
