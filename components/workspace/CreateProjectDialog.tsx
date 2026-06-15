"use client";

import { useEffect, useState } from "react";
import { FolderPlus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import { useToast } from "@/components/ui/toast";
import { PROJECT_STATUSES } from "@/lib/utils/constants";
import type { Project } from "@/lib/types";

interface CreateProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: (project: Project) => void;
  // When provided the dialog edits an existing project.
  project?: Project | null;
}

export default function CreateProjectDialog({ open, onClose, onSaved, project }: CreateProjectDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string | undefined>();

  useEffect(() => {
    if (open) {
      setName(project?.name ?? "");
      setDescription(project?.description ?? "");
      setStatus(project?.status ?? "active");
      setNameError(undefined);
    }
  }, [open, project]);

  const handleSave = async () => {
    if (name.trim().length < 2) {
      setNameError("Project name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(project ? `/api/projects/${project.id}` : "/api/projects", {
        method: project ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || null, status }),
      });
      const data = await response.json();
      if (data.success) {
        toast({
          title: project ? "Project updated" : "Project created",
          variant: "success",
        });
        onSaved(data.project);
        onClose();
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
      title={project ? "Edit project" : "Create project"}
      description="Projects group your folders and documents by engagement or initiative."
      footer={
        <>
          <GlassButton size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </GlassButton>
          <GradientButton size="sm" onClick={handleSave} loading={saving}>
            <FolderPlus size={13} />
            {project ? "Save changes" : "Create project"}
          </GradientButton>
        </>
      }
    >
      <div className="space-y-4">
        <InputField
          label="Project name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameError(undefined);
          }}
          error={nameError}
          placeholder="E-Commerce Platform"
          maxLength={140}
          required
        />
        <TextareaField
          label="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What this engagement covers."
          rows={3}
          maxLength={2000}
        />
        <SelectField
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={PROJECT_STATUSES.map((item) => ({ value: item.value, label: item.label }))}
        />
      </div>
    </Modal>
  );
}
