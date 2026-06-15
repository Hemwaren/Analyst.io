"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Folder, FolderKanban, MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import GradientButton from "@/components/ui/GradientButton";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DropdownMenu, { DropdownItem } from "@/components/ui/DropdownMenu";
import CreateProjectDialog from "@/components/workspace/CreateProjectDialog";
import { useToast } from "@/components/ui/toast";
import { PROJECT_STATUS_BADGE, PROJECT_STATUSES } from "@/lib/utils/constants";
import { formatRelative } from "@/lib/utils/dates";
import type { Project } from "@/lib/types";

export default function ProjectsPage() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();
      setProjects(data.success ? data.projects : []);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setWorking(true);
    try {
      const response = await fetch(`/api/projects/${deleteTarget.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Project deleted", description: "Documents were kept and unfiled.", variant: "success" });
        setProjects((current) => current.filter((project) => project.id !== deleteTarget.id));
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

  const statusLabel = (status: string) =>
    PROJECT_STATUSES.find((item) => item.value === status)?.label ?? status;

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Projects" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">Projects</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Group your folders and documents by engagement, client, or initiative.
          </p>
        </div>
        <GradientButton size="sm" onClick={() => setDialogOpen(true)}>
          <Plus size={13} />
          New Project
        </GradientButton>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="skeleton h-44 rounded-card-lg" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to organise documents by engagement or initiative."
              action={
                <GradientButton size="sm" onClick={() => setDialogOpen(true)}>
                  <Plus size={13} />
                  Create project
                </GradientButton>
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="group relative flex flex-col rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition hover:-translate-y-0.5 hover:border-lavender hover:shadow-purple-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/dashboard/projects/${project.id}`} className="min-w-0 flex-1">
                    <div className="gradient-soft flex h-10 w-10 items-center justify-center rounded-card shadow-purple-sm">
                      <FolderKanban size={18} className="text-white" />
                    </div>
                    <h3 className="mt-3 truncate text-sm font-bold text-ink transition group-hover:text-primary">
                      {project.name}
                    </h3>
                  </Link>
                  <DropdownMenu
                    width="w-40"
                    trigger={
                      <button
                        type="button"
                        className="rounded-md p-1.5 text-muted transition hover:bg-soft hover:text-ink"
                        aria-label="Project actions"
                      >
                        <MoreVertical size={14} />
                      </button>
                    }
                  >
                    <DropdownItem onClick={() => setEditTarget(project)}>
                      <Pencil size={13} />
                      Edit
                    </DropdownItem>
                    <DropdownItem onClick={() => setDeleteTarget(project)} danger>
                      <Trash2 size={13} />
                      Delete
                    </DropdownItem>
                  </DropdownMenu>
                </div>
                <p className="mt-1.5 line-clamp-2 min-h-[2rem] flex-1 text-xs leading-relaxed text-muted">
                  {project.description || "No description provided."}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1">
                      <FileText size={11.5} />
                      {project.document_count ?? 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Folder size={11.5} />
                      {project.folder_count ?? 0}
                    </span>
                    <span>{formatRelative(project.updated_at)}</span>
                  </div>
                  <Badge className={PROJECT_STATUS_BADGE[project.status] ?? "bg-gray-100 text-gray-600"}>
                    {statusLabel(project.status)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateProjectDialog
        open={dialogOpen || editTarget !== null}
        project={editTarget}
        onClose={() => {
          setDialogOpen(false);
          setEditTarget(null);
        }}
        onSaved={() => load()}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete project"
        message={`Delete "${deleteTarget?.name}"? Folders in this project are removed; documents are kept and become unfiled.`}
        loading={working}
      />
    </div>
  );
}
