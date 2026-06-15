"use client";

import { useMemo, useState } from "react";
import RGL, { WidthProvider, type Layout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { GripVertical, LayoutDashboard, Plus, Save, X } from "lucide-react";
import GlassButton from "@/components/ui/GlassButton";
import GradientButton from "@/components/ui/GradientButton";
import MiniChart from "./MiniChart";
import { recommendCharts } from "@/lib/datalens/recommend";
import { buildDashboardDoc } from "@/lib/datalens/dashboard";
import { aggregateForChart } from "@/lib/datalens/aggregate";
import type { DataRow } from "@/lib/datalens/parse";
import type { DashboardWidget, DatasetProfile } from "@/lib/types";

const GridLayout = WidthProvider(RGL);

interface DashboardBuilderProps {
  profile: DatasetProfile;
  rows: DataRow[];
  onSave: (content: string) => void;
}

function widgetId(): string {
  return `w_${Math.random().toString(36).slice(2, 9)}`;
}

export default function DashboardBuilder({ profile, rows, onSave }: DashboardBuilderProps) {
  const suggestions = useMemo(() => recommendCharts(profile), [profile]);
  const [title, setTitle] = useState(`${profile.fileName.replace(/\.[^.]+$/, "")} Dashboard`);
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);

  const addWidget = (suggestionId: string) => {
    const suggestion = suggestions.find((item) => item.id === suggestionId);
    if (!suggestion) return;
    const data = aggregateForChart(rows, suggestion.spec).map((point) => ({ name: point.name, value: point.value }));
    setWidgets((prev) => [
      ...prev,
      {
        id: widgetId(),
        title: suggestion.title,
        spec: suggestion.spec,
        data,
        layout: { x: (prev.length % 2) * 6, y: Math.floor(prev.length / 2) * 9, w: 6, h: 9 },
      },
    ]);
  };

  const removeWidget = (id: string) => setWidgets((prev) => prev.filter((widget) => widget.id !== id));

  const handleLayoutChange = (layout: Layout[]) => {
    setWidgets((prev) =>
      prev.map((widget) => {
        const match = layout.find((item) => item.i === widget.id);
        return match ? { ...widget, layout: { x: match.x, y: match.y, w: match.w, h: match.h } } : widget;
      })
    );
  };

  const handleSave = () => onSave(buildDashboardDoc(title.trim() || "Dashboard", profile.fileName, widgets));

  return (
    <div className="space-y-4">
      <div className="rounded-card-lg border border-line bg-surface p-4 shadow-purple-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LayoutDashboard size={16} className="text-primary" />
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded-[8px] border border-line bg-[#fbfaff] px-3 py-1.5 text-sm font-bold text-ink outline-none focus:border-brand focus:ring-2 focus:ring-soft"
              aria-label="Dashboard title"
            />
          </div>
          <GradientButton size="sm" onClick={handleSave} disabled={widgets.length === 0}>
            <Save size={13} /> Save dashboard
          </GradientButton>
        </div>

        <p className="mt-3 mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">Suggested charts</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              onClick={() => addWidget(suggestion.id)}
              className="flex items-center gap-1.5 rounded-full border border-line bg-softer px-3 py-1.5 text-[11px] font-semibold text-deep transition hover:border-brand hover:bg-soft"
            >
              <Plus size={12} />
              {suggestion.title}
            </button>
          ))}
          {suggestions.length === 0 ? (
            <span className="text-[11px] text-muted">No chartable columns were detected in this dataset.</span>
          ) : null}
        </div>
      </div>

      {widgets.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-card-lg border border-dashed border-line bg-surface px-6 py-12 text-center">
          <div className="gradient-soft flex h-12 w-12 items-center justify-center rounded-card">
            <LayoutDashboard size={22} className="text-primary" />
          </div>
          <h3 className="mt-4 text-sm font-bold text-ink">Build a BI dashboard mockup</h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
            Add suggested charts above, then drag and resize them into a layout. Save it to your workspace
            as a reusable dashboard.
          </p>
        </div>
      ) : (
        <div className="rounded-card-lg border border-line bg-[#faf9ff] p-2 shadow-purple-sm">
          <GridLayout
            cols={12}
            rowHeight={34}
            margin={[14, 14]}
            isDraggable
            isResizable
            draggableHandle=".widget-drag"
            onLayoutChange={handleLayoutChange}
          >
            {widgets.map((widget) => (
              <div
                key={widget.id}
                data-grid={{ ...widget.layout, minW: 3, minH: 6 }}
                className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-purple-sm"
              >
                <div className="widget-drag flex cursor-move items-center justify-between gap-2 border-b border-line px-3 py-2">
                  <span className="flex items-center gap-1.5 truncate text-[11px] font-bold text-ink">
                    <GripVertical size={12} className="shrink-0 text-gray-300" />
                    {widget.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeWidget(widget.id)}
                    className="shrink-0 rounded p-0.5 text-gray-400 hover:bg-red-50 hover:text-red-500"
                    aria-label="Remove chart"
                  >
                    <X size={13} />
                  </button>
                </div>
                <div className="min-h-0 flex-1 p-2">
                  <MiniChart spec={widget.spec} data={widget.data} />
                </div>
              </div>
            ))}
          </GridLayout>
        </div>
      )}
    </div>
  );
}
