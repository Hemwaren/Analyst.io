"use client";

import { useEffect, useState } from "react";
import SelectField from "@/components/ui/SelectField";
import type { Folder } from "@/lib/types";

interface FolderSelectorProps {
  projectId: string;
  value: string;
  onChange: (folderId: string) => void;
  label?: string;
}

// Folder dropdown scoped to the selected project.
export default function FolderSelector({ projectId, value, onChange, label = "Folder" }: FolderSelectorProps) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : "?projectId=none";
        const response = await fetch(`/api/folders${query}`);
        const data = await response.json();
        if (!cancelled && data.success) setFolders(data.folders);
      } catch {
        if (!cancelled) setFolders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  return (
    <SelectField
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={folders.map((folder) => ({ value: folder.id, label: folder.name }))}
      placeholder={loading ? "Loading folders..." : folders.length === 0 ? "No folders" : "No folder"}
    />
  );
}
