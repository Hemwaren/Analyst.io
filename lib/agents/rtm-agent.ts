import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

const REQUIRED_COLUMNS = [
  "Requirement ID",
  "Requirement Description",
  "Business Objective",
  "Feature or Module",
  "Test Case",
  "Priority",
  "Status",
  "Owner",
];

export const rtmAgent: AgentDefinition = {
  id: "rtm",
  name: "RTM Agent",
  role: "Business analyst specialising in requirements traceability and audit readiness.",
  goal: "Produce a complete requirements traceability matrix that links every requirement to objectives, features, and test cases.",
  documentType: "rtm",
  estimatedTime: "1 to 2 min",
  temperature: 0.2,
  maxOutputTokens: 3500,
  inputSchema: [
    {
      name: "projectName",
      label: "Project Name",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 140,
      placeholder: "Claims Portal Replacement",
    },
    {
      name: "objectives",
      label: "Business Objectives",
      type: "textarea",
      required: true,
      minLength: 15,
      maxLength: 4000,
      rows: 3,
      placeholder: "One objective per line.",
    },
    {
      name: "requirements",
      label: "Requirement List",
      type: "textarea",
      required: true,
      minLength: 20,
      maxLength: 8000,
      rows: 6,
      placeholder: "One requirement per line. IDs are added automatically if missing.",
    },
    {
      name: "features",
      label: "Features or Modules",
      type: "textarea",
      required: true,
      minLength: 5,
      maxLength: 3000,
      rows: 3,
      placeholder: "Login, Claims intake, Document upload, Reporting",
    },
    {
      name: "testCases",
      label: "Test Cases",
      type: "textarea",
      required: false,
      maxLength: 6000,
      rows: 3,
      placeholder: "Known test cases, one per line. Leave empty to let the agent propose TC IDs.",
    },
    {
      name: "stakeholders",
      label: "Stakeholders",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 2,
      placeholder: "Owners to assign requirements to, for example BA team, QA lead, Product owner.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce a requirements traceability matrix as a single Markdown document:
- Start with "## Requirements Traceability Matrix" followed by one short introduction paragraph naming the project.
- Then output one Markdown table with exactly these columns in this order: ${REQUIRED_COLUMNS.join(" | ")}.
- One row per requirement from the input. Assign sequential IDs REQ-001, REQ-002, and so on, preserving any IDs already present in the input.
- Map each requirement to the most relevant business objective and feature from the input. If test cases were provided, map them; otherwise propose test case IDs in the form TC-001 with a short name.
- Priority must be one of High, Medium, Low based on objective criticality. Status must be "Not Started" unless the input states otherwise. Owner comes from the stakeholder list, or "Unassigned" when none fits.
- After the table, add a "## Coverage Notes" section: bullets calling out requirements without clear objective coverage and objectives without requirements.`,
      `Never omit a requirement from the input. Never invent requirements that are not in the input.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Build a requirements traceability matrix.`,
      section("Project name", input.projectName),
      section("Business objectives", input.objectives),
      section("Requirements", input.requirements),
      section("Features or modules", input.features),
      section("Test cases", input.testCases),
      section("Stakeholders", input.stakeholders)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: ["Requirements Traceability Matrix", "Coverage Notes"],
    minLength: 500,
  },
  qualityChecklist: [
    {
      id: "table-columns",
      description: "The matrix must contain every required column.",
      severity: "error",
      test: (output) => {
        const headerLine = output
          .split("\n")
          .find((line) => line.includes("|") && /requirement id/i.test(line));
        if (!headerLine) return false;
        return REQUIRED_COLUMNS.every((column) => new RegExp(column, "i").test(headerLine));
      },
    },
    {
      id: "table-separator",
      description: "The matrix must be a valid Markdown table.",
      severity: "error",
      test: (output) => /\|\s*:?-{3,}/.test(output),
    },
    {
      id: "req-ids",
      description: "Requirements should use REQ-XXX identifiers.",
      severity: "error",
      test: (output) => /REQ-\d{3}/.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
