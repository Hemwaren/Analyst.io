"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { DrawIoEmbed } from "react-drawio";
import type { DrawIoEmbedRef } from "react-drawio";

export interface DrawioCanvasRef {
  loadXml: (xml: string) => void;
  exportXmlSvg: () => void;
  exportPng: () => void;
  exportSvg: () => void;
}

interface DrawioCanvasProps {
  onReady?: () => void;
  onAutoSave?: (data: { xml?: string }) => void;
  onExport?: (data: { data: string }) => void;
}

// Thin wrapper around DrawIoEmbed. Must only be imported through
// next/dynamic with ssr:false — draw.io uses an iframe that needs the browser.
const DrawioCanvas = forwardRef<DrawioCanvasRef, DrawioCanvasProps>(
  ({ onReady, onAutoSave, onExport }, ref) => {
    const embedRef = useRef<DrawIoEmbedRef | null>(null);

    useImperativeHandle(ref, () => ({
      loadXml: (xml: string) => embedRef.current?.load({ xml }),
      exportXmlSvg: () => embedRef.current?.exportDiagram({ format: "xmlsvg" }),
      exportPng: () => embedRef.current?.exportDiagram({ format: "png" }),
      exportSvg: () => embedRef.current?.exportDiagram({ format: "svg" }),
    }));

    return (
      <DrawIoEmbed
        ref={embedRef}
        autosave
        onAutoSave={onAutoSave}
        onExport={onExport}
        onLoad={onReady}
        urlParameters={{
          ui: "kennedy",
          spin: false,
          libraries: true,
          saveAndExit: false,
          noSaveBtn: true,
          noExitBtn: true,
        }}
      />
    );
  }
);

DrawioCanvas.displayName = "DrawioCanvas";
export default DrawioCanvas;
