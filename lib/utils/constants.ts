import type { DocumentType, ProjectStatus } from "@/lib/types";

export const APP_NAME = "Analyst.io";
export const APP_TAGLINE = "AI Workspace for Business Analysts & Tech Consultants";

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  brd: "BRD",
  "user-story": "User Stories",
  "gap-analysis": "Gap Analysis",
  "acceptance-criteria": "Acceptance Criteria",
  rtm: "RTM",
  "use-case": "Use Case",
  slides: "Slides",
  diagram: "Diagram",
  datalens: "Data Insight",
  copilot: "Copilot Output",
  note: "Note",
};

export const DOCUMENT_TYPE_BADGE: Record<string, string> = {
  brd: "bg-soft text-deep",
  "user-story": "bg-blue-50 text-blue-700",
  "gap-analysis": "bg-amber-50 text-amber-700",
  "acceptance-criteria": "bg-emerald-50 text-emerald-700",
  rtm: "bg-cyan-50 text-cyan-700",
  "use-case": "bg-fuchsia-50 text-fuchsia-700",
  slides: "bg-violet-50 text-violet-700",
  diagram: "bg-indigo-50 text-indigo-700",
  datalens: "bg-teal-50 text-teal-700",
  copilot: "bg-purple-50 text-purple-700",
  note: "bg-gray-100 text-gray-600",
};

export const ALL_DOCUMENT_TYPES: DocumentType[] = [
  "brd",
  "user-story",
  "gap-analysis",
  "acceptance-criteria",
  "rtm",
  "use-case",
  "slides",
  "diagram",
  "datalens",
  "copilot",
  "note",
];

export const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "on-hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export const PROJECT_STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  "on-hold": "bg-amber-50 text-amber-700",
  completed: "bg-blue-50 text-blue-700",
  archived: "bg-gray-100 text-gray-600",
};

// Estimated hours of manual effort saved per generated document type.
// Used to compute the dynamic Time Saved dashboard stat.
export const TIME_SAVED_HOURS: Record<string, number> = {
  brd: 4,
  "gap-analysis": 3,
  rtm: 2,
  slides: 2,
  "use-case": 1.5,
  datalens: 1.5,
  "user-story": 1,
  "acceptance-criteria": 1,
  diagram: 1,
  copilot: 0.5,
  note: 0.25,
};

export function estimateTimeSavedHours(types: string[]): number {
  return types.reduce((sum, type) => sum + (TIME_SAVED_HOURS[type] ?? 1), 0);
}
