"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Folder as FolderIcon, FolderKanban, FolderPlus, Library, Pencil, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import GlassButton from "@/components/ui/GlassButton";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DocumentTable, { type DocumentListItem } from "@/components/workspace/DocumentTable";
import CreateProjectDialog from "@/components/workspace/CreateProjectDialog";
import CreateFolderDialog from "@/components/workspace/CreateFolderDialog";
import { useToast } from "@/components/ui/toast";
import { PROJECT_STATUS_BADGE, PROJECT_STATUSES } from "@/lib/utils/constants";
import { formatDate } from "@/lib/utils/dates";
import type { Folder, Project } from "@/lib/types";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [deleteDocTarget, setDeleteDocTarget] = useState<DocumentListItem | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<Folder | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${id}`);
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setProject(data.project);
        setFolders(data.folders);
        setDocuments(data.documents);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDeleteDocument = async () => {
    if (!deleteDocTarget) return;
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${deleteDocTarget.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Document deleted", variant: "success" });
        setDocuments((current) => current.filter((document) => document.id !== deleteDocTarget.id));
      } else {
        toast({ title: "Delete failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
      setDeleteDocTarget(null);
    }
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    setWorking(true);
    try {
      const response = await fetch(`/api/folders/${deleteFolderTarget.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Folder deleted", variant: "success" });
        setFolders((current) => current.filter((folder) => folder.id !== deleteFolderTarget.id));
      } else {
        toast({ title: "Delete failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
      setDeleteFolderTarget(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-64 rounded-card" />
        <div className="skeleton h-40 rounded-card-lg" />
        <div className="skeleton h-64 rounded-card-lg" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <EmptyState
          icon={FolderKanban}
          title="Project not found"
          description="This project does not exist or was deleted."
          action={
            <GlassButton size="sm" onClick={() => router.push("/dashboard/projects")}>
              Back to projects
            </GlassButton>
          }
        />
      </div>
    );
  }

  const statusLabel = PROJECT_STATUSES.find((item) => item.value === project.status)?.label ?? project.status;
  const folderDocumentCount = (folderId: string) =>
    documents.filter((document) => (document as DocumentListItem & { folder_id?: string | null }).folder_id === folderId).length;

  return (
    <div className="animate-fade-in">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Projects", href: "/dashboard/projects" },
          { label: project.name },
        ]}
      />

      {/* Project header */}
      <div className="mt-4 rounded-card-lg border border-line bg-surface p-6 shadow-purple-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <div className="gradient-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-card shadow-purple-md">
              <FolderKanban size={22} className="text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-lg font-extrabold tracking-tight text-ink">{project.name}</h1>
                <Badge className={PROJECT_STATUS_BADGE[project.status] ?? "bg-gray-100 text-gray-600"}>
                  {statusLabel}
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
                {project.description || "No description provided."}
              </p>
              <p className="mt-2 text-[11px] text-muted">Created {formatDate(project.created_at)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <GlassButton size="sm" onClick={() => setEditOpen(true)}>
              <Pencil size={13} />
              Edit
            </GlassButton>
            <GlassButton size="sm" onClick={() => setFolderOpen(true)}>
              <FolderPlus size={13} />
              New Folder
            </GlassButton>
          </div>
        </div>
      </div>

      {/* Folders */}
      <section className="mt-6">
        <h2 className="text-sm font-bold text-ink">Folders</h2>
        {folders.length === 0 ? (
          <p className="mt-2 rounded-card border border-line bg-surface px-4 py-4 text-xs text-muted shadow-purple-sm">
            No folders in this project yet. Create one to organise its documents.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="group flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-purple-sm transition hover:border-lavender"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-card bg-soft text-primary">
                  <FolderIcon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink">{folder.name}</p>
                  <p className="text-[10.5px] text-muted">{folderDocumentCount(folder.id)} documents</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteFolderTarget(folder)}
                  className="hidden rounded-md p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600 group-hover:block"
                  aria-label={`Delete folder ${folder.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Documents */}
      <section className="mt-7">
        <h2 className="text-sm font-bold text-ink">Documents</h2>
        <div className="mt-3">
          {documents.length === 0 ? (
            <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <EmptyState
                icon={Library}
                title="No documents in this project"
                description="Generate a deliverable and choose this project when saving to the workspace."
                compact
              />
            </div>
          ) : (
            <DocumentTable documents={documents} onDelete={(document) => setDeleteDocTarget(document)} />
          )}
        </div>
      </section>

      <CreateProjectDialog
        open={editOpen}
        project={project}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => setProject(updated)}
      />
      <CreateFolderDialog
        open={folderOpen}
        onClose={() => setFolderOpen(false)}
        defaultProjectId={project.id}
        lockProject
        onSaved={(folder) => setFolders((current) => [...current, folder])}
      />
      <ConfirmDialog
        open={deleteDocTarget !== null}
        onClose={() => setDeleteDocTarget(null)}
        onConfirm={handleDeleteDocument}
        title="Delete document"
        message={`"${deleteDocTarget?.title}" will be permanently deleted with its version history.`}
        loading={working}
      />
      <ConfirmDialog
        open={deleteFolderTarget !== null}
        onClose={() => setDeleteFolderTarget(null)}
        onConfirm={handleDeleteFolder}
        title="Delete folder"
        message={`Delete "${deleteFolderTarget?.name}"? Documents inside are kept and become unfiled.`}
        loading={working}
      />
    </div>
  );
}
