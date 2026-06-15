// Browser file download helper used by all client side exporters.

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadText(text: string, fileName: string, mimeType = "text/plain;charset=utf-8"): void {
  downloadBlob(new Blob([text], { type: mimeType }), fileName);
}

export function safeFileName(title: string, extension: string): string {
  const base = title
    .trim()
    .replace(/[^a-zA-Z0-9-_ ]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${base || "analyst-io-document"}.${extension}`;
}
