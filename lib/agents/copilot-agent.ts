import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

export const COPILOT_TASKS = [
  { value: "chat", label: "General Analysis Question" },
  { value: "summarise", label: "Document Summariser" },
  { value: "jargon", label: "Jargon Translator" },
  { value: "email", label: "Stakeholder Email Drafter" },
  { value: "actions", label: "Meeting Notes to Action Items" },
] as const;

const TASK_INSTRUCTIONS: Record<string, string> = {
  chat: `Answer the analyst's question directly and practically. Structure longer answers with short headings or bullets. Recommend concrete next steps where useful.`,
  summarise: `Summarise the provided document for a busy stakeholder:
- Start with "## Summary" containing a three to five sentence overview.
- Then "## Key Points" with the most important facts as bullets.
- Then "## Decisions and Open Questions" listing decisions made and questions still open. If none exist, state that explicitly.
Preserve figures, dates, and names exactly as written.`,
  jargon: `Rewrite the provided text in plain business language a non-technical stakeholder understands:
- Start with "## Plain Language Version" containing the rewrite.
- Then "## Term Glossary" as a Markdown table with columns Term, Plain Meaning, covering each technical term you translated.
Keep the meaning intact. Do not oversimplify numbers or commitments.`,
  email: `Draft a professional stakeholder email based on the provided content:
- Start with "## Email Draft".
- Include a "Subject:" line, a greeting, a short purposeful body with bullets where helpful, a clear call to action, and a sign-off placeholder "[Your name]".
Match the requested tone and audience. Keep it under 250 words unless the content demands more.`,
  actions: `Convert the meeting notes into structured outcomes:
- Start with "## Action Items" as a Markdown table with columns Action, Owner, Due, Priority. Use "Unassigned" or "Not stated" where the notes are silent. Never invent owners or dates.
- Then "## Decisions" as bullets.
- Then "## Open Questions" as bullets.`,
};

function taskOf(input: AgentInput): string {
  const task = typeof input.task === "string" ? input.task : "chat";
  return TASK_INSTRUCTIONS[task] ? task : "chat";
}

export const copilotAgent: AgentDefinition = {
  id: "copilot",
  name: "Copilot Agent",
  role: "Versatile senior business analysis copilot covering summarisation, plain language translation, stakeholder communication, and meeting follow up.",
  goal: "Give analysts fast, reliable help on everyday analysis tasks with output they can use without editing.",
  documentType: "copilot",
  estimatedTime: "under 1 min",
  temperature: 0.5,
  maxOutputTokens: 2500,
  inputSchema: [
    {
      name: "task",
      label: "Task Type",
      type: "select",
      required: true,
      options: COPILOT_TASKS.map((task) => ({ value: task.value, label: task.label })),
    },
    {
      name: "content",
      label: "Content",
      type: "textarea",
      required: true,
      minLength: 3,
      maxLength: 24000,
      rows: 6,
      placeholder: "Paste the document, notes, or question here.",
    },
    {
      name: "tone",
      label: "Tone",
      type: "select",
      required: false,
      options: [
        { value: "professional", label: "Professional" },
        { value: "friendly", label: "Friendly" },
        { value: "formal", label: "Formal" },
        { value: "direct", label: "Direct" },
      ],
    },
    {
      name: "audience",
      label: "Audience",
      type: "text",
      required: false,
      maxLength: 200,
      placeholder: "Executive sponsor, delivery team, client PMO",
    },
    {
      name: "history",
      label: "Conversation History",
      type: "textarea",
      required: false,
      maxLength: 16000,
      rows: 3,
    },
  ],
  systemInstructions: (input) =>
    joinSections(
      TASK_INSTRUCTIONS[taskOf(input)],
      typeof input.history === "string" && input.history
        ? `Earlier conversation context, use it to stay consistent:\n${input.history}`
        : ""
    ),
  userPrompt: (input) =>
    joinSections(
      section("Tone", input.tone),
      section("Audience", input.audience),
      section("Content", input.content)
    ),
  outputSpec: {
    format: "markdown",
    minLength: 60,
  },
  qualityChecklist: [
    {
      id: "email-subject",
      description: "Email drafts should include a subject line.",
      severity: "error",
      test: (output, input) => (taskOf(input) === "email" ? /subject\s*:/i.test(output) : true),
    },
    {
      id: "actions-table",
      description: "Action item output should include a table with owners.",
      severity: "error",
      test: (output, input) => (taskOf(input) === "actions" ? /\|.*\|/.test(output) : true),
    },
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
