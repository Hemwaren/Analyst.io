import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

const SECTIONS = [
  "Executive Summary",
  "AS-IS Analysis",
  "TO-BE Analysis",
  "Identified Gaps",
  "Root Cause Analysis",
  "Impact Assessment",
  "Recommended Actions",
  "Roadmap",
  "Risks",
  "Success Metrics",
];

export const gapAnalysisAgent: AgentDefinition = {
  id: "gap-analysis",
  name: "Gap Analysis Agent",
  role: "Management consultant specialising in business process improvement and target operating model design.",
  goal: "Produce a rigorous gap analysis that moves from current state evidence to prioritised, actionable recommendations.",
  documentType: "gap-analysis",
  estimatedTime: "2 to 3 min",
  temperature: 0.4,
  maxOutputTokens: 4096,
  inputSchema: [
    {
      name: "processName",
      label: "Process Name",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 140,
      placeholder: "Customer Onboarding",
    },
    {
      name: "currentState",
      label: "Current State",
      type: "textarea",
      required: true,
      minLength: 30,
      maxLength: 6000,
      rows: 5,
      placeholder: "How the process works today: steps, systems, teams, pain points, cycle times.",
    },
    {
      name: "desiredState",
      label: "Desired State",
      type: "textarea",
      required: true,
      minLength: 20,
      maxLength: 6000,
      rows: 5,
      placeholder: "The target outcome: what good looks like, target metrics, capabilities needed.",
    },
    {
      name: "context",
      label: "Context",
      type: "textarea",
      required: false,
      maxLength: 4000,
      rows: 3,
      placeholder: "Industry, organisation size, constraints, drivers for change, prior attempts.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce a gap analysis report with exactly these H2 sections, in this order:\n${SECTIONS.map(
        (sectionTitle) => `## ${sectionTitle}`
      ).join("\n")}`,
      `Section guidance:
- AS-IS Analysis: structure the current state into process, people, technology, and data observations.
- TO-BE Analysis: describe the target state with the same structure so gaps line up cleanly.
- Identified Gaps: a Markdown table with columns Gap ID, Gap Description, Category, Severity. Use IDs GAP-01 onward.
- Root Cause Analysis: for each significant gap, identify underlying causes, not symptoms.
- Impact Assessment: business impact of leaving each major gap unaddressed, quantified where the input allows.
- Recommended Actions: numbered, each tied to the gap IDs it closes, with an effort estimate of Low, Medium, or High.
- Roadmap: phase the actions into Now (0 to 3 months), Next (3 to 6 months), and Later (6 months plus).
- Risks: a Markdown table with columns Risk, Likelihood, Impact, Mitigation.
- Success Metrics: measurable indicators with baseline and target where the input allows.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Perform a gap analysis for the following process.`,
      section("Process name", input.processName),
      section("Current state", input.currentState),
      section("Desired state", input.desiredState),
      section("Additional context", input.context)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: SECTIONS,
    minLength: 1400,
  },
  qualityChecklist: [
    {
      id: "gap-ids",
      description: "Gaps should be identified with GAP-XX identifiers.",
      severity: "error",
      test: (output) => /GAP-\d{2}/.test(output),
    },
    {
      id: "has-table",
      description: "The report should include at least one Markdown table.",
      severity: "warning",
      test: (output) => /\|.*\|/.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
