import type { DrawioDoc } from "@/lib/types";

export const EMPTY_DRAWIO_XML =
  `<mxfile><diagram name="Page-1" id="page-1">` +
  `<mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0">` +
  `<root><mxCell id="0"/><mxCell id="1" parent="0"/></root>` +
  `</mxGraphModel></diagram></mxfile>`;

export function buildDrawioDoc(xml: string): string {
  const doc: DrawioDoc = { kind: "drawio-xml", version: 1, xml };
  return JSON.stringify(doc);
}

export function parseDrawioDoc(content: string): DrawioDoc | null {
  try {
    const parsed = JSON.parse(content) as DrawioDoc;
    if (parsed?.kind === "drawio-xml" && typeof parsed.xml === "string") {
      return parsed;
    }
    return null;
  } catch {
    if (looksLikeDrawioXml(content)) {
      return { kind: "drawio-xml", version: 1, xml: content };
    }
    return null;
  }
}

export function looksLikeDrawioXml(content: string): boolean {
  const head = content.trimStart().slice(0, 60);
  return head.startsWith("<mxfile") || head.startsWith("<mxGraphModel");
}

// Extracts the raw XML string from a stored value (JSON wrapper or raw XML).
export function extractXmlFromContent(content: string): string {
  const doc = parseDrawioDoc(content);
  return doc ? doc.xml : EMPTY_DRAWIO_XML;
}
