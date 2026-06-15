import { extractFirstTable } from "./markdown-utils";
import { downloadText, safeFileName } from "./download";

function escapeCsvCell(cell: string): string {
  if (/[",\n]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

// Exports the first Markdown table in the content (for example an RTM) as CSV.
// Returns false when the document contains no table.
export function exportMarkdownTableToCsv(title: string, markdown: string): boolean {
  const table = extractFirstTable(markdown);
  if (!table || table.headers.length === 0) return false;

  const lines = [
    table.headers.map(escapeCsvCell).join(","),
    ...table.rows.map((row) =>
      table.headers.map((_, cellIndex) => escapeCsvCell(row[cellIndex] ?? "")).join(",")
    ),
  ];

  downloadText(`﻿${lines.join("\r\n")}`, safeFileName(title, "csv"), "text/csv;charset=utf-8");
  return true;
}
