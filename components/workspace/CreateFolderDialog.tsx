"use client";

import { useEffect, useState } from "react";
import { FolderPlus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import ProjectSelector from "@/components/agents/ProjectSelector";
import { useToast } from "@/components/ui/toast";
import type { Folder } from "@/lib/types";

interface CreateFolderDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: (folder: Folder) => void;
  defaultProjectId?: string;
  lockProject?: boolean;
}

export default function CreateFolderDialog({
  open,
  onClose,
  onSaved,
  defaultProjectId = "",
  lockProject = false,
}: CreateFolderDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string | undefined>();

  useEffect(() => {
    if (open) {
      setName("");
      setProjectId(defaultProjectId);
      setNameError(undefined);
    }
  }, [open, defaultProjectId]);

  const handleSave = async () => {
    if (name.trim().length < 2) {
      setNameError("Folder name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), projectId: projectId || null }),
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Folder created", variant: "success" });
        onSaved(data.folder);
        onClose();
      } else {
        toast({ title: "Could not create folder", description: data.error, variant: "error" });
      }
    } catch {
      toast({ title: "Could not create folder", description: "Check your connection.", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create folder"
      description="Folders keep related documents together inside a project."
      footer={
        <>
          <GlassButton size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </GlassButton>
          <GradientButton size="sm" onClick={handleSave} loading={saving}>
            <FolderPlus size={13} />
            Create folder
          </GradientButton>
        </>
      }
    >
      <div className="space-y-4">
        <InputField
          label="Folder name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameError(undefined);
          }}
          error={nameError}
          placeholder="Requirements"
          maxLength={120}
          required
        />
        {!lockProject ? <ProjectSelector value={projectId} onChange={setProjectId} /> : null}
      </div>
    </Modal>
  );
}
