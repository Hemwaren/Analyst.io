"use client";

import { useEffect } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

// Minimal surface of the Excalidraw imperative API we rely on. Declared
// locally so we do not depend on the package's internal type entry points.
export interface ExcalidrawApi {
  getSceneElements: () => readonly unknown[];
  getAppState: () => Record<string, unknown>;
  getFiles: () => Record<string, unknown>;
  updateScene: (scene: { elements?: unknown[]; appState?: Record<string, unknown> }) => void;
  scrollToContent: (target?: unknown, opts?: unknown) => void;
}

interface ExcalidrawCanvasProps {
  initialElements?: unknown[];
  initialAppState?: Record<string, unknown>;
  initialFiles?: Record<string, unknown>;
  viewModeEnabled?: boolean;
  onApi?: (api: ExcalidrawApi) => void;
  onChange?: () => void;
}

// Thin wrapper around the Excalidraw editor. This module must only ever be
// imported through next/dynamic with ssr:false, because Excalidraw touches
// browser-only APIs during module evaluation.
export default function ExcalidrawCanvas({
  initialElements,
  initialAppState,
  initialFiles,
  viewModeEnabled,
  onApi,
  onChange,
}: ExcalidrawCanvasProps) {
  useEffect(() => {
    // Excalidraw loads its fonts and icons from this path. Point it at the
    // matching CDN build so self-hosting needs no asset copy step.
    const w = window as unknown as { EXCALIDRAW_ASSET_PATH?: string };
    if (!w.EXCALIDRAW_ASSET_PATH) {
      w.EXCALIDRAW_ASSET_PATH = "https://unpkg.com/@excalidraw/excalidraw@0.18.1/dist/prod/";
    }
  }, []);

  return (
    <Excalidraw
      initialData={{
        elements: (initialElements as never) ?? [],
        appState: { viewBackgroundColor: "#ffffff", ...(initialAppState ?? {}) } as never,
        files: (initialFiles as never) ?? undefined,
        scrollToContent: true,
      }}
      viewModeEnabled={viewModeEnabled}
      excalidrawAPI={(api: unknown) => onApi?.(api as ExcalidrawApi)}
      onChange={() => onChange?.()}
    />
  );
}
