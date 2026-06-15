import type {
  EditableDeck,
  EditableSlide,
  SemanticDeck,
  SemanticSlide,
  SlideDeck,
  SlideElement,
  SlideLayout,
  SlideTheme,
} from "@/lib/types";

// Reference slide canvas. Element positions are percentages of these
// dimensions; font sizes are pixels at this reference height. The editor and
// exporters scale everything from here, so slides stay resolution independent.
export const SLIDE_REF_WIDTH = 960;
export const SLIDE_REF_HEIGHT = 540;
export const SLIDE_ASPECT = SLIDE_REF_WIDTH / SLIDE_REF_HEIGHT;

export const DEFAULT_THEME: SlideTheme = {
  primary: "#6d28d9",
  accent: "#9333ea",
  background: "#ffffff",
  text: "#1f1937",
  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
};

export function genId(prefix = "el"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function el(element: Omit<SlideElement, "id"> & { id?: string }): SlideElement {
  return { id: element.id ?? genId(), ...element };
}

// Expands one semantic slide into positioned, editable elements.
function layoutElements(slide: SemanticSlide, theme: SlideTheme): SlideElement[] {
  const accentBar = (y: number): SlideElement =>
    el({ type: "shape", shape: "rect", x: 7, y, w: 9, h: 1.4, fill: theme.accent });

  switch (slide.layout) {
    case "title":
      return [
        el({ type: "shape", shape: "rect", x: 0, y: 0, w: 100, h: 2.4, fill: theme.primary }),
        el({
          type: "heading",
          x: 8,
          y: 33,
          w: 84,
          h: 22,
          text: slide.title,
          fontSize: 46,
          fontWeight: 800,
          align: "center",
          color: theme.text,
        }),
        el({
          type: "subheading",
          x: 12,
          y: 58,
          w: 76,
          h: 12,
          text: slide.subtitle ?? "",
          fontSize: 20,
          align: "center",
          color: theme.primary,
        }),
      ];

    case "section":
      return [
        el({ type: "shape", shape: "rect", x: 0, y: 0, w: 100, h: 100, fill: theme.primary }),
        el({
          type: "heading",
          x: 9,
          y: 40,
          w: 82,
          h: 20,
          text: slide.title,
          fontSize: 40,
          fontWeight: 800,
          align: "left",
          color: "#ffffff",
        }),
        el({
          type: "subheading",
          x: 9,
          y: 62,
          w: 70,
          h: 10,
          text: slide.subtitle ?? "",
          fontSize: 18,
          align: "left",
          color: "#e9d5ff",
        }),
      ];

    case "quote":
      return [
        el({
          type: "text",
          x: 10,
          y: 28,
          w: 80,
          h: 34,
          text: slide.quote ? `“${slide.quote}”` : slide.title,
          fontSize: 30,
          fontWeight: 700,
          align: "center",
          color: theme.text,
        }),
        el({
          type: "subheading",
          x: 20,
          y: 66,
          w: 60,
          h: 8,
          text: slide.attribution ?? "",
          fontSize: 16,
          align: "center",
          color: theme.primary,
        }),
      ];

    case "stat":
      return [
        el({
          type: "heading",
          x: 8,
          y: 10,
          w: 84,
          h: 12,
          text: slide.title,
          fontSize: 26,
          fontWeight: 800,
          color: theme.text,
        }),
        el({
          type: "text",
          x: 10,
          y: 34,
          w: 80,
          h: 26,
          text: slide.stat ?? "",
          fontSize: 80,
          fontWeight: 800,
          align: "center",
          color: theme.primary,
        }),
        el({
          type: "subheading",
          x: 15,
          y: 64,
          w: 70,
          h: 12,
          text: slide.statCaption ?? "",
          fontSize: 18,
          align: "center",
          color: theme.text,
        }),
      ];

    case "two-column":
      return [
        el({
          type: "heading",
          x: 7,
          y: 8,
          w: 86,
          h: 12,
          text: slide.title,
          fontSize: 28,
          fontWeight: 800,
          color: theme.text,
        }),
        accentBar(22),
        el({
          type: "subheading",
          x: 7,
          y: 27,
          w: 41,
          h: 8,
          text: slide.columnATitle ?? "",
          fontSize: 17,
          fontWeight: 700,
          color: theme.primary,
        }),
        el({
          type: "bullets",
          x: 7,
          y: 36,
          w: 41,
          h: 56,
          bullets: slide.columnA ?? [],
          fontSize: 16,
          color: theme.text,
        }),
        el({
          type: "subheading",
          x: 52,
          y: 27,
          w: 41,
          h: 8,
          text: slide.columnBTitle ?? "",
          fontSize: 17,
          fontWeight: 700,
          color: theme.primary,
        }),
        el({
          type: "bullets",
          x: 52,
          y: 36,
          w: 41,
          h: 56,
          bullets: slide.columnB ?? [],
          fontSize: 16,
          color: theme.text,
        }),
      ];

    case "closing":
      return [
        el({ type: "shape", shape: "rect", x: 0, y: 0, w: 100, h: 100, fill: theme.background }),
        el({
          type: "heading",
          x: 9,
          y: 36,
          w: 82,
          h: 18,
          text: slide.title,
          fontSize: 38,
          fontWeight: 800,
          align: "center",
          color: theme.primary,
        }),
        el({
          type: "subheading",
          x: 14,
          y: 57,
          w: 72,
          h: 12,
          text: slide.subtitle ?? "",
          fontSize: 19,
          align: "center",
          color: theme.text,
        }),
      ];

    case "title-bullets":
    default:
      return [
        el({
          type: "heading",
          x: 7,
          y: 8,
          w: 86,
          h: 13,
          text: slide.title,
          fontSize: 28,
          fontWeight: 800,
          color: theme.text,
        }),
        accentBar(22),
        el({
          type: "bullets",
          x: 7,
          y: 28,
          w: 86,
          h: 64,
          bullets: slide.bullets ?? [],
          fontSize: 18,
          color: theme.text,
        }),
      ];
  }
}

export function buildEditableDeck(semantic: SemanticDeck, brand?: Partial<SlideTheme>): EditableDeck {
  const theme: SlideTheme = {
    ...DEFAULT_THEME,
    ...(semantic.palette
      ? {
          primary: semantic.palette.primary ?? DEFAULT_THEME.primary,
          accent: semantic.palette.accent ?? DEFAULT_THEME.accent,
          background: semantic.palette.background ?? DEFAULT_THEME.background,
        }
      : {}),
    ...(brand ?? {}),
  };

  const slides: EditableSlide[] = (semantic.slides ?? []).map((slide) => ({
    id: genId("slide"),
    layout: slide.layout,
    elements: layoutElements(slide, theme),
    speakerNotes: slide.speakerNotes,
    background: slide.layout === "section" ? theme.primary : theme.background,
  }));

  return {
    kind: "editable-deck",
    version: 1,
    title: semantic.title ?? "Untitled deck",
    subtitle: semantic.subtitle,
    audience: semantic.audience,
    theme,
    slides: slides.length > 0 ? slides : [blankSlide(theme)],
  };
}

export function blankSlide(theme: SlideTheme, layout: SlideLayout = "title-bullets"): EditableSlide {
  return {
    id: genId("slide"),
    layout,
    elements: layoutElements({ layout, title: "New slide", bullets: ["Add your point here"] }, theme),
    background: theme.background,
  };
}

// Converts a legacy SlideDeck (title + bullets per slide) into the editable
// model so older saved decks open in the new editor.
function legacyToSemantic(deck: SlideDeck): SemanticDeck {
  const slides: SemanticSlide[] = (deck.slides ?? []).map((slide, index) => ({
    layout: index === 0 ? "title" : "title-bullets",
    title: slide.title,
    subtitle: slide.subtitle,
    bullets: slide.bullets,
    speakerNotes: slide.speakerNotes,
    suggestedVisual: slide.suggestedVisual,
  }));
  return { title: deck.title, subtitle: deck.subtitle, audience: deck.audience, slides };
}

export function serializeDeck(deck: EditableDeck): string {
  return JSON.stringify(deck);
}

// Accepts an editable deck, a legacy SlideDeck, or a raw semantic deck and
// always returns an EditableDeck (or null when the content is not a deck).
export function toEditableDeck(content: string): EditableDeck | null {
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    if (parsed.kind === "editable-deck" && Array.isArray(parsed.slides)) {
      return parsed as unknown as EditableDeck;
    }
    if (Array.isArray(parsed.slides)) {
      const first = (parsed.slides as Record<string, unknown>[])[0];
      // A semantic deck from the agent has a "layout" on each slide; a legacy
      // deck only has title and bullets.
      if (first && typeof first.layout === "string") {
        return buildEditableDeck(parsed as unknown as SemanticDeck);
      }
      return buildEditableDeck(legacyToSemantic(parsed as unknown as SlideDeck));
    }
    return null;
  } catch {
    return null;
  }
}
