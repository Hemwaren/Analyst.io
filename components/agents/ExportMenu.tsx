"use client";

import { useState } from "react";
import { Download, FileCode, FileSpreadsheet, FileText, FileType, Loader2 } from "lucide-react";
import DropdownMenu, { DropdownItem } from "@/components/ui/DropdownMenu";
import GlassButton from "@/components/ui/GlassButton";
import { useToast } from "@/components/ui/toast";
import { runExport, type ExportType } from "@/lib/exports";

interface ExportMenuProps {
  title: string;
  content: string;
  documentId?: string | null;
  documentType?: string;
  svgMarkup?: string | null;
  size?: "sm" | "md";
}

// Offers the export formats that make sense for the document type.
export default function ExportMenu({
  title,
  content,
  documentId,
  documentType = "note",
  svgMarkup,
  size = "sm",
}: ExportMenuProps) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleExport = async (exportType: ExportType) => {
    if (!content.trim()) {
      toast({ title: "Nothing to export", description: "Generate or open a document first.", variant: "error" });
      return;
    }
    setBusy(true);
    const outcome = await runExport({
      exportType,
      title: title || "Analyst.io document",
      content,
      documentId,
      svgMarkup,
    });
    setBusy(false);
    toast({
      title: outcome.ok ? "Export complete" : "Export not available",
      description: outcome.message,
      variant: outcome.ok ? "success" : "error",
    });
  };

  const isMarkdownLike = !["slides", "datalens"].includes(documentType) || documentType === "datalens";
  const isJson = documentType === "slides";
  const isDiagram = documentType === "diagram";
  const isRtm = documentType === "rtm";

  return (
    <DropdownMenu
      width="w-56"
      trigger={
        <GlassButton size={size} disabled={busy}>
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
          Export
        </GlassButton>
      }
    >
      {isJson ? (
        <DropdownItem onClick={() => handleExport("json")}>
          <FileCode size={14} />
          JSON deck structure
        </DropdownItem>
      ) : null}
      {isMarkdownLike && !isJson ? (
        <>
          <DropdownItem onClick={() => handleExport("pdf")}>
            <FileType size={14} />
            PDF document
          </DropdownItem>
          <DropdownItem onClick={() => handleExport("docx")}>
            <FileText size={14} />
            DOCX document
          </DropdownItem>
        </>
      ) : null}
      {isRtm ? (
        <DropdownItem onClick={() => handleExport("csv")}>
          <FileSpreadsheet size={14} />
          CSV matrix
        </DropdownItem>
      ) : null}
      {isDiagram ? (
        <DropdownItem onClick={() => handleExport("svg")}>
          <FileCode size={14} />
          SVG diagram
        </DropdownItem>
      ) : null}
      <DropdownItem onClick={() => handleExport("markdown")}>
        <FileText size={14} />
        Markdown source
      </DropdownItem>
    </DropdownMenu>
  );
}
