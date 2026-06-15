import type { SlideDeck } from "@/lib/types";
import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";

export const slideAgent: AgentDefinition = {
  id: "slides",
  name: "Slide Agent",
  role: "Presentation designer and management consultant who structures business content into clear, persuasive slide decks.",
  goal: "Turn source content into an export-ready slide deck structure with sharp titles, scannable bullets, and useful speaker notes.",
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
  ],
  systemInstructions: (input) =>
    joinSections(
      `Design a slide deck as a single JSON object with this exact shape:
{
  "title": "deck title",
  "subtitle": "one line subtitle",
  "audience": "the audience",
  "slides": [
    {
      "title": "slide title",
      "subtitle": "optional one line framing, may be empty string",
      "bullets": ["3 to 5 short bullets, max 12 words each"],
      "speakerNotes": "2 to 4 sentences the presenter says for this slide",
      "suggestedVisual": "one concrete visual idea, for example a bar chart of X by Y, a two by two matrix, a process flow"
    }
  ]
}`,
      `Rules:
- Produce exactly ${Number(input.slideCount) || 8} slides.
- Slide titles must be assertive takeaways, not topic labels. Write "Churn is concentrated in month one" rather than "Churn analysis".
- The first slide is the executive framing and the final slide is the recommendation or ask, aligned to the presentation goal.
- Bullets must be plain strings without Markdown syntax.
- Base everything on the source content. Do not invent data points.`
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
          const deck = JSON.parse(output) as SlideDeck;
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
      description: "Every slide should have a title and bullets.",
      severity: "error",
      test: (output) => {
        try {
          const deck = JSON.parse(output) as SlideDeck;
          return deck.slides.every(
            (slide) => typeof slide.title === "string" && Array.isArray(slide.bullets) && slide.bullets.length > 0
          );
        } catch {
          return false;
        }
      },
    },
  ],
  formatOutput: (normalized) => {
    const deck = JSON.parse(normalized) as SlideDeck;
    return {
      title: String(deck.title ?? "Untitled deck"),
      subtitle: deck.subtitle ? String(deck.subtitle) : undefined,
      audience: deck.audience ? String(deck.audience) : undefined,
      slides: (deck.slides ?? []).map((slide) => ({
        title: String(slide.title ?? ""),
        subtitle: slide.subtitle ? String(slide.subtitle) : undefined,
        bullets: Array.isArray(slide.bullets) ? slide.bullets.map(String) : [],
        speakerNotes: slide.speakerNotes ? String(slide.speakerNotes) : undefined,
        suggestedVisual: slide.suggestedVisual ? String(slide.suggestedVisual) : undefined,
      })),
    } satisfies SlideDeck;
  },
};
