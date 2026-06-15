"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, Pencil, Save, Trash2, X } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import MarkdownRenderer from "@/components/agents/MarkdownRenderer";
import DiagramEditor from "@/components/diagrams/DiagramEditor";
import SlideEditor from "@/components/slides/SlideEditor";
import DashboardPreview from "@/components/datalens/DashboardPreview";
import ExportMenu from "@/components/agents/ExportMenu";
import VersionHistoryPanel, { type VersionItem } from "@/components/workspace/VersionHistoryPanel";
import { useToast } from "@/components/ui/toast";
import { DOCUMENT_TYPE_BADGE, DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";
import { formatDateTime } from "@/lib/utils/dates";
import { parseSceneDocument } from "@/lib/diagrams/excalidraw-utils";
import { toEditableDeck } from "@/lib/slides/deck";
import { parseDashboardDoc } from "@/lib/datalens/dashboard";
import type { DocumentRow, EditableDeck } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

interface DocumentDetailProps {
  initialDocument: DocumentRow;
  initialVersions: VersionItem[];
}

export default function DocumentDetail({ initialDocument, initialVersions }: DocumentDetailProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [document, setDocument] = useState(initialDocument);
  const [versions, setVersions] = useState<VersionItem[]>(initialVersions);
  const [mode, setMode] = useState<"preview" | "edit">("preview");
  const [draft, setDraft] = useState(initialDocument.content);
  const [titleEditing, setTitleEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(initialDocument.title);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [saveVersionOpen, setSaveVersionOpen] = useState(false);
  const [changeNote, setChangeNote] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [working, setWorking] = useState(false);

  const editableDeck = useMemo<EditableDeck | null>(() => {
    if (document.type !== "slides") return null;
    return toEditableDeck(document.content);
  }, [document.type, document.content]);

  const diagramScene = useMemo(
    () => (document.type === "diagram" ? parseSceneDocument(document.content) : null),
    [document.type, document.content]
  );

  const dashboard = useMemo(
    () => (document.type === "datalens" ? parseDashboardDoc(document.content) : null),
    [document.type, document.content]
  );

  // Documents edited on a dedicated canvas (diagrams, slides, dashboards)
  // manage their own save flow instead of the plain text editor.
  const isCanvasType = document.type === "diagram" || document.type === "slides" || dashboard !== null;

  const handleEditorSave = (content: string) => {
    setDraft(content);
    setSaveVersionOpen(true);
  };

  const refreshVersions = async () => {
    try {
      const response = await fetch(`/api/documents/${document.id}/versions`);
      const data = await response.json();
      if (data.success) setVersions(data.versions);
    } catch {
      // Version list refresh is non-critical.
    }
  };

  const handleSaveTitle = async () => {
    if (titleDraft.trim().length < 2) {
      toast({ title: "Enter a longer title", variant: "error" });
      return;
    }
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: titleDraft.trim() }),
      });
      const data = await response.json();
      if (data.success) {
        setDocument((current) => ({ ...current, title: titleDraft.trim() }));
        setTitleEditing(false);
        toast({ title: "Title updated", variant: "success" });
      } else {
        toast({ title: "Rename failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
    }
  };

  const handleSaveVersion = async () => {
    if (!draft.trim()) {
      toast({ title: "Content cannot be empty", variant: "error" });
      return;
    }
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft, changeNote: changeNote.trim() || "Edited content" }),
      });
      const data = await response.json();
      if (data.success) {
        setDocument((current) => ({ ...current, content: draft, version: data.version }));
        setSaveVersionOpen(false);
        setChangeNote("");
        setMode("preview");
        toast({ title: "New version saved", description: `Now at version ${data.version}.`, variant: "success" });
        refreshVersions();
      } else {
        toast({ title: "Save failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
    }
  };

  const handleRestore = async (version: number) => {
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${document.id}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      });
      const data = await response.json();
      if (data.success) {
        toast({
          title: "Version restored",
          description: `Version ${version} restored as version ${data.version}.`,
          variant: "success",
        });
        // Reload the document content from the server.
        const documentResponse = await fetch(`/api/documents/${document.id}`);
        const documentData = await documentResponse.json();
        if (documentData.success) {
          setDocument(documentData.document);
          setDraft(documentData.document.content);
        }
        refreshVersions();
      } else {
        toast({ title: "Restore failed", description: data.error, variant: "error" });
      }
    } finally {
      setWorking(false);
    }
  };

  const handleDelete = async () => {
    setWorking(true);
    try {
      const response = await fetch(`/api/documents/${document.id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Document deleted", variant: "success" });
        router.push("/dashboard/workspace-library");
        router.refresh();
      } else {
        toast({ title: "Delete failed", description: data.error, variant: "error" });
        setWorking(false);
      }
    } catch {
      toast({ title: "Delete failed", variant: "error" });
      setWorking(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Workspace Library", href: "/dashboard/workspace-library" },
          { label: document.title },
        ]}
      />

      {/* Header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {titleEditing ? (
            <div className="flex items-center gap-2">
              <InputField
                value={titleDraft}
                onChange={(event) => setTitleDraft(event.target.value)}
                maxLength={140}
                className="min-w-[280px]"
              />
              <GradientButton size="sm" onClick={handleSaveTitle} loading={working}>
                <Check size={13} />
              </GradientButton>
              <GlassButton
                size="sm"
                onClick={() => {
                  setTitleEditing(false);
                  setTitleDraft(document.title);
                }}
              >
                <X size={13} />
              </GlassButton>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setTitleEditing(true)}
              className="group flex items-center gap-2 text-left"
              title="Edit title"
            >
              <h1 className="text-xl font-extrabold tracking-tight text-ink">{document.title}</h1>
              <Pencil size={13} className="text-gray-300 transition group-hover:text-primary" />
            </button>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <Badge className={DOCUMENT_TYPE_BADGE[document.type] ?? "bg-gray-100 text-gray-600"}>
              {DOCUMENT_TYPE_LABELS[document.type] ?? document.type}
            </Badge>
            <span className="font-semibold">Version {document.version}</span>
            <span>Updated {formatDateTime(document.updated_at)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isCanvasType ? (
            <>
              <div className="glass flex rounded-[10px] p-0.5 shadow-purple-sm">
                {(["preview", "edit"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMode(value)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-bold transition",
                      mode === value ? "gradient-primary text-white shadow-purple-sm" : "text-muted hover:text-ink"
                    )}
                  >
                    {value === "preview" ? <Eye size={12} /> : <Pencil size={12} />}
                    {value === "preview" ? "Preview" : "Edit"}
                  </button>
                ))}
              </div>
              <ExportMenu
                title={document.title}
                content={document.content}
                documentId={document.id}
                documentType={document.type}
                svgMarkup={svgMarkup}
              />
              {mode === "edit" ? (
                <GradientButton size="sm" onClick={() => setSaveVersionOpen(true)} disabled={draft === document.content}>
                  <Save size={13} />
                  Save new version
                </GradientButton>
              ) : null}
            </>
          ) : null}
          <GlassButton size="sm" onClick={() => setDeleteOpen(true)} className="!text-red-600">
            <Trash2 size={13} />
            Delete
          </GlassButton>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Content */}
        <div className="lg:col-span-2">
          {document.type === "diagram" ? (
            <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <DiagramEditor
                initialScene={diagramScene}
                seedMermaid={diagramScene ? null : document.content}
                title={document.title}
                documentId={document.id}
                saveLabel="Save new version"
                busy={working}
                onSave={handleEditorSave}
                height={600}
              />
            </div>
          ) : document.type === "slides" && editableDeck ? (
            <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <SlideEditor
                initialDeck={editableDeck}
                title={document.title}
                documentId={document.id}
                saveLabel="Save new version"
                busy={working}
                onSave={handleEditorSave}
              />
            </div>
          ) : dashboard ? (
            <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <DashboardPreview dashboard={dashboard} />
            </div>
          ) : (
            <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
              <div className="px-5 py-5">
                {mode === "edit" ? (
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    rows={26}
                    spellCheck={false}
                    className="w-full resize-y rounded-[8px] border border-line bg-[#fbfaff] px-4 py-3 font-mono text-xs leading-relaxed text-gray-800 outline-none transition focus:border-brand focus:ring-2 focus:ring-soft"
                  />
                ) : (
                  <MarkdownRenderer content={document.content} />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Version history */}
        <div>
          <VersionHistoryPanel
            versions={versions}
            currentVersion={document.version}
            onRestore={handleRestore}
            restoring={working}
          />
        </div>
      </div>

      <Modal
        open={saveVersionOpen}
        onClose={() => setSaveVersionOpen(false)}
        title="Save new version"
        description={`This will create version ${document.version + 1}.`}
        size="sm"
        footer={
          <>
            <GlassButton size="sm" onClick={() => setSaveVersionOpen(false)} disabled={working}>
              Cancel
            </GlassButton>
            <GradientButton size="sm" onClick={handleSaveVersion} loading={working}>
              <Save size={13} />
              Save version
            </GradientButton>
          </>
        }
      >
        <InputField
          label="Change note"
          value={changeNote}
          onChange={(event) => setChangeNote(event.target.value)}
          placeholder="What changed in this version?"
          maxLength={300}
        />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete document"
        message={`"${document.title}" and its full version history will be permanently deleted. This cannot be undone.`}
        loading={working}
      />
    </div>
  );
}
