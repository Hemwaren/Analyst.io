import type { AgentDefinition, OutputValidationResult } from "./agent-types";

const MERMAID_KEYWORDS = [
  "flowchart",
  "graph",
  "sequenceDiagram",
  "journey",
  "classDiagram",
  "stateDiagram",
  "erDiagram",
  "gantt",
  "mindmap",
  "timeline",
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Strips a wrapping code fence when the model returned one despite
// instructions, for example ```mermaid ... ``` or ```json ... ```.
export function stripWrappingFence(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)\n?```\s*$/);
  if (fenceMatch) return fenceMatch[1].trim();
  return trimmed;
}

// Extracts the first JSON object from a string that may contain stray text.
export function extractJsonObject(raw: string): string | null {
  const cleaned = stripWrappingFence(raw);
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  return cleaned.slice(start, end + 1);
}

// Validates the raw model output against the agent output specification and
// returns a normalized version ready for formatting and persistence.
export function validateAgentOutput(agent: AgentDefinition, raw: string): OutputValidationResult {
  const errors: string[] = [];
  const spec = agent.outputSpec;
  let normalized = raw?.trim() ?? "";

  if (!normalized) {
    return { valid: false, errors: ["The model returned an empty response."], normalized: "" };
  }

  if (spec.format === "markdown") {
    normalized = stripWrappingFence(normalized);
    if (spec.requiredSections && spec.requiredSections.length > 0) {
      for (const sectionTitle of spec.requiredSections) {
        const pattern = new RegExp(
          `^\\s{0,3}#{1,4}\\s*(?:\\d+[\\.\\)]\\s*)?${escapeRegExp(sectionTitle)}`,
          "im"
        );
        const boldPattern = new RegExp(`^\\s*\\*\\*\\s*${escapeRegExp(sectionTitle)}`, "im");
        if (!pattern.test(normalized) && !boldPattern.test(normalized)) {
          errors.push(`Missing required section: "${sectionTitle}".`);
        }
      }
    }
  }

  if (spec.format === "json") {
    const jsonText = extractJsonObject(normalized);
    if (!jsonText) {
      errors.push("The response does not contain a JSON object.");
    } else {
      try {
        const parsed = JSON.parse(jsonText) as Record<string, unknown>;
        normalized = JSON.stringify(parsed, null, 2);
        for (const key of spec.requiredKeys ?? []) {
          if (!(key in parsed)) {
            errors.push(`Missing required JSON key: "${key}".`);
          }
        }
      } catch {
        errors.push("The response is not valid JSON.");
      }
    }
  }

  if (spec.format === "mermaid") {
    normalized = stripWrappingFence(normalized);
    const firstWord = normalized.split(/\s/)[0] ?? "";
    if (!MERMAID_KEYWORDS.some((keyword) => firstWord.startsWith(keyword))) {
      errors.push(
        `The diagram must start with a valid Mermaid declaration such as ${MERMAID_KEYWORDS.slice(0, 4).join(", ")}.`
      );
    }
    if (normalized.split("\n").length < 2) {
      errors.push("The diagram is too short to be meaningful.");
    }
  }

  if (spec.format === "drawio-xml") {
    normalized = stripWrappingFence(normalized);
    // Strip any accidental markdown xml fence
    normalized = normalized.replace(/^```xml\s*/i, "").replace(/```\s*$/, "").trim();
    if (!normalized.includes("<mxGraphModel") && !normalized.includes("<mxfile")) {
      errors.push("The diagram output must be valid draw.io XML containing <mxGraphModel> or <mxfile>.");
    }
    if (!normalized.includes("<mxCell")) {
      errors.push("The diagram must contain at least one <mxCell> element.");
    }
  }

  if (spec.minLength && normalized.length < spec.minLength) {
    errors.push(
      `The response is too short. Expected at least ${spec.minLength} characters of substantive content.`
    );
  }

  return { valid: errors.length === 0, errors, normalized };
}
