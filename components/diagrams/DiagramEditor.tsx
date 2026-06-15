"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Download, Image as ImageIcon, Loader2, Save } from "lucide-react";
import GlassButton from "@/components/ui/GlassButton";
import GradientButton from "@/components/ui/GradientButton";
import { useToast } from "@/components/ui/toast";
import { downloadBlob, downloadText, safeFileName } from "@/lib/exports/download";
import {
  buildSceneDocument,
  mermaidToExcalidraw,
  sceneToPngBlob,
  sceneToSvgString,
  textNoteElements,
} from "@/lib/diagrams/excalidraw-utils";
import type { ExcalidrawApi } from "./ExcalidrawCanvas";
import type { ExcalidrawScene } from "@/lib/types";

const ExcalidrawCanvas = dynamic(() => import("./ExcalidrawCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-xs text-muted">
      <Loader2 size={16} className="mr-2 animate-spin" /> Loading canvas
    </div>
  ),
});

interface DiagramEditorProps {
  initialScene?: ExcalidrawScene | null;
  seedMermaid?: string | null;
  title?: string;
  documentId?: string | null;
  onSave?: (content: string) => void;
  saveLabel?: string;
  saveDisabled?: boolean;
  busy?: boolean;
  height?: number;
}

function logExport(exportType: string, documentId?: string | null) {
  fetch("/api/exports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exportType, documentId: documentId ?? null }),
  }).catch(() => undefined);
}

export default function DiagramEditor({
  initialScene,
  seedMermaid,
  title = "diagram",
  documentId,
  onSave,
  saveLabel = "Save to Workspace",
  saveDisabled,
  busy,
  height = 560,
}: DiagramEditorProps) {
  const { toast } = useToast();
  const apiRef = useRef<ExcalidrawApi | null>(null);
  const [ready, setReady] = useState(false);
  const [startElements, setStartElements] = useState<unknown[]>([]);
  const [startAppState, setStartAppState] = useState<Record<string, unknown>>({});
  const [startFiles, setStartFiles] = useState<Record<string, unknown>>({});
  const [exporting, setExporting] = useState(false);
  const mermaidRef = useRef<string | undefined>(seedMermaid ?? initialScene?.mermaid ?? undefined);

  // Resolve the starting scene once: an existing saved scene, a freshly
  // generated Mermaid diagram converted to editable shapes, or a blank canvas.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setReady(false);
      try {
        if (initialScene) {
          setStartElements(initialScene.elements ?? []);
          setStartAppState(initialScene.appState ?? {});
          setStartFiles(initialScene.files ?? {});
        } else if (seedMermaid && seedMermaid.trim()) {
          try {
            const { elements, files } = await mermaidToExcalidraw(seedMermaid);
            if (cancelled) return;
            setStartElements(elements);
            setStartFiles(files);
          } catch {
            // Unsupported diagram type (for example a journey). Seed the source
            // as a text note so the canvas opens and stays fully editable.
            const note = await textNoteElements(seedMermaid);
            if (cancelled) return;
            setStartElements(note);
          }
        } else {
          setStartElements([]);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const readScene = useCallback(() => {
    const api = apiRef.current;
    if (!api) return null;
    return {
      elements: [...api.getSceneElements()],
      appState: api.getAppState(),
      files: api.getFiles(),
    };
  }, []);

  const handleSave = () => {
    const scene = readScene();
    if (!scene) {
      toast({ title: "Canvas is still loading", variant: "error" });
      return;
    }
    const content = buildSceneDocument({ ...scene, mermaid: mermaidRef.current });
    onSave?.(content);
  };

  const handleExportSvg = async () => {
    const scene = readScene();
    if (!scene) return;
    setExporting(true);
    try {
      const svg = await sceneToSvgString(scene.elements, scene.appState, scene.files);
      downloadText(svg, safeFileName(title, "svg"), "image/svg+xml;charset=utf-8");
      logExport("svg", documentId);
      toast({ title: "SVG exported", variant: "success" });
    } catch {
      toast({ title: "SVG export failed", variant: "error" });
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    const scene = readScene();
    if (!scene) return;
    setExporting(true);
    try {
      const blob = await sceneToPngBlob(scene.elements, scene.appState, scene.files);
      downloadBlob(blob, safeFileName(title, "png"));
      logExport("png", documentId);
      toast({ title: "PNG exported", variant: "success" });
    } catch {
      toast({ title: "PNG export failed", variant: "error" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <p className="text-[11px] font-medium text-muted">
          Drag, draw, and edit freely. Your changes are saved as an editable canvas.
        </p>
        <div className="flex flex-wrap gap-2">
          <GlassButton size="sm" onClick={handleExportSvg} disabled={!ready || exporting}>
            <Download size={13} />
            SVG
          </GlassButton>
          <GlassButton size="sm" onClick={handleExportPng} disabled={!ready || exporting}>
            <ImageIcon size={13} />
            PNG
          </GlassButton>
          {onSave ? (
            <GradientButton size="sm" onClick={handleSave} disabled={!ready || saveDisabled} loading={busy}>
              <Save size={13} />
              {saveLabel}
            </GradientButton>
          ) : null}
        </div>
      </div>

      <div style={{ height }} className="excalidraw-host w-full overflow-hidden rounded-b-card-lg">
        {ready ? (
          <ExcalidrawCanvas
            initialElements={startElements}
            initialAppState={startAppState}
            initialFiles={startFiles}
            onApi={(api) => {
              apiRef.current = api;
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted">
            <Loader2 size={16} className="mr-2 animate-spin" /> Preparing canvas
          </div>
        )}
      </div>
    </div>
  );
}
