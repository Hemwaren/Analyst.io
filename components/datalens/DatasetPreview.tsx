"use client";

import { Columns3, Grid3x3, Hash, TriangleAlert } from "lucide-react";
import type { DatasetProfile } from "@/lib/types";
import type { DataRow } from "@/lib/datalens/parse";
import Badge from "@/components/ui/Badge";

const TYPE_BADGE: Record<string, string> = {
  number: "bg-blue-50 text-blue-700",
  text: "bg-gray-100 text-gray-600",
  date: "bg-amber-50 text-amber-700",
  boolean: "bg-emerald-50 text-emerald-700",
};

interface DatasetPreviewProps {
  profile: DatasetProfile;
  rows: DataRow[];
}

// Dataset profile card: headline stats, column details, and a data sample.
export default function DatasetPreview({ profile, rows }: DatasetPreviewProps) {
  const previewRows = rows.slice(0, 8);
  const previewColumns = profile.columns.slice(0, 8);

  const stats = [
    { icon: Grid3x3, label: "Rows", value: profile.rowCount.toLocaleString() },
    { icon: Columns3, label: "Columns", value: String(profile.columnCount) },
    { icon: TriangleAlert, label: "Missing values", value: profile.missingCells.toLocaleString() },
    {
      icon: Hash,
      label: "Numeric columns",
      value: String(profile.columns.filter((column) => column.type === "number").length),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-card border border-line bg-surface p-4 shadow-purple-sm">
            <stat.icon size={15} className="text-primary" />
            <p className="mt-2 text-lg font-extrabold text-ink">{stat.value}</p>
            <p className="text-[11px] font-medium text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <div className="border-b border-line px-5 py-3">
          <h3 className="text-xs font-bold text-ink">Column profile</h3>
        </div>
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-softer text-[10.5px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-2.5 font-bold">Column</th>
                <th className="px-3 py-2.5 font-bold">Type</th>
                <th className="px-3 py-2.5 font-bold">Missing</th>
                <th className="px-3 py-2.5 font-bold">Unique</th>
                <th className="px-3 py-2.5 font-bold">Sample</th>
              </tr>
            </thead>
            <tbody>
              {profile.columns.map((column) => (
                <tr key={column.name} className="border-t border-line">
                  <td className="px-5 py-2.5 font-semibold text-ink">{column.name}</td>
                  <td className="px-3 py-2.5">
                    <Badge className={TYPE_BADGE[column.type]}>{column.type}</Badge>
                  </td>
                  <td className="px-3 py-2.5 text-muted">
                    {column.missing > 0
                      ? `${column.missing} (${Math.round((column.missing / Math.max(profile.rowCount, 1)) * 100)}%)`
                      : "0"}
                  </td>
                  <td className="px-3 py-2.5 text-muted">{column.unique.toLocaleString()}</td>
                  <td className="max-w-[220px] truncate px-3 py-2.5 text-muted">
                    {column.sample.slice(0, 3).join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <div className="border-b border-line px-5 py-3">
          <h3 className="text-xs font-bold text-ink">Data sample</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-softer text-[10px] uppercase tracking-wide text-muted">
              <tr>
                {previewColumns.map((column) => (
                  <th key={column.name} className="whitespace-nowrap px-4 py-2.5 font-bold">
                    {column.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewRows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-line">
                  {previewColumns.map((column) => (
                    <td key={column.name} className="max-w-[180px] truncate px-4 py-2 text-gray-700">
                      {row[column.name]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {profile.columnCount > previewColumns.length ? (
          <p className="border-t border-line px-4 py-2 text-[10.5px] text-muted">
            Showing {previewColumns.length} of {profile.columnCount} columns.
          </p>
        ) : null}
      </div>
    </div>
  );
}
