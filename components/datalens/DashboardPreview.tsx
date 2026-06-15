"use client";

import RGL, { WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { LayoutDashboard } from "lucide-react";
import MiniChart from "./MiniChart";
import type { DashboardDoc } from "@/lib/types";

const GridLayout = WidthProvider(RGL);

interface DashboardPreviewProps {
  dashboard: DashboardDoc;
}

// Read-only rendering of a saved dashboard. The layout is reproduced from the
// stored grid coordinates; charts render from the aggregated data saved with
// the document, so no raw dataset is required.
export default function DashboardPreview({ dashboard }: DashboardPreviewProps) {
  return (
    <div className="p-3">
      <div className="mb-3 flex items-center gap-2 px-1">
        <LayoutDashboard size={15} className="text-primary" />
        <div>
          <h2 className="text-sm font-bold text-ink">{dashboard.title}</h2>
          <p className="text-[11px] text-muted">Dataset: {dashboard.datasetName}</p>
        </div>
      </div>

      {dashboard.widgets.length === 0 ? (
        <p className="px-1 py-6 text-center text-xs text-muted">This dashboard has no charts.</p>
      ) : (
        <GridLayout cols={12} rowHeight={34} margin={[14, 14]} isDraggable={false} isResizable={false}>
          {dashboard.widgets.map((widget) => (
            <div
              key={widget.id}
              data-grid={{ ...widget.layout, static: true }}
              className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-purple-sm"
            >
              <div className="border-b border-line px-3 py-2 text-[11px] font-bold text-ink">{widget.title}</div>
              <div className="min-h-0 flex-1 p-2">
                <MiniChart spec={widget.spec} data={widget.data} />
              </div>
            </div>
          ))}
        </GridLayout>
      )}
    </div>
  );
}
