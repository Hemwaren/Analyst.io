import { jsPDF } from "jspdf";
import { parseMarkdownBlocks } from "./markdown-utils";
import { downloadBlob, safeFileName } from "./download";

const PAGE_MARGIN = 18;
const INK: [number, number, number] = [26, 26, 46];
const PURPLE: [number, number, number] = [109, 40, 217];
const MUTED: [number, number, number] = [107, 114, 128];
const LINE: [number, number, number] = [229, 231, 235];

// Renders a Markdown document to a clean, paginated PDF.
export function exportMarkdownToPdf(title: string, markdown: string): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  let cursorY = PAGE_MARGIN;

  const ensureSpace = (needed: number) => {
    if (cursorY + needed > pageHeight - PAGE_MARGIN) {
      doc.addPage();
      cursorY = PAGE_MARGIN;
    }
  };

  // Title block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...INK);
  const titleLines = doc.splitTextToSize(title, contentWidth) as string[];
  doc.text(titleLines, PAGE_MARGIN, cursorY + 6);
  cursorY += 6 + titleLines.length * 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `Generated with Analyst.io on ${new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    PAGE_MARGIN,
    cursorY
  );
  cursorY += 4;
  doc.setDrawColor(...PURPLE);
  doc.setLineWidth(0.6);
  doc.line(PAGE_MARGIN, cursorY, pageWidth - PAGE_MARGIN, cursorY);
  cursorY += 8;

  const blocks = parseMarkdownBlocks(markdown);

  for (const block of blocks) {
    if (block.kind === "heading") {
      const size = block.level <= 1 ? 15 : block.level === 2 ? 13 : 11;
      ensureSpace(size * 0.6 + 8);
      cursorY += 3;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(size);
      doc.setTextColor(...(block.level <= 2 ? PURPLE : INK));
      const lines = doc.splitTextToSize(block.text, contentWidth) as string[];
      doc.text(lines, PAGE_MARGIN, cursorY);
      cursorY += lines.length * (size * 0.45) + 3;
      continue;
    }

    if (block.kind === "paragraph" || block.kind === "code") {
      doc.setFont(block.kind === "code" ? "courier" : "helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(55, 65, 81);
      const lines = doc.splitTextToSize(block.text, contentWidth) as string[];
      for (const line of lines) {
        ensureSpace(5.4);
        doc.text(line, PAGE_MARGIN, cursorY);
        cursorY += 5;
      }
      cursorY += 2;
      continue;
    }

    if (block.kind === "bullet") {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(55, 65, 81);
      const marker = block.ordered ? `${block.index ?? 1}.` : "•";
      const lines = doc.splitTextToSize(block.text, contentWidth - 8) as string[];
      ensureSpace(5.4);
      doc.text(marker, PAGE_MARGIN + 2, cursorY);
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        ensureSpace(5.4);
        doc.text(lines[lineIndex], PAGE_MARGIN + 8, cursorY);
        cursorY += 5;
      }
      cursorY += 0.5;
      continue;
    }

    if (block.kind === "table") {
      const columnCount = Math.max(block.headers.length, 1);
      const columnWidth = contentWidth / columnCount;
      const drawRow = (cells: string[], isHeader: boolean) => {
        doc.setFont("helvetica", isHeader ? "bold" : "normal");
        doc.setFontSize(8.2);
        doc.setTextColor(...(isHeader ? PURPLE : INK));
        const wrapped = cells.map(
          (cell) => doc.splitTextToSize(cell || " ", columnWidth - 4) as string[]
        );
        const rowHeight = Math.max(...wrapped.map((lines) => lines.length)) * 3.8 + 3;
        ensureSpace(rowHeight + 2);
        if (isHeader) {
          doc.setFillColor(245, 243, 255);
          doc.rect(PAGE_MARGIN, cursorY - 3, contentWidth, rowHeight, "F");
        }
        wrapped.forEach((lines, cellIndex) => {
          doc.text(lines, PAGE_MARGIN + cellIndex * columnWidth + 2, cursorY);
        });
        cursorY += rowHeight;
        doc.setDrawColor(...LINE);
        doc.setLineWidth(0.2);
        doc.line(PAGE_MARGIN, cursorY - 2, pageWidth - PAGE_MARGIN, cursorY - 2);
      };

      cursorY += 2;
      drawRow(block.headers, true);
      for (const row of block.rows) drawRow(row, false);
      cursorY += 3;
      continue;
    }

    if (block.kind === "rule") {
      ensureSpace(6);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.3);
      doc.line(PAGE_MARGIN, cursorY, pageWidth - PAGE_MARGIN, cursorY);
      cursorY += 5;
    }
  }

  // Footer page numbers
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Analyst.io  |  Page ${page} of ${pageCount}`, pageWidth / 2, pageHeight - 8, {
      align: "center",
    });
  }

  downloadBlob(doc.output("blob"), safeFileName(title, "pdf"));
}
