import { jsPDF } from "jspdf";
import type { EditableDeck, EditableSlide, SlideElement } from "@/lib/types";
import { SLIDE_REF_HEIGHT, SLIDE_REF_WIDTH } from "./deck";

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || "#000000").replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const pctX = (x: number) => (x / 100) * SLIDE_REF_WIDTH;
const pctY = (y: number) => (y / 100) * SLIDE_REF_HEIGHT;

function drawShape(doc: jsPDF, element: SlideElement) {
  const [r, g, b] = hexToRgb(element.fill ?? "#e5e7eb");
  doc.setFillColor(r, g, b);
  const x = pctX(element.x);
  const y = pctY(element.y);
  const w = pctX(element.w);
  const h = pctY(element.h);
  if (element.shape === "ellipse") {
    doc.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, "F");
  } else if (element.shape === "line") {
    doc.setDrawColor(r, g, b);
    doc.setLineWidth(Math.max(1, h));
    doc.line(x, y + h / 2, x + w, y + h / 2);
  } else {
    doc.rect(x, y, w, h, "F");
  }
}

function drawText(doc: jsPDF, element: SlideElement, text: string) {
  if (!text.trim()) return;
  const [r, g, b] = hexToRgb(element.color ?? "#1f1937");
  doc.setTextColor(r, g, b);
  doc.setFont("helvetica", (element.fontWeight ?? 400) >= 600 ? "bold" : "normal");
  doc.setFontSize(element.fontSize ?? 18);

  const x = pctX(element.x);
  const y = pctY(element.y);
  const w = pctX(element.w);
  const align = element.align ?? "left";
  const lines = doc.splitTextToSize(text, w) as string[];
  const anchorX = align === "center" ? x + w / 2 : align === "right" ? x + w : x;
  doc.text(lines, anchorX, y + (element.fontSize ?? 18), { baseline: "top", align });
}

function drawBullets(doc: jsPDF, element: SlideElement) {
  const [r, g, b] = hexToRgb(element.color ?? "#1f1937");
  doc.setTextColor(r, g, b);
  doc.setFont("helvetica", "normal");
  const size = element.fontSize ?? 18;
  doc.setFontSize(size);
  const x = pctX(element.x);
  const w = pctX(element.w);
  let y = pctY(element.y) + size;
  const lineGap = size * 1.5;
  for (const bullet of element.bullets ?? []) {
    const lines = doc.splitTextToSize(`•  ${bullet}`, w) as string[];
    doc.text(lines, x, y, { baseline: "top" });
    y += lineGap * lines.length;
  }
}

function renderSlide(doc: jsPDF, slide: EditableSlide, background: string) {
  const [r, g, b] = hexToRgb(slide.background ?? background);
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, SLIDE_REF_WIDTH, SLIDE_REF_HEIGHT, "F");

  for (const element of slide.elements) {
    if (element.type === "shape") drawShape(doc, element);
    else if (element.type === "bullets") drawBullets(doc, element);
    else if (element.type === "image" || element.type === "image-placeholder") {
      const [pr, pg, pb] = hexToRgb("#ede9fe");
      doc.setFillColor(pr, pg, pb);
      doc.rect(pctX(element.x), pctY(element.y), pctX(element.w), pctY(element.h), "F");
    } else drawText(doc, element, element.text ?? "");
  }
}

// Renders the deck to a multi-page landscape PDF, one slide per page, drawn
// directly from the slide model so it is crisp vector output.
export function exportDeckToPdf(deck: EditableDeck): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: [SLIDE_REF_WIDTH, SLIDE_REF_HEIGHT],
  });

  deck.slides.forEach((slide, index) => {
    if (index > 0) doc.addPage([SLIDE_REF_WIDTH, SLIDE_REF_HEIGHT], "landscape");
    renderSlide(doc, slide, deck.theme.background);
  });

  const name = (deck.title || "deck").replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/\s+/g, "-").slice(0, 80);
  doc.save(`${name || "analyst-io-deck"}.pdf`);
}
