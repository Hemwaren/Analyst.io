import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";

export const DIAGRAM_TYPES = [
  { value: "process-flow", label: "Process Flow" },
  { value: "swimlane", label: "Swimlane" },
  { value: "system-architecture", label: "System Architecture" },
  { value: "sequence", label: "Sequence Diagram" },
] as const;

const DRAWIO_BASE_INSTRUCTIONS = `You generate draw.io diagrams as valid XML.

Output ONLY the raw XML — no markdown fences, no explanation, no surrounding text.

The output must follow this exact structure:
<mxfile>
  <diagram name="Page-1" id="page-1">
    <mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        [cells here]
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>

Cell rules:
- Every cell must have a unique id attribute (use simple strings: "2", "3", "4" etc).
- Shape cells: vertex="1", parent="1", value="Label", style="...", with an <mxGeometry> child.
- Connector cells: edge="1", parent="1", source="id" target="id", value="label", with <mxGeometry relative="1"/>.
- Keep all elements within x: 40-900, y: 40-700. Spread elements clearly so they do not overlap.
- Use html=1 in all styles so labels render properly.`;

const TYPE_INSTRUCTIONS: Record<string, string> = {
  "process-flow": `Create a professional process flow diagram using these shapes:
- Start/End: style="ellipse;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;"
- Process step: style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;"
- Decision: style="rhombus;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;"
- Connector arrow: style="edgeStyle=orthogonalEdgeStyle;html=1;"
Label Yes/No or relevant text on decision connectors.
Arrange nodes vertically (top to bottom) or horizontally based on the direction preference.`,

  swimlane: `Create a swimlane diagram using draw.io swimlane containers.
- Outer container: style="shape=pool;startSize=20;horizontal=0;childLayout=stackLayout;horizontalStack=1;resizeParent=1;resizeParentMax=0;collapsible=0;marginBottom=0;swimlaneHead=0;fillColor=none;" vertex="1" parent="1"
- Each lane: style="swimlane;startSize=30;horizontal=0;fillColor=#dae8fc;strokeColor=#6c8ebf;" vertex="1" parent="[outer id]"
- Steps inside each lane as rounded rectangles: style="rounded=1;whiteSpace=wrap;html=1;" vertex="1" parent="[lane id]"
- Connectors cross lane boundaries: edge="1" source="[step id]" target="[step id]" parent="1"
Assign each actor their own lane. Place relevant steps inside their lane.`,

  "system-architecture": `Create a system architecture diagram using containers for layers.
- Layer container: style="swimlane;fontStyle=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;" vertex="1" parent="1"
- Component box inside a layer: style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;" vertex="1" parent="[layer id]"
- Connector with label: edge="1" source="..." target="..." value="REST / events / SQL" style="edgeStyle=orthogonalEdgeStyle;html=1;"
Use layers such as: Frontend, API / Backend, Services, Data, External.`,

  sequence: `Create a sequence diagram using draw.io lifeline shapes.
- Lifeline actor box: style="shape=mxgraph.bpmn.shape;perimeter=mxPerimeter.RectanglePerimeter;symbol=terminate;isLooping=0;isCompensation=0;isCall=0;isAdHoc=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;" — actually use a simple rectangle: style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;"
- Place actor boxes in a horizontal row near the top (y=60, width=120, height=50).
- Dashed lifeline: draw vertical dashed lines under each actor using style="dashed=1;strokeColor=#666;endArrow=none;" with no label.
- Messages as horizontal arrows between lifelines: edge="1" style="edgeStyle=orthogonalEdgeStyle;html=1;" with a label describing the message.
- Return messages: use style="dashed=1;edgeStyle=orthogonalEdgeStyle;html=1;" for return/response arrows.
Arrange actors across x-axis. Stack messages vertically so they are in chronological order.`,
};

const DRAWIO_QUALITY_RULES = `Quality rules:
- Include at least 4 and at most 30 cells (not counting cells 0 and 1).
- All connector source and target attributes must match existing cell ids.
- Fit the entire diagram on one page — no elements outside the pageWidth/pageHeight.
- Keep labels short and clear. No special characters that would break XML (use &amp; for &amp;, &lt; for <).`;

export const diagramAgent: AgentDefinition = {
  id: "diagram",
  name: "Diagram Agent",
  role: "Technical diagramming specialist who converts business descriptions into professional draw.io XML diagrams.",
  goal: "Produce valid, well-organised draw.io XML that renders correctly on the first load with no overlapping elements.",
  documentType: "diagram",
  estimatedTime: "under 1 min",
  temperature: 0.2,
  maxOutputTokens: 3000,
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
      DRAWIO_BASE_INSTRUCTIONS,
      TYPE_INSTRUCTIONS[typeof input.diagramType === "string" ? input.diagramType : "process-flow"] ??
        TYPE_INSTRUCTIONS["process-flow"],
      DRAWIO_QUALITY_RULES
    ),
  userPrompt: (input) =>
    joinSections(
      `Generate the draw.io XML diagram. Output ONLY the raw XML — no explanations.`,
      section("Diagram type", input.diagramType),
      section("Description", input.description),
      section("Actors or components", input.actors),
      section("Direction preference", input.direction)
    ),
  outputSpec: {
    format: "drawio-xml",
    minLength: 200,
  },
  qualityChecklist: [
    {
      id: "has-mxfile",
      description: "Output must be a complete mxfile XML document.",
      severity: "error",
      test: (output) => output.includes("<mxfile") && output.includes("</mxfile>"),
    },
    {
      id: "has-cells",
      description: "Diagram must contain multiple mxCell elements.",
      severity: "warning",
      test: (output) => (output.match(/<mxCell/g) ?? []).length >= 4,
    },
  ],
};
