import type { SemanticDeck } from "@/lib/types";
import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";

const LAYOUTS = ["title", "title-bullets", "two-column", "section", "quote", "stat", "closing"];

export const slideAgent: AgentDefinition = {
  id: "slides",
  name: "Slide Agent",
  role: "Presentation designer and management consultant who structures business content into clear, persuasive slide decks with deliberate layouts.",
  goal: "Turn source content into an editable slide deck: assertive titles, scannable content, the right layout per slide, and useful speaker notes, styled to the brand when one is provided.",
  documentType: "slides",
  estimatedTime: "1 to 2 min",
  temperature: 0.5,
  maxOutputTokens: 4096,
  inputSchema: [
    {
      name: "content",
      label: "Source Content",
      type: "textarea",
      required: true,
      minLength: 40,
      maxLength: 20000,
      rows: 8,
      placeholder: "Paste the report, notes, or analysis you want turned into slides.",
    },
    {
      name: "audience",
      label: "Audience",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 200,
      placeholder: "Executive steering committee",
    },
    {
      name: "slideCount",
      label: "Number of Slides",
      type: "number",
      required: true,
      min: 3,
      max: 15,
      placeholder: "8",
    },
    {
      name: "goal",
      label: "Presentation Goal",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 1000,
      rows: 2,
      placeholder: "Get approval for phase two budget.",
    },
    {
      name: "style",
      label: "Style",
      type: "select",
      required: true,
      options: [
        { value: "executive", label: "Executive, concise and decision oriented" },
        { value: "detailed", label: "Detailed, thorough with supporting evidence" },
        { value: "storytelling", label: "Storytelling, narrative arc" },
        { value: "workshop", label: "Workshop, interactive and discussion led" },
      ],
    },
    {
      name: "brandNotes",
      label: "Brand Guideline (optional)",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 3,
      placeholder:
        "Describe the company brand: tone of voice, naming, do's and don'ts. Paste guideline text here if you have it.",
      helpText: "Used to shape tone and styling. Set exact colours below.",
    },
  ],
  systemInstructions: (input) =>
    joinSections(
      `Design an editable slide deck as a single JSON object with this exact shape:
{
  "title": "deck title",
  "subtitle": "one line subtitle",
  "audience": "the audience",
  "slides": [
    {
      "layout": "one of ${LAYOUTS.join(", ")}",
      "title": "assertive slide title",
      "subtitle": "optional one line framing",
      "bullets": ["used by title-bullets: 3 to 5 short bullets, max 12 words each"],
      "columnATitle": "used by two-column: left heading",
      "columnA": ["left bullets"],
      "columnBTitle": "used by two-column: right heading",
      "columnB": ["right bullets"],
      "stat": "used by stat: the headline number, for example 42%",
      "statCaption": "used by stat: what the number means",
      "quote": "used by quote: the quotation text",
      "attribution": "used by quote: who said it",
      "speakerNotes": "2 to 4 sentences the presenter says",
      "suggestedVisual": "one concrete visual idea"
    }
  ]
}`,
      `Layout rules:
- The first slide must use layout "title". The final slide must use layout "closing" aligned to the presentation goal.
- Use "title-bullets" for most content slides. Use "two-column" to compare two things. Use "section" as a divider before a new theme. Use "stat" to spotlight one decisive number. Use "quote" for a customer or stakeholder quotation.
- Only fill the fields relevant to each slide's layout.`,
      `Content rules:
- Produce exactly ${Number(input.slideCount) || 8} slides.
- Titles must be assertive takeaways, not topic labels. Write "Churn is concentrated in month one" rather than "Churn analysis".
- Bullets must be plain strings without Markdown syntax.
- Base everything on the source content. Do not invent data points.`,
      typeof input.brandNotes === "string" && input.brandNotes.trim()
        ? `Brand guideline to respect in tone, naming, and phrasing:\n${input.brandNotes}`
        : ""
    ),
  userPrompt: (input) =>
    joinSections(
      `Create the slide deck.`,
      section("Audience", input.audience),
      section("Presentation goal", input.goal),
      section("Style", input.style),
      section("Requested slide count", input.slideCount),
      section("Source content", input.content)
    ),
  outputSpec: {
    format: "json",
    requiredKeys: ["title", "slides"],
    minLength: 400,
  },
  qualityChecklist: [
    {
      id: "slide-count",
      description: "The deck should contain close to the requested number of slides.",
      severity: "error",
      test: (output, input) => {
        try {
          const deck = JSON.parse(output) as SemanticDeck;
          const requested = Number(input.slideCount) || 8;
          return (
            Array.isArray(deck.slides) &&
            deck.slides.length >= Math.max(3, requested - 1) &&
            deck.slides.length <= requested + 1
          );
        } catch {
          return false;
        }
      },
    },
    {
      id: "slide-shape",
      description: "Every slide should have a title and a valid layout.",
      severity: "error",
      test: (output) => {
        try {
          const deck = JSON.parse(output) as SemanticDeck;
          return deck.slides.every(
            (slide) => typeof slide.title === "string" && LAYOUTS.includes(slide.layout)
          );
        } catch {
          return false;
        }
      },
    },
  ],
  formatOutput: (normalized) => {
    const deck = JSON.parse(normalized) as SemanticDeck;
    return {
      title: String(deck.title ?? "Untitled deck"),
      subtitle: deck.subtitle ? String(deck.subtitle) : undefined,
      audience: deck.audience ? String(deck.audience) : undefined,
      slides: (deck.slides ?? []).map((slide) => ({
        layout: LAYOUTS.includes(slide.layout) ? slide.layout : "title-bullets",
        title: String(slide.title ?? ""),
        subtitle: slide.subtitle ? String(slide.subtitle) : undefined,
        bullets: Array.isArray(slide.bullets) ? slide.bullets.map(String) : undefined,
        columnATitle: slide.columnATitle ? String(slide.columnATitle) : undefined,
        columnA: Array.isArray(slide.columnA) ? slide.columnA.map(String) : undefined,
        columnBTitle: slide.columnBTitle ? String(slide.columnBTitle) : undefined,
        columnB: Array.isArray(slide.columnB) ? slide.columnB.map(String) : undefined,
        stat: slide.stat ? String(slide.stat) : undefined,
        statCaption: slide.statCaption ? String(slide.statCaption) : undefined,
        quote: slide.quote ? String(slide.quote) : undefined,
        attribution: slide.attribution ? String(slide.attribution) : undefined,
        speakerNotes: slide.speakerNotes ? String(slide.speakerNotes) : undefined,
        suggestedVisual: slide.suggestedVisual ? String(slide.suggestedVisual) : undefined,
      })),
    } satisfies SemanticDeck;
  },
};
