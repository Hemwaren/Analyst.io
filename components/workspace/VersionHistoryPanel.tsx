"use client";

import { History, RotateCcw } from "lucide-react";
import { formatDateTime } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

export interface VersionItem {
  id: string;
  version: number;
  change_note: string | null;
  created_at: string;
}

interface VersionHistoryPanelProps {
  versions: VersionItem[];
  currentVersion: number;
  onRestore: (version: number) => void;
  restoring?: boolean;
}

export default function VersionHistoryPanel({
  versions,
  currentVersion,
  onRestore,
  restoring = false,
}: VersionHistoryPanelProps) {
  return (
    <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
        <History size={14} className="text-primary" />
        <h2 className="text-sm font-bold text-ink">Version history</h2>
      </div>
      {versions.length === 0 ? (
        <p className="px-5 py-6 text-center text-xs text-muted">No version history recorded yet.</p>
      ) : (
        <ul className="max-h-96 overflow-y-auto py-2">
          {versions.map((version) => {
            const isCurrent = version.version === currentVersion;
            return (
              <li key={version.id} className="px-3">
                <div
                  className={cn(
                    "flex items-start gap-3 rounded-card px-2.5 py-2.5 transition",
                    isCurrent ? "bg-softer" : "hover:bg-softer/60"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-9 shrink-0 items-center justify-center rounded-md text-[10px] font-extrabold",
                      isCurrent ? "gradient-primary text-white shadow-purple-sm" : "bg-soft text-deep"
                    )}
                  >
                    v{version.version}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-ink">
                      {version.change_note || "No change note"}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-muted">{formatDateTime(version.created_at)}</p>
                  </div>
                  {!isCurrent ? (
                    <button
                      type="button"
                      disabled={restoring}
                      onClick={() => onRestore(version.version)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-bold text-primary transition hover:bg-soft disabled:opacity-50"
                    >
                      <RotateCcw size={11} />
                      Restore
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-md bg-soft px-2 py-1 text-[10px] font-bold text-deep">
                      Current
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
