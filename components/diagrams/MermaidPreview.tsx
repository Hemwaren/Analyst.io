"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

interface MermaidPreviewProps {
  code: string;
  onRendered?: (svgMarkup: string) => void;
}

let mermaidInitialized = false;
let renderCounter = 0;

// Renders Mermaid code to inline SVG with graceful syntax error handling.
export default function MermaidPreview({ code, onRendered }: MermaidPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const render = async () => {
      if (!code.trim()) return;
      setRendering(true);
      setError(null);
      try {
        const mermaid = (await import("mermaid")).default;
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "base",
            fontFamily: "Plus Jakarta Sans, ui-sans-serif, sans-serif",
            themeVariables: {
              primaryColor: "#EDE9FE",
              primaryTextColor: "#1A1A2E",
              primaryBorderColor: "#7C3AED",
              lineColor: "#6D28D9",
              secondaryColor: "#F5F3FF",
              tertiaryColor: "#FFFFFF",
              fontSize: "14px",
            },
          });
          mermaidInitialized = true;
        }

        renderCounter += 1;
        const { svg } = await mermaid.render(`analyst-diagram-${renderCounter}`, code);
        if (cancelled) return;
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          const svgElement = containerRef.current.querySelector("svg");
          if (svgElement) {
            svgElement.style.maxWidth = "100%";
            svgElement.style.height = "auto";
          }
        }
        onRendered?.(svg);
      } catch (renderError) {
        if (!cancelled) {
          setError(
            renderError instanceof Error
              ? renderError.message.split("\n")[0]
              : "The diagram syntax could not be rendered."
          );
          if (containerRef.current) containerRef.current.innerHTML = "";
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [code, onRendered]);

  if (!code.trim()) return null;

  return (
    <div className="rounded-card border border-line bg-white p-4">
      {rendering ? (
        <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted">
          <Loader2 size={14} className="animate-spin" />
          Rendering diagram
        </div>
      ) : null}
      {error ? (
        <div className="rounded-card border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
            <AlertTriangle size={13} />
            Diagram syntax error
          </p>
          <p className="mt-1 text-[11px] text-amber-700">{error}</p>
          <p className="mt-1 text-[11px] text-amber-600">
            Regenerate the diagram or edit the Mermaid code manually.
          </p>
        </div>
      ) : null}
      <div ref={containerRef} className="flex justify-center overflow-x-auto" />
    </div>
  );
}
