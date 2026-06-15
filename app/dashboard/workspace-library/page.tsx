"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Folder as FolderIcon,
  FolderKanban,
  FolderPlus,
  Library,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import SelectField from "@/components/ui/SelectField";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DocumentTable, { type DocumentListItem } from "@/components/workspace/DocumentTable";
import CreateProjectDialog from "@/components/workspace/CreateProjectDialog";
import CreateFolderDialog from "@/components/workspace/CreateFolderDialog";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import { useToast } from "@/components/ui/toast";
import { ALL_DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";
import type { Folder, Project } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

export default function WorkspaceLibraryPage() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [selectedFolder, setSelectedFolder] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentListItem | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<Folder | null>(null);
  const [renameTarget, setRenameTarget] = useState<DocumentListItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [working, setWorking] = useState(false);

  const loadStructure = useCallback(async () => {
    try {
      const [projectsResponse, foldersResponse] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/folders"),
      ]);
      const projectsData = await projectsResponse.json();
      const foldersData = await foldersResponse.json();
      if (projectsData.success) setProjects(projectsData.projects);
      if (foldersData.success) setFolders(foldersData.folders);
    } catch {
      // Structure failures surface through empty states.
    }
  }, []);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (selectedProject === "none") params.set("projectId", "none");
      else if (selectedProject !== "all") params.set("projectId", selectedProject);
      if (selectedFolder !== "all") params.set("folderId", selectedFolder);
      const response = await fetch(`/api/documents?${params.toString()}`);
      const data = await response.json();
      setDocuments(data.success ? data.documents : []);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, selectedProject, selectedFolder]);

  useEffect(() => {
    loadStructure();
  }, [loadStructure]);

  useEffect(() => {
    const timeout = setTimeout(loadDocuments, search ? 300 : 0);
    return () => clearTimeout(timeout);
  }, [loadDocuments, search]);

  const visibleFolders =
    selectedProject === "all"
      ? folders
      : selectedProject === "none"
        ? folders.filter((folder) => !folder.project_id)
        : folders.filter((folder) => folder.project_id === selectedProject);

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
    } catch {
      toast({ title: "Delete failed", variant: "error" });
    } finally {
      setWorking(false);
      setDeleteTarget(null);
    }
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    setWorking(true);
    try {
      const response = await fetch(`/api/folders/${deleteFolderTarget.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Folder deleted", description: "Documents inside were kept and unfiled.", variant: "success" });
        setFolders((current) => current.filter((folder) => folder.id !== deleteFolderTarget.id));
        if (selectedFolder === deleteFolderTarget.id) setSelectedFolder("all");
        loadDocuments();
      } else {
        toast({ title: "Delete failed", description: data.error, variant: "error" });
      }
    } catch {
      toast({ title: "Delete failed", variant: "error" });
    } finally {
      setWorking(false);
      setDeleteFolderTarget(null);
    }
  };

  const handleRename = async () => {
    if (!renameTarget) return;
    if (renameValue.trim().length < 2) {
      toast({ title: "Enter a longer title", variant: "error" });
      return;
    }
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameValue.trim() }),
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Document renamed", variant: "success" });
        setDocuments((current) =>
          current.map((document) =>
            document.id === renameTarget.id ? { ...document, title: renameValue.trim() } : document
          )
        );
        setRenameTarget(null);
      } else {
        toast({ title: "Rename failed", description: data.error, variant: "error" });
      }
    } catch {
      toast({ title: "Rename failed", variant: "error" });
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Workspace Library" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">Workspace Library</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Every saved document, organised by project and folder, with full version history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <GlassButton size="sm" onClick={() => setFolderDialogOpen(true)}>
            <FolderPlus size={13} />
            New Folder
          </GlassButton>
          <GradientButton size="sm" onClick={() => setProjectDialogOpen(true)}>
            <Plus size={13} />
            New Project
          </GradientButton>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-4">
        {/* Project and folder tree */}
        <aside className="lg:col-span-1">
          <div className="rounded-card-lg border border-line bg-surface p-3 shadow-purple-sm">
            <p className="px-2 pb-2 pt-1 text-[10.5px] font-bold uppercase tracking-wide text-muted">Projects</p>
            <nav className="space-y-0.5">
              {[
                { id: "all", name: "All documents" },
                { id: "none", name: "No project" },
                ...projects.map((project) => ({ id: project.id, name: project.name })),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedProject(item.id);
                    setSelectedFolder("all");
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-semibold transition",
                    selectedProject === item.id ? "bg-soft text-primary" : "text-muted hover:bg-softer hover:text-ink"
                  )}
                >
                  <FolderKanban size={13.5} className="shrink-0" />
                  <span className="truncate">{item.name}</span>
                </button>
              ))}
            </nav>

            <p className="px-2 pb-2 pt-4 text-[10.5px] font-bold uppercase tracking-wide text-muted">Folders</p>
            {visibleFolders.length === 0 ? (
              <p className="px-2.5 pb-2 text-[11px] text-muted">No folders here yet.</p>
            ) : (
              <nav className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedFolder("all")}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-semibold transition",
                    selectedFolder === "all" ? "bg-soft text-primary" : "text-muted hover:bg-softer hover:text-ink"
                  )}
                >
                  <FolderIcon size={13.5} />
                  All folders
                </button>
                {visibleFolders.map((folder) => (
                  <div key={folder.id} className="group flex items-center">
                    <button
                      type="button"
                      onClick={() => setSelectedFolder(folder.id)}
                      className={cn(
                        "flex min-w-0 flex-1 items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-semibold transition",
                        selectedFolder === folder.id ? "bg-soft text-primary" : "text-muted hover:bg-softer hover:text-ink"
                      )}
                    >
                      <FolderIcon size={13.5} className="shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteFolderTarget(folder)}
                      className="mr-1 hidden rounded-md p-1 text-muted transition hover:bg-red-50 hover:text-red-600 group-hover:block"
                      aria-label={`Delete folder ${folder.name}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </nav>
            )}
          </div>
        </aside>

        {/* Documents */}
        <section className="lg:col-span-3">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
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

          {loading ? (
            <div className="space-y-2.5">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="skeleton h-14 rounded-card" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <EmptyState
                icon={Library}
                title={search || typeFilter !== "all" ? "No documents match" : "Your library is empty"}
                description={
                  search || typeFilter !== "all"
                    ? "Try adjusting the search or filters."
                    : "Generate a deliverable in the BA Suite, Slides, Diagrams, or DataLens and save it here."
                }
              />
            </div>
          ) : (
            <DocumentTable
              documents={documents}
              onDelete={(document) => setDeleteTarget(document)}
              onRename={(document) => {
                setRenameTarget(document);
                setRenameValue(document.title);
              }}
            />
          )}
        </section>
      </div>

      <CreateProjectDialog
        open={projectDialogOpen}
        onClose={() => setProjectDialogOpen(false)}
        onSaved={(project) => {
          setProjects((current) => [project, ...current]);
        }}
      />
      <CreateFolderDialog
        open={folderDialogOpen}
        onClose={() => setFolderDialogOpen(false)}
        defaultProjectId={selectedProject !== "all" && selectedProject !== "none" ? selectedProject : ""}
        onSaved={(folder) => {
          setFolders((current) => [...current, folder]);
        }}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete document"
        message={`"${deleteTarget?.title}" and its full version history will be permanently deleted. This cannot be undone.`}
        loading={working}
      />
      <ConfirmDialog
        open={deleteFolderTarget !== null}
        onClose={() => setDeleteFolderTarget(null)}
        onConfirm={handleDeleteFolder}
        title="Delete folder"
        message={`Delete the folder "${deleteFolderTarget?.name}"? Documents inside are kept and become unfiled.`}
        loading={working}
      />
      <Modal
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title="Rename document"
        size="sm"
        footer={
          <>
            <GlassButton size="sm" onClick={() => setRenameTarget(null)} disabled={working}>
              Cancel
            </GlassButton>
            <GradientButton size="sm" onClick={handleRename} loading={working}>
              Save title
            </GradientButton>
          </>
        }
      >
        <InputField
          label="Document title"
          value={renameValue}
          onChange={(event) => setRenameValue(event.target.value)}
          maxLength={140}
          required
        />
      </Modal>
    </div>
  );
}
