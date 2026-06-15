// Lightweight Markdown parsing helpers shared by the PDF, DOCX, and CSV
// exporters. These handle the structures our agents actually emit:
// headings, paragraphs, bullet and numbered lists, checklists, and tables.

export type MarkdownBlock =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "bullet"; text: string; ordered: boolean; index?: number }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "code"; text: string }
  | { kind: "rule" };

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .trim();
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => stripInlineMarkdown(cell.trim()));
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?\s*:?-{3,}/.test(line) && line.includes("-");
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ kind: "code", text: codeLines.join("\n") });
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        kind: "heading",
        level: headingMatch[1].length,
        text: stripInlineMarkdown(headingMatch[2]),
      });
      index += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ kind: "rule" });
      index += 1;
      continue;
    }

    // Table
    if (trimmed.startsWith("|") && index + 1 < lines.length && isTableSeparator(lines[index + 1])) {
      const headers = parseTableRow(trimmed);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        rows.push(parseTableRow(lines[index]));
        index += 1;
      }
      blocks.push({ kind: "table", headers, rows });
      continue;
    }

    // Bullets and numbered items, including checklists
    const bulletMatch = trimmed.match(/^[-*+]\s+(?:\[[ xX]\]\s+)?(.*)$/);
    if (bulletMatch) {
      blocks.push({ kind: "bullet", text: stripInlineMarkdown(bulletMatch[1]), ordered: false });
      index += 1;
      continue;
    }
    const orderedMatch = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
    if (orderedMatch) {
      blocks.push({
        kind: "bullet",
        text: stripInlineMarkdown(orderedMatch[2]),
        ordered: true,
        index: Number(orderedMatch[1]),
      });
      index += 1;
      continue;
    }

    // Paragraph: merge consecutive plain lines
    const paragraphLines = [trimmed];
    index += 1;
    while (index < lines.length) {
      const next = lines[index].trim();
      if (
        !next ||
        next.startsWith("#") ||
        next.startsWith("|") ||
        next.startsWith("```") ||
        /^[-*+]\s/.test(next) ||
        /^\d+[\.\)]\s/.test(next)
      ) {
        break;
      }
      paragraphLines.push(next);
      index += 1;
    }
    blocks.push({ kind: "paragraph", text: stripInlineMarkdown(paragraphLines.join(" ")) });
  }

  return blocks;
}

// Returns the first Markdown table found in the content, or null.
export function extractFirstTable(markdown: string): { headers: string[]; rows: string[][] } | null {
  const blocks = parseMarkdownBlocks(markdown);
  const table = blocks.find((block) => block.kind === "table");
  return table && table.kind === "table" ? { headers: table.headers, rows: table.rows } : null;
}
