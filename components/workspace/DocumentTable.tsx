"use client";

import Link from "next/link";
import { FileText, MoreVertical, Pencil, Trash2 } from "lucide-react";
import DropdownMenu, { DropdownItem } from "@/components/ui/DropdownMenu";
import Badge from "@/components/ui/Badge";
import { DOCUMENT_TYPE_BADGE, DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";
import { formatRelative } from "@/lib/utils/dates";

export interface DocumentListItem {
  id: string;
  title: string;
  type: string;
  version: number;
  updated_at: string;
  created_at: string;
}

interface DocumentTableProps {
  documents: DocumentListItem[];
  onDelete?: (document: DocumentListItem) => void;
  onRename?: (document: DocumentListItem) => void;
}

export default function DocumentTable({ documents, onDelete, onRename }: DocumentTableProps) {
  return (
    <div className="overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
      <table className="w-full text-left text-xs">
        <thead className="bg-softer text-[10.5px] uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-3 font-bold">Document</th>
            <th className="hidden px-3 py-3 font-bold sm:table-cell">Type</th>
            <th className="hidden px-3 py-3 font-bold md:table-cell">Version</th>
            <th className="hidden px-3 py-3 font-bold md:table-cell">Updated</th>
            <th className="w-12 px-3 py-3" />
          </tr>
        </thead>
        <tbody>
          {documents.map((document) => (
            <tr key={document.id} className="group border-t border-line transition hover:bg-softer/50">
              <td className="px-5 py-3">
                <Link href={`/dashboard/workspace-library/documents/${document.id}`} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-soft text-primary">
                    <FileText size={14} />
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-[320px] truncate font-bold text-ink transition group-hover:text-primary">
                      {document.title}
                    </span>
                    <span className="block text-[10.5px] text-muted sm:hidden">
                      {DOCUMENT_TYPE_LABELS[document.type] ?? document.type} v{document.version}
                    </span>
                  </span>
                </Link>
              </td>
              <td className="hidden px-3 py-3 sm:table-cell">
                <Badge className={DOCUMENT_TYPE_BADGE[document.type] ?? "bg-gray-100 text-gray-600"}>
                  {DOCUMENT_TYPE_LABELS[document.type] ?? document.type}
                </Badge>
              </td>
              <td className="hidden px-3 py-3 font-semibold text-muted md:table-cell">v{document.version}</td>
              <td className="hidden px-3 py-3 text-muted md:table-cell">{formatRelative(document.updated_at)}</td>
              <td className="px-3 py-3">
                {onDelete || onRename ? (
                  <DropdownMenu
                    width="w-44"
                    trigger={
                      <button
                        type="button"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:bg-soft hover:text-ink"
                        aria-label="Document actions"
                      >
                        <MoreVertical size={14} />
                      </button>
                    }
                  >
                    <Link href={`/dashboard/workspace-library/documents/${document.id}`}>
                      <DropdownItem>
                        <FileText size={13} />
                        Open
                      </DropdownItem>
                    </Link>
                    {onRename ? (
                      <DropdownItem onClick={() => onRename(document)}>
                        <Pencil size={13} />
                        Rename
                      </DropdownItem>
                    ) : null}
                    {onDelete ? (
                      <DropdownItem onClick={() => onDelete(document)} danger>
                        <Trash2 size={13} />
                        Delete
                      </DropdownItem>
                    ) : null}
                  </DropdownMenu>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
