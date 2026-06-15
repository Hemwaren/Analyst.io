import type { ExcalidrawScene } from "@/lib/types";

// All heavy Excalidraw and Mermaid conversion code is imported lazily inside
// these functions so it only loads in the browser, never during SSR or the
// server build. Call these only from client components.

export interface SceneData {
  elements: unknown[];
  appState?: Record<string, unknown>;
  files?: Record<string, unknown>;
  mermaid?: string;
}

// Converts Mermaid syntax into editable Excalidraw elements. mermaid-to-excalidraw
// supports flowchart, sequence, and class diagrams. Anything else throws, and
// the caller falls back to a seeded text note.
export async function mermaidToExcalidraw(
  mermaid: string
): Promise<{ elements: unknown[]; files: Record<string, unknown> }> {
  const { parseMermaidToExcalidraw } = await import("@excalidraw/mermaid-to-excalidraw");
  const { convertToExcalidrawElements } = await import("@excalidraw/excalidraw");

  const { elements, files } = await parseMermaidToExcalidraw(mermaid);
  const excalidrawElements = convertToExcalidrawElements(elements as never);
  return { elements: excalidrawElements as unknown[], files: (files as Record<string, unknown>) ?? {} };
}

// Builds a single text element so the canvas is never empty when conversion
// of an unsupported diagram type fails.
export async function textNoteElements(text: string): Promise<unknown[]> {
  const { convertToExcalidrawElements } = await import("@excalidraw/excalidraw");
  return convertToExcalidrawElements([
    {
      type: "text",
      x: 80,
      y: 80,
      text,
      fontSize: 16,
    },
  ] as never) as unknown[];
}

export function buildSceneDocument(data: SceneData): string {
  const scene: ExcalidrawScene = {
    kind: "excalidraw-scene",
    version: 1,
    elements: data.elements ?? [],
    appState: sanitizeAppState(data.appState),
    files: data.files ?? {},
    mermaid: data.mermaid,
  };
  return JSON.stringify(scene);
}

// Excalidraw's full appState carries transient UI state (collaborators, cursor,
// etc.) that should not be persisted. Keep only what affects rendering.
function sanitizeAppState(appState?: Record<string, unknown>): Record<string, unknown> {
  if (!appState) return { viewBackgroundColor: "#ffffff" };
  return {
    viewBackgroundColor: appState.viewBackgroundColor ?? "#ffffff",
    gridSize: appState.gridSize ?? null,
  };
}

export function parseSceneDocument(content: string): ExcalidrawScene | null {
  try {
    const parsed = JSON.parse(content) as ExcalidrawScene;
    if (parsed && parsed.kind === "excalidraw-scene" && Array.isArray(parsed.elements)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

// Detects legacy diagram documents that still hold raw Mermaid text.
export function looksLikeMermaid(content: string): boolean {
  const head = content.trimStart().slice(0, 40).toLowerCase();
  return (
    head.startsWith("flowchart") ||
    head.startsWith("graph") ||
    head.startsWith("sequencediagram") ||
    head.startsWith("classdiagram") ||
    head.startsWith("journey") ||
    head.startsWith("erdiagram") ||
    head.startsWith("statediagram")
  );
}

export async function sceneToSvgString(
  elements: unknown[],
  appState: Record<string, unknown>,
  files: Record<string, unknown>
): Promise<string> {
  const { exportToSvg } = await import("@excalidraw/excalidraw");
  const svg = await exportToSvg({
    elements: elements as never,
    appState: { ...appState, exportBackground: true, exportWithDarkMode: false } as never,
    files: (files as never) ?? null,
  });
  return svg.outerHTML;
}

export async function sceneToPngBlob(
  elements: unknown[],
  appState: Record<string, unknown>,
  files: Record<string, unknown>
): Promise<Blob> {
  const { exportToBlob } = await import("@excalidraw/excalidraw");
  return exportToBlob({
    elements: elements as never,
    appState: { ...appState, exportBackground: true, exportWithDarkMode: false } as never,
    files: (files as never) ?? null,
    mimeType: "image/png",
    quality: 1,
  });
}
