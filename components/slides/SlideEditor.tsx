"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  FileDown,
  Minus,
  Plus,
  Save,
  Square,
  Trash2,
  Type,
} from "lucide-react";
import GlassButton from "@/components/ui/GlassButton";
import GradientButton from "@/components/ui/GradientButton";
import { useToast } from "@/components/ui/toast";
import {
  SLIDE_ASPECT,
  SLIDE_REF_HEIGHT,
  blankSlide,
  genId,
  serializeDeck,
} from "@/lib/slides/deck";
import { exportDeckToPdf } from "@/lib/slides/export-slides-pdf";
import type { EditableDeck, EditableSlide, SlideElement } from "@/lib/types";

interface SlideEditorProps {
  initialDeck: EditableDeck;
  title?: string;
  documentId?: string | null;
  onSave?: (content: string) => void;
  saveLabel?: string;
  busy?: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export default function SlideEditor({
  initialDeck,
  documentId,
  onSave,
  saveLabel = "Save to Workspace",
  busy,
}: SlideEditorProps) {
  const { toast } = useToast();
  const [deck, setDeck] = useState<EditableDeck>(initialDeck);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const canvasRef = useRef<HTMLDivElement>(null);

  const activeSlide = deck.slides[activeIndex] ?? deck.slides[0];
  const selected = activeSlide?.elements.find((element) => element.id === selectedId) ?? null;

  // Measure the canvas so reference font sizes scale to the rendered size.
  useEffect(() => {
    const node = canvasRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height ?? SLIDE_REF_HEIGHT;
      setScale(height / SLIDE_REF_HEIGHT);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function mutateSlide(index: number, updater: (slide: EditableSlide) => EditableSlide) {
    setDeck((prev) => ({
      ...prev,
      slides: prev.slides.map((slide, i) => (i === index ? updater(slide) : slide)),
    }));
  }

  function patchElement(id: string, patch: Partial<SlideElement>) {
    mutateSlide(activeIndex, (slide) => ({
      ...slide,
      elements: slide.elements.map((element) => (element.id === id ? { ...element, ...patch } : element)),
    }));
  }

  function beginDrag(event: React.PointerEvent, id: string, mode: "move" | "resize") {
    if (editingId) return;
    event.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    const element = activeSlide.elements.find((item) => item.id === id);
    if (!rect || !element) return;
    const orig = { x: element.x, y: element.y, w: element.w, h: element.h };
    const start = { x: event.clientX, y: event.clientY };
    const slideIndex = activeIndex;

    const move = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - start.x) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - start.y) / rect.height) * 100;
      setDeck((prev) => ({
        ...prev,
        slides: prev.slides.map((slide, i) => {
          if (i !== slideIndex) return slide;
          return {
            ...slide,
            elements: slide.elements.map((item) => {
              if (item.id !== id) return item;
              if (mode === "move") {
                return {
                  ...item,
                  x: clamp(orig.x + dxPct, 0, 100 - orig.w),
                  y: clamp(orig.y + dyPct, 0, 100 - orig.h),
                };
              }
              return {
                ...item,
                w: clamp(orig.w + dxPct, 4, 100 - orig.x),
                h: clamp(orig.h + dyPct, 3, 100 - orig.y),
              };
            }),
          };
        }),
      }));
    };

    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function addText() {
    const element: SlideElement = {
      id: genId(),
      type: "text",
      x: 30,
      y: 42,
      w: 40,
      h: 12,
      text: "New text",
      fontSize: 20,
      color: deck.theme.text,
      align: "left",
    };
    mutateSlide(activeIndex, (slide) => ({ ...slide, elements: [...slide.elements, element] }));
    setSelectedId(element.id);
  }

  function addShape() {
    const element: SlideElement = {
      id: genId(),
      type: "shape",
      shape: "rect",
      x: 35,
      y: 40,
      w: 30,
      h: 18,
      fill: deck.theme.accent,
    };
    mutateSlide(activeIndex, (slide) => ({ ...slide, elements: [...slide.elements, element] }));
    setSelectedId(element.id);
  }

  function deleteSelected() {
    if (!selectedId) return;
    mutateSlide(activeIndex, (slide) => ({
      ...slide,
      elements: slide.elements.filter((element) => element.id !== selectedId),
    }));
    setSelectedId(null);
  }

  function addSlide() {
    setDeck((prev) => ({ ...prev, slides: [...prev.slides, blankSlide(prev.theme)] }));
    setActiveIndex(deck.slides.length);
    setSelectedId(null);
  }

  function duplicateSlide() {
    const copy: EditableSlide = {
      ...activeSlide,
      id: genId("slide"),
      elements: activeSlide.elements.map((element) => ({ ...element, id: genId() })),
    };
    setDeck((prev) => ({
      ...prev,
      slides: [...prev.slides.slice(0, activeIndex + 1), copy, ...prev.slides.slice(activeIndex + 1)],
    }));
    setActiveIndex(activeIndex + 1);
  }

  function deleteSlide() {
    if (deck.slides.length <= 1) {
      toast({ title: "A deck needs at least one slide", variant: "error" });
      return;
    }
    setDeck((prev) => ({ ...prev, slides: prev.slides.filter((_, i) => i !== activeIndex) }));
    setActiveIndex((index) => Math.max(0, index - 1));
    setSelectedId(null);
  }

  function commitText(id: string, value: string, isBullets: boolean) {
    if (isBullets) {
      patchElement(id, { bullets: value.split("\n").map((line) => line.trim()).filter(Boolean) });
    } else {
      patchElement(id, { text: value });
    }
    setEditingId(null);
  }

  const handleSave = () => onSave?.(serializeDeck(deck));

  const handleExportPdf = () => {
    try {
      exportDeckToPdf(deck);
      fetch("/api/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exportType: "pdf", documentId: documentId ?? null }),
      }).catch(() => undefined);
      toast({ title: "PDF exported", variant: "success" });
    } catch {
      toast({ title: "PDF export failed", variant: "error" });
    }
  };

  const fontFamily = deck.theme.fontFamily;

  return (
    <div className="flex flex-col">
      {/* Deck toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <GlassButton size="sm" onClick={addText}>
          <Type size={13} /> Text
        </GlassButton>
        <GlassButton size="sm" onClick={addShape}>
          <Square size={13} /> Shape
        </GlassButton>
        <label className="flex items-center gap-1.5 rounded-[8px] border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-muted">
          Accent
          <input
            type="color"
            value={deck.theme.accent}
            onChange={(event) => setDeck((prev) => ({ ...prev, theme: { ...prev.theme, accent: event.target.value } }))}
            className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
            aria-label="Accent colour"
          />
        </label>
        <label className="flex items-center gap-1.5 rounded-[8px] border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-muted">
          Slide
          <input
            type="color"
            value={activeSlide?.background ?? deck.theme.background}
            onChange={(event) => mutateSlide(activeIndex, (slide) => ({ ...slide, background: event.target.value }))}
            className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
            aria-label="Slide background colour"
          />
        </label>
        <div className="ml-auto flex flex-wrap gap-2">
          <GlassButton size="sm" onClick={handleExportPdf}>
            <FileDown size={13} /> PDF
          </GlassButton>
          {onSave ? (
            <GradientButton size="sm" onClick={handleSave} loading={busy}>
              <Save size={13} /> {saveLabel}
            </GradientButton>
          ) : null}
        </div>
      </div>

      {/* Element toolbar */}
      {selected ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-softer/60 px-4 py-2">
          {selected.type !== "shape" ? (
            <>
              <button
                type="button"
                onClick={() => patchElement(selected.id, { fontSize: Math.max(8, (selected.fontSize ?? 18) - 2) })}
                className="rounded border border-line bg-surface p-1 text-muted hover:text-ink"
                aria-label="Decrease font size"
              >
                <Minus size={13} />
              </button>
              <span className="text-[11px] font-semibold text-muted">{Math.round(selected.fontSize ?? 18)}</span>
              <button
                type="button"
                onClick={() => patchElement(selected.id, { fontSize: Math.min(120, (selected.fontSize ?? 18) + 2) })}
                className="rounded border border-line bg-surface p-1 text-muted hover:text-ink"
                aria-label="Increase font size"
              >
                <Plus size={13} />
              </button>
              <button
                type="button"
                onClick={() =>
                  patchElement(selected.id, { fontWeight: (selected.fontWeight ?? 400) >= 600 ? 400 : 700 })
                }
                className={`rounded border border-line p-1 ${
                  (selected.fontWeight ?? 400) >= 600 ? "bg-soft text-deep" : "bg-surface text-muted"
                }`}
                aria-label="Bold"
              >
                <Bold size={13} />
              </button>
              {(["left", "center", "right"] as const).map((align) => {
                const Icon = align === "left" ? AlignLeft : align === "center" ? AlignCenter : AlignRight;
                return (
                  <button
                    key={align}
                    type="button"
                    onClick={() => patchElement(selected.id, { align })}
                    className={`rounded border border-line p-1 ${
                      (selected.align ?? "left") === align ? "bg-soft text-deep" : "bg-surface text-muted"
                    }`}
                    aria-label={`Align ${align}`}
                  >
                    <Icon size={13} />
                  </button>
                );
              })}
            </>
          ) : null}
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            Colour
            <input
              type="color"
              value={(selected.type === "shape" ? selected.fill : selected.color) ?? "#000000"}
              onChange={(event) =>
                patchElement(
                  selected.id,
                  selected.type === "shape" ? { fill: event.target.value } : { color: event.target.value }
                )
              }
              className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Element colour"
            />
          </label>
          <button
            type="button"
            onClick={deleteSelected}
            className="ml-auto rounded border border-line bg-surface p-1 text-red-500 hover:bg-red-50"
            aria-label="Delete element"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ) : null}

      <div className="flex gap-3 px-4 py-4">
        {/* Slide thumbnails */}
        <div className="flex max-h-[520px] w-24 shrink-0 flex-col gap-2 overflow-y-auto pr-1">
          {deck.slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => {
                setActiveIndex(index);
                setSelectedId(null);
              }}
              className={`relative w-full overflow-hidden rounded-md border text-left transition ${
                index === activeIndex ? "border-brand ring-2 ring-soft" : "border-line hover:border-brand"
              }`}
              style={{ aspectRatio: String(SLIDE_ASPECT), background: slide.background ?? deck.theme.background }}
            >
              <span className="absolute left-1 top-1 rounded bg-black/40 px-1 text-[9px] font-bold text-white">
                {index + 1}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={addSlide}
            className="flex items-center justify-center gap-1 rounded-md border border-dashed border-line py-2 text-[11px] font-semibold text-muted hover:border-brand hover:text-primary"
            style={{ aspectRatio: String(SLIDE_ASPECT) }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Canvas */}
        <div className="min-w-0 flex-1">
          <div
            ref={canvasRef}
            onPointerDown={() => setSelectedId(null)}
            className="relative w-full overflow-hidden rounded-card border border-line shadow-purple-sm"
            style={{ aspectRatio: String(SLIDE_ASPECT), background: activeSlide?.background ?? deck.theme.background, fontFamily }}
          >
            {activeSlide?.elements.map((element) => {
              const style: React.CSSProperties = {
                position: "absolute",
                left: `${element.x}%`,
                top: `${element.y}%`,
                width: `${element.w}%`,
                height: `${element.h}%`,
              };
              const isSelected = element.id === selectedId;
              const selectionClass = isSelected ? "outline outline-2 outline-brand" : "outline-none";

              if (element.type === "shape") {
                return (
                  <div
                    key={element.id}
                    style={{
                      ...style,
                      background: element.shape === "line" ? "transparent" : element.fill,
                      borderRadius: element.shape === "ellipse" ? "50%" : 4,
                      borderBottom: element.shape === "line" ? `3px solid ${element.fill}` : undefined,
                    }}
                    className={`cursor-move ${selectionClass}`}
                    onPointerDown={(event) => {
                      setSelectedId(element.id);
                      beginDrag(event, element.id, "move");
                    }}
                  >
                    {isSelected ? <ResizeHandle onPointerDown={(event) => beginDrag(event, element.id, "resize")} /> : null}
                  </div>
                );
              }

              const fontSizePx = (element.fontSize ?? 18) * scale;
              const isEditing = editingId === element.id;
              const isBullets = element.type === "bullets";

              return (
                <div
                  key={element.id}
                  style={{ ...style }}
                  className={`cursor-move ${selectionClass}`}
                  onPointerDown={(event) => {
                    if (isEditing) return;
                    setSelectedId(element.id);
                    beginDrag(event, element.id, "move");
                  }}
                  onDoubleClick={() => {
                    setSelectedId(element.id);
                    setEditingId(element.id);
                  }}
                >
                  {isEditing ? (
                    <textarea
                      autoFocus
                      defaultValue={isBullets ? (element.bullets ?? []).join("\n") : element.text ?? ""}
                      onBlur={(event) => commitText(element.id, event.target.value, isBullets)}
                      onPointerDown={(event) => event.stopPropagation()}
                      style={{
                        fontSize: fontSizePx,
                        fontWeight: element.fontWeight ?? 400,
                        color: element.color,
                        textAlign: element.align ?? "left",
                        fontFamily,
                      }}
                      className="h-full w-full resize-none rounded border border-brand bg-white/95 p-1 leading-snug outline-none"
                    />
                  ) : isBullets ? (
                    <ul
                      style={{ fontSize: fontSizePx, color: element.color, fontWeight: element.fontWeight ?? 400 }}
                      className="flex h-full list-none flex-col gap-[0.4em] leading-snug"
                    >
                      {(element.bullets ?? []).map((bullet, i) => (
                        <li key={i} className="flex gap-[0.5em]">
                          <span style={{ color: deck.theme.accent }}>•</span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div
                      style={{
                        fontSize: fontSizePx,
                        fontWeight: element.fontWeight ?? 400,
                        color: element.color,
                        textAlign: element.align ?? "left",
                        lineHeight: 1.15,
                      }}
                      className="flex h-full w-full items-start whitespace-pre-wrap break-words"
                    >
                      <span style={{ width: "100%", textAlign: element.align ?? "left" }}>{element.text}</span>
                    </div>
                  )}
                  {isSelected && !isEditing ? (
                    <ResizeHandle onPointerDown={(event) => beginDrag(event, element.id, "resize")} />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Slide controls + speaker notes */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-muted">
              Slide {activeIndex + 1} of {deck.slides.length}
            </span>
            <GlassButton size="sm" onClick={duplicateSlide}>
              <Copy size={12} /> Duplicate
            </GlassButton>
            <GlassButton size="sm" onClick={deleteSlide} className="!text-red-600">
              <Trash2 size={12} /> Delete slide
            </GlassButton>
            <span className="ml-1 text-[10.5px] text-muted">Double-click any text to edit it.</span>
          </div>
          <textarea
            value={activeSlide?.speakerNotes ?? ""}
            onChange={(event) => mutateSlide(activeIndex, (slide) => ({ ...slide, speakerNotes: event.target.value }))}
            rows={2}
            placeholder="Speaker notes for this slide"
            className="mt-2 w-full resize-y rounded-[8px] border border-line bg-[#fbfaff] px-3 py-2 text-xs leading-relaxed text-gray-700 outline-none focus:border-brand focus:ring-2 focus:ring-soft"
          />
        </div>
      </div>
    </div>
  );
}

function ResizeHandle({ onPointerDown }: { onPointerDown: (event: React.PointerEvent) => void }) {
  return (
    <span
      onPointerDown={(event) => {
        event.stopPropagation();
        onPointerDown(event);
      }}
      className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-se-resize rounded-full border-2 border-white bg-brand shadow"
      role="button"
      aria-label="Resize"
    />
  );
}
