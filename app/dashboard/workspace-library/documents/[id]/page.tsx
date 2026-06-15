import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DocumentRow, DocumentVersion } from "@/lib/types";
import DocumentDetail from "./DocumentDetail";

export const dynamic = "force-dynamic";

export default async function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: document } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<DocumentRow>();

  if (!document) notFound();

  const { data: versions } = await supabase
    .from("document_versions")
    .select("id, version, change_note, created_at")
    .eq("document_id", id)
    .eq("user_id", user.id)
    .order("version", { ascending: false })
    .returns<Pick<DocumentVersion, "id" | "version" | "change_note" | "created_at">[]>();

  return <DocumentDetail initialDocument={document} initialVersions={versions ?? []} />;
}
