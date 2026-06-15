import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";

export const DIAGRAM_TYPES = [
  { value: "process-flow", label: "Process Flow" },
  { value: "swimlane", label: "Swimlane" },
  { value: "system-architecture", label: "System Architecture" },
  { value: "sequence", label: "Sequence Diagram" },
] as const;

const TYPE_INSTRUCTIONS: Record<string, string> = {
  "process-flow": `Create a Mermaid flowchart.
- First line: "flowchart TD" or "flowchart LR" depending on the direction preference.
- Use rectangular nodes for steps, diamond nodes for decisions, rounded nodes for start and end.
- Every decision branch must be labelled, for example -->|Yes| or -->|No|.`,
  swimlane: `Create a Mermaid flowchart that simulates swimlanes using subgraphs.
- First line: "flowchart TD" or "flowchart LR" depending on the direction preference.
- One subgraph per actor or department: subgraph LaneName ... end.
- Place each step inside the subgraph of the actor who performs it, and connect steps across lanes.`,
  "system-architecture": `Create a Mermaid flowchart describing the system architecture.
- First line: "flowchart TB" or "flowchart LR" depending on the direction preference.
- Group related components into subgraphs such as Frontend, Backend, Data, External Services.
- Label every edge with the interaction, for example -->|REST| or -->|events|.`,
  sequence: `Create a Mermaid sequence diagram.
- First line: "sequenceDiagram".
- Declare each actor with "participant <id> as <Name>".
- Use "->>" for a call or request and "-->>" for a response or return, each followed by a colon and a short label.
- Keep it under 25 messages and keep the ordering chronological.`,
};

const MERMAID_SAFETY = `Mermaid syntax safety rules:
- Node IDs must be short alphanumeric identifiers like A1, B2, step3.
- Always put node labels in double quotes inside the brackets: A1["Review request"]. Never use parentheses, curly quotes, or unescaped special characters inside labels.
- One statement per line. No trailing semicolons. No HTML.
- Keep the diagram readable: at most 25 nodes.`;

export const diagramAgent: AgentDefinition = {
  id: "diagram",
  name: "Diagram Agent",
  role: "Process modelling specialist who converts written descriptions into clean, valid Mermaid.js diagrams.",
  goal: "Produce syntactically valid, well organised Mermaid code that renders correctly on the first attempt.",
  documentType: "diagram",
  estimatedTime: "under 1 min",
  temperature: 0.3,
  maxOutputTokens: 2000,
  inputSchema: [
    {
      name: "diagramType",
      label: "Diagram Type",
      type: "select",
      required: true,
      options: DIAGRAM_TYPES.map((type) => ({ value: type.value, label: type.label })),
    },
    {
      name: "description",
      label: "Process or System Description",
      type: "textarea",
      required: true,
      minLength: 20,
      maxLength: 8000,
      rows: 6,
      placeholder: "Describe the process steps, decisions, systems, or journey you want to visualise.",
    },
    {
      name: "actors",
      label: "Actors or Components",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 2,
      placeholder: "Customer, Support agent, CRM, Billing system",
    },
    {
      name: "direction",
      label: "Direction Preference",
      type: "select",
      required: false,
      options: [
        { value: "TD", label: "Top to bottom" },
        { value: "LR", label: "Left to right" },
      ],
    },
  ],
  systemInstructions: (input: AgentInput) =>
    joinSections(
      TYPE_INSTRUCTIONS[typeof input.diagramType === "string" ? input.diagramType : "process-flow"] ??
        TYPE_INSTRUCTIONS["process-flow"],
      MERMAID_SAFETY
    ),
  userPrompt: (input) =>
    joinSections(
      `Create the diagram.`,
      section("Diagram type", input.diagramType),
      section("Description", input.description),
      section("Actors or components", input.actors),
      section("Direction preference", input.direction)
    ),
  outputSpec: {
    format: "mermaid",
    minLength: 60,
  },
  qualityChecklist: [
    {
      id: "quoted-labels",
      description: "Node labels should be wrapped in double quotes for safe rendering.",
      severity: "warning",
      test: (output) => {
        if (output.trimStart().startsWith("journey")) return true;
        const bracketLabels = output.match(/\[[^\]]+\]/g) ?? [];
        if (bracketLabels.length === 0) return true;
        const unquoted = bracketLabels.filter((label) => !label.startsWith('["'));
        return unquoted.length <= Math.floor(bracketLabels.length / 3);
      },
    },
    {
      id: "node-budget",
      description: "Diagrams should stay readable with a limited node count.",
      severity: "warning",
      test: (output) => output.split("\n").length <= 60,
    },
  ],
};
