"use client";

import { useEffect, useState } from "react";
import SelectField from "@/components/ui/SelectField";
import type { Project } from "@/lib/types";

interface ProjectSelectorProps {
  value: string;
  onChange: (projectId: string) => void;
  label?: string;
}

// Project dropdown backed by the user's real projects.
export default function ProjectSelector({ value, onChange, label = "Project" }: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/projects");
        const data = await response.json();
        if (!cancelled && data.success) setProjects(data.projects);
      } catch {
        // Selector falls back to "no project"
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SelectField
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={projects.map((project) => ({ value: project.id, label: project.name }))}
      placeholder={loading ? "Loading projects..." : projects.length === 0 ? "No projects yet" : "No project"}
      helpText={
        !loading && projects.length === 0
          ? "Create projects from the Projects page to organise documents."
          : undefined
      }
    />
  );
}
