"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Search } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SelectField from "@/components/ui/SelectField";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DocumentTable, { type DocumentListItem } from "@/components/workspace/DocumentTable";
import { useToast } from "@/components/ui/toast";
import { ALL_DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";

export default function DocumentsPage() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<DocumentListItem | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (typeFilter !== "all") params.set("type", typeFilter);
      params.set("limit", "200");
      const response = await fetch(`/api/documents?${params.toString()}`);
      const data = await response.json();
      setDocuments(data.success ? data.documents : []);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    const timeout = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(timeout);
  }, [load, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${deleteTarget.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Document deleted", variant: "success" });
        setDocuments((current) => current.filter((document) => document.id !== deleteTarget.id));
      } else {
        toast({ title: "Delete failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Documents" }]} />

      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Documents</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
          Every document you have generated and saved, across all projects.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="glass flex h-10 flex-1 items-center gap-2.5 rounded-[10px] px-3.5 shadow-purple-sm focus-within:ring-2 focus-within:ring-soft">
          <Search size={14} className="shrink-0 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents by title..."
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
          />
        </div>
        <div className="w-full sm:w-52">
          <SelectField
            options={[
              { value: "all", label: "All types" },
              ...ALL_DOCUMENT_TYPES.map((type) => ({ value: type, label: DOCUMENT_TYPE_LABELS[type] })),
            ]}
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          />
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="space-y-2.5">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="skeleton h-14 rounded-card" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <EmptyState
              icon={FileText}
              title={search || typeFilter !== "all" ? "No documents match" : "No documents yet"}
              description={
                search || typeFilter !== "all"
                  ? "Try a different search term or filter."
                  : "Generate your first deliverable in the BA Suite and save it to the workspace."
              }
              action={
                !search && typeFilter === "all" ? (
                  <Link
                    href="/dashboard/ba-suite"
                    className="gradient-primary inline-flex h-9 items-center gap-2 rounded-[10px] px-4 text-xs font-bold text-white shadow-purple-md transition hover:brightness-110"
                  >
                    Open BA Suite
                    <ArrowRight size={13} />
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          <DocumentTable documents={documents} onDelete={(document) => setDeleteTarget(document)} />
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete document"
        message={`"${deleteTarget?.title}" and its version history will be permanently deleted.`}
        loading={working}
      />
    </div>
  );
}
