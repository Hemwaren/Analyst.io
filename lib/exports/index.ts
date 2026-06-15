import { downloadText, safeFileName } from "./download";
import { exportMarkdownToPdf } from "./export-pdf";
import { exportMarkdownToDocx } from "./export-docx";
import { exportMarkdownTableToCsv } from "./export-csv";
import { exportSvgMarkup } from "./export-svg";

export type ExportType = "pdf" | "docx" | "csv" | "svg" | "json" | "markdown";

export interface ExportRequest {
  exportType: ExportType;
  title: string;
  content: string;
  documentId?: string | null;
  // Rendered SVG markup, required only for SVG export.
  svgMarkup?: string | null;
}

export interface ExportOutcome {
  ok: boolean;
  message: string;
}

// Runs a client side export and logs it to the exports table. Unsupported
// combinations return a clear, honest message instead of a fake success.
export async function runExport(request: ExportRequest): Promise<ExportOutcome> {
  const { exportType, title, content } = request;

  try {
    let ok = false;

    if (exportType === "markdown") {
      downloadText(content, safeFileName(title, "md"), "text/markdown;charset=utf-8");
      ok = true;
    } else if (exportType === "json") {
      let pretty = content;
      try {
        pretty = JSON.stringify(JSON.parse(content), null, 2);
      } catch {
        return { ok: false, message: "This document is not valid JSON." };
      }
      downloadText(pretty, safeFileName(title, "json"), "application/json;charset=utf-8");
      ok = true;
    } else if (exportType === "pdf") {
      exportMarkdownToPdf(title, content);
      ok = true;
    } else if (exportType === "docx") {
      await exportMarkdownToDocx(title, content);
      ok = true;
    } else if (exportType === "csv") {
      ok = exportMarkdownTableToCsv(title, content);
      if (!ok) return { ok: false, message: "No table found in this document to export as CSV." };
    } else if (exportType === "svg") {
      ok = exportSvgMarkup(title, request.svgMarkup ?? "");
      if (!ok) return { ok: false, message: "Render the diagram preview first, then export SVG." };
    } else {
      return { ok: false, message: "Export type not available yet." };
    }

    if (ok) {
      // Record the export. Logging failures should not block the download.
      fetch("/api/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exportType, documentId: request.documentId ?? null }),
      }).catch(() => undefined);
      return { ok: true, message: `${exportType.toUpperCase()} exported.` };
    }

    return { ok: false, message: "Export type not available yet." };
  } catch (error) {
    console.error("[export] failed:", error);
    return { ok: false, message: "Export failed. Please try again." };
  }
}
