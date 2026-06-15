"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Download, Image as ImageIcon, Loader2, Save } from "lucide-react";
import GlassButton from "@/components/ui/GlassButton";
import GradientButton from "@/components/ui/GradientButton";
import { useToast } from "@/components/ui/toast";
import { downloadText, safeFileName } from "@/lib/exports/download";
import { buildDrawioDoc, EMPTY_DRAWIO_XML, extractXmlFromContent } from "@/lib/diagrams/drawio-utils";
import type { DrawioCanvasRef } from "./DrawioCanvas";

const DrawioCanvas = dynamic(() => import("./DrawioCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-xs text-muted">
      <Loader2 size={16} className="mr-2 animate-spin" /> Loading draw.io canvas
    </div>
  ),
});

interface DiagramEditorProps {
  initialContent?: string | null;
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

// Strips an SVG wrapper from xmlsvg export to get the raw mxfile XML back.
function extractXmlFromXmlSvg(data: string): string {
  // xmlsvg puts the mxfile XML inside a <content> attribute in the SVG.
  const match = data.match(/content="([^"]+)"/);
  if (match) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  // Fallback: if response is already plain XML
  if (data.trimStart().startsWith("<mxfile") || data.trimStart().startsWith("<mxGraphModel")) {
    return data;
  }
  return EMPTY_DRAWIO_XML;
}

export default function DiagramEditor({
  initialContent,
  title = "diagram",
  documentId,
  onSave,
  saveLabel = "Save to Workspace",
  saveDisabled,
  busy,
  height = 580,
}: DiagramEditorProps) {
  const { toast } = useToast();
  const canvasRef = useRef<DrawioCanvasRef | null>(null);
  const currentXmlRef = useRef<string>(EMPTY_DRAWIO_XML);
  const resolverRef = useRef<((data: string) => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Load the initial diagram once draw.io signals it is ready.
  useEffect(() => {
    if (!ready) return;
    const xml = initialContent ? extractXmlFromContent(initialContent) : EMPTY_DRAWIO_XML;
    currentXmlRef.current = xml;
    if (xml !== EMPTY_DRAWIO_XML) {
      canvasRef.current?.loadXml(xml);
    }
  }, [ready, initialContent]);

  const handleAutoSave = useCallback((data: { xml?: string }) => {
    if (data?.xml) currentXmlRef.current = data.xml;
  }, []);

  const handleExportData = useCallback((data: { data: string }) => {
    if (resolverRef.current) {
      resolverRef.current(data.data);
      resolverRef.current = null;
    }
  }, []);

  // Returns a Promise that resolves with the next export event from draw.io.
  const waitForExport = useCallback((): Promise<string> => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const handleSave = async () => {
    // Try to get the freshest XML via export, fall back to autosaved XML.
    try {
      canvasRef.current?.exportXmlSvg();
      const rawData = await Promise.race([
        waitForExport(),
        new Promise<string>((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000)),
      ]);
      const xml = extractXmlFromXmlSvg(rawData);
      currentXmlRef.current = xml;
      onSave?.(buildDrawioDoc(xml));
    } catch {
      // Timeout: save with the last autosaved XML.
      onSave?.(buildDrawioDoc(currentXmlRef.current));
    }
  };

  const handleExportSvg = async () => {
    setExporting(true);
    try {
      canvasRef.current?.exportSvg();
      const svgData = await Promise.race([
        waitForExport(),
        new Promise<string>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
      ]);
      downloadText(svgData, safeFileName(title, "svg"), "image/svg+xml;charset=utf-8");
      logExport("svg", documentId);
      toast({ title: "SVG exported", variant: "success" });
    } catch {
      toast({ title: "SVG export failed", variant: "error" });
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    setExporting(true);
    try {
      canvasRef.current?.exportPng();
      const pngData = await Promise.race([
        waitForExport(),
        new Promise<string>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
      ]);
      // PNG export returns a base64 data URL — trigger download directly.
      const a = document.createElement("a");
      a.href = pngData;
      a.download = safeFileName(title, "png");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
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
          Drag, draw, and edit freely. Your changes are saved as an editable draw.io diagram.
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

      <div style={{ height }} className="w-full overflow-hidden rounded-b-card-lg">
        <DrawioCanvas
          ref={canvasRef}
          onReady={() => setReady(true)}
          onAutoSave={handleAutoSave}
          onExport={handleExportData}
        />
      </div>
    </div>
  );
}
