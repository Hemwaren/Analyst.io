import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

const SECTIONS = [
  "Executive Summary",
  "Project Background",
  "Business Objectives",
  "Stakeholder Analysis",
  "Scope",
  "Functional Requirements",
  "Non-Functional Requirements",
  "Assumptions",
  "Dependencies",
  "Risks",
  "Glossary",
];

export const brdAgent: AgentDefinition = {
  id: "brd",
  name: "BRD Agent",
  role: "Senior business analyst specialising in business requirements documentation for enterprise technology programmes.",
  goal: "Produce a complete, decision-ready Business Requirements Document that a delivery team could take into design and estimation without further clarification.",
  documentType: "brd",
  estimatedTime: "2 to 4 min",
  temperature: 0.4,
  maxOutputTokens: 4096,
  inputSchema: [
    {
      name: "projectName",
      label: "Project Name",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 140,
      placeholder: "Payment Gateway Integration",
    },
    {
      name: "background",
      label: "Project Background",
      type: "textarea",
      required: true,
      minLength: 30,
      maxLength: 6000,
      rows: 5,
      placeholder: "Describe the current situation, the business problem, and why this project exists now.",
      helpText: "Two to five sentences are enough. The agent expands this into a full background.",
    },
    {
      name: "objectives",
      label: "Objectives",
      type: "textarea",
      required: true,
      minLength: 15,
      maxLength: 4000,
      rows: 4,
      placeholder: "Reduce checkout failures by 30 percent. Support local payment methods. Go live before Q4.",
    },
    {
      name: "stakeholders",
      label: "Stakeholders",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 3000,
      rows: 3,
      placeholder: "Head of Payments, Finance Operations, Engineering, Compliance, Customer Support",
    },
    {
      name: "scope",
      label: "Scope",
      type: "textarea",
      required: true,
      minLength: 15,
      maxLength: 4000,
      rows: 4,
      placeholder: "In scope: card and wallet payments, refunds. Out of scope: subscription billing.",
    },
    {
      name: "constraints",
      label: "Constraints",
      type: "textarea",
      required: false,
      maxLength: 3000,
      rows: 3,
      placeholder: "Budget cap, fixed deadline, regulatory requirements, existing vendor contracts.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce a Business Requirements Document with exactly these H2 sections, in this order:\n${SECTIONS.map(
        (sectionTitle, index) => `${index + 1}. ## ${sectionTitle}`
      ).join("\n")}`,
      `Section guidance:
- Executive Summary: three to five sentences a sponsor could read in isolation.
- Business Objectives: numbered objectives, each measurable or verifiable, derived from the stated objectives.
- Stakeholder Analysis: a Markdown table with columns Stakeholder, Role or Interest, Influence, Engagement Approach. Only use stakeholders provided or clearly implied.
- Scope: split into "In Scope" and "Out of Scope" subsections with bullet lists.
- Functional Requirements: numbered requirements with IDs FR-01, FR-02, and so on. Each requirement must be a single testable statement using "shall".
- Non-Functional Requirements: numbered with IDs NFR-01 onward, covering relevant categories such as performance, security, availability, usability, and compliance.
- Assumptions and Dependencies: bullet lists of concrete items.
- Risks: a Markdown table with columns Risk, Likelihood, Impact, Mitigation.
- Glossary: a Markdown table defining domain terms actually used in this document.`,
      `Ground every statement in the provided input. Where the input is silent, make conservative, clearly reasonable analyst assumptions and record them in the Assumptions section rather than inventing specifics.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Create a Business Requirements Document for the following initiative.`,
      section("Project name", input.projectName),
      section("Project background", input.background),
      section("Objectives", input.objectives),
      section("Stakeholders", input.stakeholders),
      section("Scope notes", input.scope),
      section("Constraints", input.constraints)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: SECTIONS,
    minLength: 1600,
  },
  qualityChecklist: [
    {
      id: "functional-ids",
      description: "Functional requirements should use FR-XX identifiers.",
      severity: "error",
      test: (output) => /FR-\d{2}/.test(output),
    },
    {
      id: "nfr-ids",
      description: "Non-functional requirements should use NFR-XX identifiers.",
      severity: "error",
      test: (output) => /NFR-\d{2}/.test(output),
    },
    {
      id: "mentions-project",
      description: "The document should reference the project name.",
      severity: "warning",
      test: (output, input) =>
        typeof input.projectName === "string"
          ? output.toLowerCase().includes(String(input.projectName).toLowerCase().slice(0, 20))
          : true,
    },
    {
      id: "stakeholder-table",
      description: "Stakeholder analysis should include a Markdown table.",
      severity: "warning",
      test: (output) => /\|.*\|/.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
