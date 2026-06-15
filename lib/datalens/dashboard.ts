import type { DashboardDoc, DashboardWidget } from "@/lib/types";

export function parseDashboardDoc(content: string): DashboardDoc | null {
  try {
    const parsed = JSON.parse(content) as DashboardDoc;
    if (parsed && parsed.kind === "datalens-dashboard" && Array.isArray(parsed.widgets)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function buildDashboardDoc(title: string, datasetName: string, widgets: DashboardWidget[]): string {
  const doc: DashboardDoc = {
    kind: "datalens-dashboard",
    version: 1,
    title,
    datasetName,
    widgets,
  };
  return JSON.stringify(doc);
}
