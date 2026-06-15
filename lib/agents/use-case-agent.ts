import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

const SECTIONS = [
  "Use Case Title",
  "Actor",
  "Goal",
  "Preconditions",
  "Main Success Scenario",
  "Alternative Flows",
  "Exception Flows",
  "Postconditions",
];

export const useCaseAgent: AgentDefinition = {
  id: "use-case",
  name: "Use Case Agent",
  role: "Systems analyst who writes formal use case specifications in the Cockburn style.",
  goal: "Produce a precise use case specification with complete main, alternative, and exception flows that developers can implement against.",
  documentType: "use-case",
  estimatedTime: "1 to 3 min",
  temperature: 0.3,
  maxOutputTokens: 3000,
  inputSchema: [
    {
      name: "actor",
      label: "Actor",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 120,
      placeholder: "Customer service agent",
    },
    {
      name: "feature",
      label: "System Feature",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 4000,
      rows: 3,
      placeholder: "Process a product return and issue a refund.",
    },
    {
      name: "goal",
      label: "Goal",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 2000,
      rows: 2,
      placeholder: "Complete a return so the customer is refunded and stock is updated.",
    },
    {
      name: "preconditions",
      label: "Preconditions",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 2,
      placeholder: "Agent is authenticated. Order exists and is within the return window.",
    },
    {
      name: "mainFlow",
      label: "Main Flow",
      type: "textarea",
      required: false,
      maxLength: 4000,
      rows: 4,
      placeholder: "Known happy path steps, if any. The agent completes and formalises them.",
    },
    {
      name: "alternativeFlow",
      label: "Alternative Flow",
      type: "textarea",
      required: false,
      maxLength: 4000,
      rows: 3,
      placeholder: "Known variations, for example exchange instead of refund.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce a use case specification with exactly these H2 sections, in this order:\n${SECTIONS.map(
        (sectionTitle) => `## ${sectionTitle}`
      ).join("\n")}`,
      `Section guidance:
- Use Case Title: a UC-01 identifier plus a verb phrase title.
- Actor: primary actor plus any secondary actors or systems.
- Preconditions: numbered list of states that must hold before the use case starts.
- Main Success Scenario: numbered steps alternating actor intent and system response. Each step is one action. Aim for 6 to 12 steps.
- Alternative Flows: each flow labelled with the branching step, for example "A1 at step 4: Customer chooses exchange", followed by its numbered steps and where it rejoins the main flow.
- Exception Flows: same structure with labels E1, E2 for error conditions, including how the system recovers.
- Postconditions: separate "Success" and "Failure" guarantees.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Write a formal use case specification.`,
      section("Primary actor", input.actor),
      section("System feature", input.feature),
      section("Goal", input.goal),
      section("Known preconditions", input.preconditions),
      section("Known main flow", input.mainFlow),
      section("Known alternative flows", input.alternativeFlow)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: SECTIONS,
    minLength: 800,
  },
  qualityChecklist: [
    {
      id: "uc-id",
      description: "The use case should have a UC-XX identifier.",
      severity: "warning",
      test: (output) => /UC-\d{2}/.test(output),
    },
    {
      id: "numbered-steps",
      description: "The main success scenario should contain numbered steps.",
      severity: "error",
      test: (output) => /^\s*[1-9]\d*\.\s/m.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
