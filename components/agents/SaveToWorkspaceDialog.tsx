"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Wand2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import ProjectSelector from "./ProjectSelector";
import FolderSelector from "./FolderSelector";
import { useToast } from "@/components/ui/toast";

interface SaveToWorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  content: string;
  documentType: string;
  agentType?: string;
  defaultTitle?: string;
  // When provided, saving creates a new version of this document.
  existingDocumentId?: string | null;
  onSaved?: (documentId: string, version: number) => void;
}

export default function SaveToWorkspaceDialog({
  open,
  onClose,
  content,
  documentType,
  agentType,
  defaultTitle = "",
  existingDocumentId,
  onSaved,
}: SaveToWorkspaceDialogProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState(defaultTitle);
  const [projectId, setProjectId] = useState("");
  const [folderId, setFolderId] = useState("");
  const [saving, setSaving] = useState(false);
  const [suggesting, setSuggesting] = useState(false);

  useEffect(() => {
    if (open) setTitle(defaultTitle);
  }, [open, defaultTitle]);

  useEffect(() => {
    setFolderId("");
  }, [projectId]);

  // Uses the Workspace Agent to suggest a sharp document title.
  const suggestTitle = async () => {
    setSuggesting(true);
    try {
      const response = await fetch("/api/agents/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            task: "suggest-title",
            content: content.slice(0, 6000),
            documentType,
          },
        }),
      });
      const data = await response.json();
      if (data.success && data.output) {
        setTitle(String(data.output).trim().replace(/^"|"$/g, "").slice(0, 120));
      } else {
        toast({ title: "Could not suggest a title", description: data.error, variant: "error" });
      }
    } catch {
      toast({ title: "Could not suggest a title", description: "Please try again.", variant: "error" });
    } finally {
      setSuggesting(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({ title: "Title required", description: "Give the document a title before saving.", variant: "error" });
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/documents/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content,
          type: documentType,
          agentType: agentType ?? documentType,
          projectId: projectId || null,
          folderId: folderId || null,
          documentId: existingDocumentId ?? undefined,
        }),
      });
      const data = await response.json();
      if (data.success) {
        toast({
          title: existingDocumentId ? "New version saved" : "Saved to workspace",
          description: existingDocumentId
            ? `Version ${data.version} created.`
            : "The document is now in your Workspace Library.",
          variant: "success",
        });
        onSaved?.(data.documentId, data.version);
        onClose();
        router.refresh();
      } else {
        toast({ title: "Save failed", description: data.error, variant: "error" });
      }
    } catch {
      toast({ title: "Save failed", description: "Check your connection and try again.", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existingDocumentId ? "Save new version" : "Save to Workspace"}
      description="Store this output in your Workspace Library with versioning."
      footer={
        <>
          <GlassButton size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </GlassButton>
          <GradientButton size="sm" onClick={handleSave} loading={saving}>
            <Save size={13} />
            {existingDocumentId ? "Save version" : "Save document"}
          </GradientButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-end gap-2">
          <InputField
            label="Document title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="BRD: Payment Gateway Integration"
            maxLength={140}
            required
          />
          <GlassButton
            size="md"
            onClick={suggestTitle}
            loading={suggesting}
            title="Let the Workspace Agent suggest a title"
            className="shrink-0"
          >
            <Wand2 size={14} />
          </GlassButton>
        </div>
        <ProjectSelector value={projectId} onChange={setProjectId} />
        <FolderSelector projectId={projectId} value={folderId} onChange={setFolderId} />
      </div>
    </Modal>
  );
}
