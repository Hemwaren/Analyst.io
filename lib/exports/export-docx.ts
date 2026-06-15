import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { parseMarkdownBlocks } from "./markdown-utils";
import { downloadBlob, safeFileName } from "./download";

const HEADING_LEVELS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
] as const;

// Renders a Markdown document to a structured DOCX file.
export async function exportMarkdownToDocx(title: string, markdown: string): Promise<void> {
  const blocks = parseMarkdownBlocks(markdown);
  const children: (Paragraph | Table)[] = [];

  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: title, color: "1A1A2E", bold: true })],
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated with Analyst.io on ${new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}`,
          color: "6B7280",
          size: 18,
        }),
      ],
      spacing: { after: 240 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 8, color: "6D28D9" },
      },
    })
  );

  for (const block of blocks) {
    if (block.kind === "heading") {
      children.push(
        new Paragraph({
          heading: HEADING_LEVELS[Math.min(block.level, 6) - 1],
          children: [
            new TextRun({
              text: block.text,
              color: block.level <= 2 ? "6D28D9" : "1A1A2E",
              bold: true,
            }),
          ],
          spacing: { before: 240, after: 120 },
        })
      );
      continue;
    }

    if (block.kind === "paragraph") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: block.text, size: 21, color: "374151" })],
          spacing: { after: 120 },
        })
      );
      continue;
    }

    if (block.kind === "code") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: block.text, font: "Consolas", size: 18, color: "1F2937" })],
          shading: { fill: "F5F3FF" },
          spacing: { after: 120 },
        })
      );
      continue;
    }

    if (block.kind === "bullet") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: block.text, size: 21, color: "374151" })],
          bullet: block.ordered ? undefined : { level: 0 },
          numbering: block.ordered ? { reference: "ordered-list", level: 0 } : undefined,
          spacing: { after: 60 },
        })
      );
      continue;
    }

    if (block.kind === "table") {
      const makeCell = (text: string, isHeader: boolean) =>
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: text || " ",
                  bold: isHeader,
                  size: 19,
                  color: isHeader ? "4C1D95" : "374151",
                }),
              ],
            }),
          ],
          shading: isHeader ? { fill: "EDE9FE" } : undefined,
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
        });

      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: block.headers.map((header) => makeCell(header, true)) }),
            ...block.rows.map(
              (row) =>
                new TableRow({
                  children: block.headers.map((_, cellIndex) => makeCell(row[cellIndex] ?? "", false)),
                })
            ),
          ],
        }),
        new Paragraph({ children: [], spacing: { after: 120 } })
      );
      continue;
    }

    if (block.kind === "rule") {
      children.push(
        new Paragraph({
          children: [],
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "E5E7EB" } },
          spacing: { after: 160 },
        })
      );
    }
  }

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "ordered-list",
          levels: [
            {
              level: 0,
              format: "decimal",
              text: "%1.",
              alignment: AlignmentType.START,
            },
          ],
        },
      ],
    },
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 21 },
        },
      },
    },
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, safeFileName(title, "docx"));
}
