import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

const SECTIONS = [
  "Functional Acceptance Criteria",
  "Scenarios",
  "Edge Cases",
  "Validation Rules",
  "Completion Checklist",
];

export const acceptanceCriteriaAgent: AgentDefinition = {
  id: "acceptance-criteria",
  name: "Acceptance Criteria Agent",
  role: "Quality focused business analyst who turns requirements into precise, testable acceptance criteria.",
  goal: "Produce acceptance criteria that leave no ambiguity for developers and testers, covering happy paths, edge cases, and validation rules.",
  documentType: "acceptance-criteria",
  estimatedTime: "1 to 2 min",
  temperature: 0.3,
  maxOutputTokens: 3000,
  inputSchema: [
    {
      name: "featureName",
      label: "Feature Name",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 140,
      placeholder: "Password reset",
    },
    {
      name: "requirement",
      label: "Requirement Description",
      type: "textarea",
      required: true,
      minLength: 20,
      maxLength: 5000,
      rows: 4,
      placeholder: "Users can reset a forgotten password using an emailed link that expires after one hour.",
    },
    {
      name: "userRole",
      label: "User Role",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 120,
      placeholder: "Registered user",
    },
    {
      name: "expectedBehaviour",
      label: "Expected Behaviour",
      type: "textarea",
      required: true,
      minLength: 15,
      maxLength: 4000,
      rows: 4,
      placeholder: "What should happen on success, on failure, and at each step.",
    },
    {
      name: "businessRules",
      label: "Business Rules",
      type: "textarea",
      required: false,
      maxLength: 4000,
      rows: 3,
      placeholder: "Constraints, limits, policies, security rules that govern this feature.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce acceptance criteria with exactly these H2 sections, in this order:\n${SECTIONS.map(
        (sectionTitle) => `## ${sectionTitle}`
      ).join("\n")}`,
      `Section guidance:
- Functional Acceptance Criteria: numbered criteria with IDs AC-01 onward. Each must be a single verifiable statement.
- Scenarios: Given, When, Then scenarios written with bold keywords (**Given**, **When**, **Then**), one H3 per scenario with a descriptive name. Cover the primary path and key failure paths.
- Edge Cases: bullet list of boundary conditions, concurrency issues, unusual inputs, and state conflicts, each with the expected system behaviour.
- Validation Rules: a Markdown table with columns Field or Input, Rule, Error Message.
- Completion Checklist: "- [ ]" checklist confirming criteria coverage, test data needs, and sign-off steps.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Write acceptance criteria for the following requirement.`,
      section("Feature name", input.featureName),
      section("Requirement description", input.requirement),
      section("User role", input.userRole),
      section("Expected behaviour", input.expectedBehaviour),
      section("Business rules", input.businessRules)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: SECTIONS,
    minLength: 800,
  },
  qualityChecklist: [
    {
      id: "ac-ids",
      description: "Criteria should use AC-XX identifiers.",
      severity: "error",
      test: (output) => /AC-\d{2}/.test(output),
    },
    {
      id: "gwt",
      description: "Scenarios should use Given, When, Then structure.",
      severity: "error",
      test: (output) => /given/i.test(output) && /when/i.test(output) && /then/i.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
