import Link from "next/link";
import { ArrowRight, FileText, FolderOpen } from "lucide-react";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { DOCUMENT_TYPE_BADGE, DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";
import { formatRelative } from "@/lib/utils/dates";
import type { DocumentRow } from "@/lib/types";

interface RecentDocumentsProps {
  documents: Pick<DocumentRow, "id" | "title" | "type" | "updated_at">[];
}

export default function RecentDocuments({ documents }: RecentDocumentsProps) {
  return (
    <div className="flex h-full flex-col rounded-card-lg border border-line bg-surface shadow-purple-sm">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-sm font-bold text-ink">Recent Documents</h2>
        <Link
          href="/dashboard/documents"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary transition hover:gap-1.5"
        >
          View all
          <ArrowRight size={12} />
        </Link>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No documents yet"
          description="Generate your first deliverable with the BA Suite and it will appear here."
          compact
          action={
            <Link
              href="/dashboard/ba-suite"
              className="gradient-primary inline-flex h-9 items-center gap-2 rounded-[10px] px-4 text-xs font-bold text-white shadow-purple-md transition hover:brightness-110"
            >
              Open BA Suite
              <ArrowRight size={13} />
            </Link>
          }
        />
      ) : (
        <ul className="flex-1 divide-y divide-line">
          {documents.map((document) => (
            <li key={document.id}>
              <Link
                href={`/dashboard/workspace-library/documents/${document.id}`}
                className="group flex items-center gap-3 px-5 py-3 transition hover:bg-softer/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-card bg-soft text-primary">
                  <FileText size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink transition group-hover:text-primary">
                    {document.title}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] text-muted">
                    Updated {formatRelative(document.updated_at)}
                  </span>
                </span>
                <Badge className={DOCUMENT_TYPE_BADGE[document.type] ?? "bg-gray-100 text-gray-600"}>
                  {DOCUMENT_TYPE_LABELS[document.type] ?? document.type}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
