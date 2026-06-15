import type { AgentDefinition } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

export const userStoryAgent: AgentDefinition = {
  id: "user-story",
  name: "User Story Agent",
  role: "Agile business analyst who writes INVEST-compliant user stories with testable acceptance criteria.",
  goal: "Turn a feature idea into a small set of high quality user stories that a scrum team can refine and estimate immediately.",
  documentType: "user-story",
  estimatedTime: "1 to 2 min",
  temperature: 0.4,
  maxOutputTokens: 3000,
  inputSchema: [
    {
      name: "userRole",
      label: "User Role",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 120,
      placeholder: "Finance manager",
    },
    {
      name: "feature",
      label: "Feature",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 4000,
      rows: 4,
      placeholder: "Approve supplier invoices from a mobile device.",
    },
    {
      name: "benefit",
      label: "Benefit",
      type: "textarea",
      required: true,
      minLength: 5,
      maxLength: 2000,
      rows: 3,
      placeholder: "Invoices stop waiting in queues and payment runs are never blocked.",
    },
    {
      name: "context",
      label: "Additional Context",
      type: "textarea",
      required: false,
      maxLength: 4000,
      rows: 3,
      placeholder: "Existing systems, edge cases, compliance rules, personas, non-functional needs.",
    },
  ],
  systemInstructions: () =>
    joinSections(
      `Produce between 3 and 5 user stories that decompose the feature into independently valuable slices.`,
      `Structure the response exactly like this:
- Start with "## User Stories" followed by a one paragraph overview.
- Then one H3 per story: "### Story 1: <short name>".
- Inside each story include, in order:
  1. The story statement in bold: **As a** <role>, **I want** <capability>, **so that** <benefit>.
  2. An "Acceptance Criteria" H4 with 3 to 5 scenarios, each written as Given, When, Then on separate lines using bold keywords: **Given** ..., **When** ..., **Then** ...
  3. A "Definition of Done" H4 with a checklist of 4 to 6 items using "- [ ]" syntax covering testing, documentation, accessibility, and review.`,
      `Stories must be vertical slices, not horizontal technical layers. Keep each story small enough to deliver in one sprint.`
    ),
  userPrompt: (input) =>
    joinSections(
      `Write user stories for the following feature.`,
      section("Primary user role", input.userRole),
      section("Feature", input.feature),
      section("Benefit", input.benefit),
      section("Additional context", input.context)
    ),
  outputSpec: {
    format: "markdown",
    requiredSections: ["User Stories"],
    minLength: 700,
  },
  qualityChecklist: [
    {
      id: "story-count",
      description: "There should be between 3 and 5 stories.",
      severity: "error",
      test: (output) => {
        const count = (output.match(/###\s*Story\s*\d+/gi) ?? []).length;
        return count >= 3 && count <= 5;
      },
    },
    {
      id: "story-format",
      description: "Each story should follow the As a, I want, so that format.",
      severity: "error",
      test: (output) => /as a/i.test(output) && /i want/i.test(output) && /so that/i.test(output),
    },
    {
      id: "gwt",
      description: "Acceptance criteria should use Given, When, Then scenarios.",
      severity: "error",
      test: (output) => /given/i.test(output) && /when/i.test(output) && /then/i.test(output),
    },
    {
      id: "dod",
      description: "Each story should include a Definition of Done.",
      severity: "warning",
      test: (output) => /definition of done/i.test(output),
    },
    qualityRules.noPlaceholders,
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
