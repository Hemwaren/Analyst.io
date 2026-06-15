"use client";

import { useState } from "react";
import { Image as ImageIcon, MessageSquareText } from "lucide-react";
import type { SlideDeck } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

// Visual preview of an AI generated slide deck structure.
export default function SlideDeckPreview({ deck }: { deck: SlideDeck }) {
  const [notesOpen, setNotesOpen] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="gradient-primary rounded-card-lg p-6 text-white shadow-purple-md">
        <p className="text-[10.5px] font-bold uppercase tracking-widest text-white/70">Slide deck</p>
        <h2 className="mt-1.5 text-lg font-extrabold leading-snug">{deck.title}</h2>
        {deck.subtitle ? <p className="mt-1 text-sm text-white/85">{deck.subtitle}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2 text-[10.5px] font-semibold">
          <span className="rounded-full bg-white/15 px-2.5 py-1">{deck.slides.length} slides</span>
          {deck.audience ? <span className="rounded-full bg-white/15 px-2.5 py-1">{deck.audience}</span> : null}
        </div>
      </div>

      {deck.slides.map((slide, index) => (
        <div
          key={`${slide.title}-${index}`}
          className="rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition hover:shadow-purple-md"
        >
          <div className="flex items-start gap-3.5">
            <span className="gradient-soft flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold text-white shadow-purple-sm">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold leading-snug text-ink">{slide.title}</h3>
              {slide.subtitle ? <p className="mt-0.5 text-xs text-muted">{slide.subtitle}</p> : null}
              <ul className="mt-3 space-y-1.5">
                {slide.bullets.map((bullet, bulletIndex) => (
                  <li key={bulletIndex} className="flex items-start gap-2 text-xs leading-relaxed text-gray-700">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lavender" />
                    {bullet}
                  </li>
                ))}
              </ul>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {slide.suggestedVisual ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-softer px-2.5 py-1 text-[10.5px] font-semibold text-primary">
                    <ImageIcon size={11} />
                    {slide.suggestedVisual}
                  </span>
                ) : null}
                {slide.speakerNotes ? (
                  <button
                    type="button"
                    onClick={() =>
                      setNotesOpen((current) => ({ ...current, [index]: !current[index] }))
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition",
                      notesOpen[index] ? "bg-soft text-deep" : "bg-gray-100 text-muted hover:bg-soft hover:text-deep"
                    )}
                  >
                    <MessageSquareText size={11} />
                    Speaker notes
                  </button>
                ) : null}
              </div>

              {notesOpen[index] && slide.speakerNotes ? (
                <p className="mt-2.5 rounded-card border border-soft bg-softer px-3.5 py-2.5 text-[11.5px] leading-relaxed text-gray-700">
                  {slide.speakerNotes}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
