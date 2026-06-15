import { downloadText, safeFileName } from "./download";

// Exports a rendered Mermaid SVG element. The diagram page passes the SVG
// markup it already rendered in the preview.
export function exportSvgMarkup(title: string, svgMarkup: string): boolean {
  if (!svgMarkup || !svgMarkup.includes("<svg")) return false;
  const withHeader = svgMarkup.startsWith("<?xml")
    ? svgMarkup
    : `<?xml version="1.0" encoding="UTF-8"?>\n${svgMarkup}`;
  downloadText(withHeader, safeFileName(title, "svg"), "image/svg+xml;charset=utf-8");
  return true;
}
