import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";
import { qualityRules } from "./core/quality-checker";

export const WORKSPACE_TASKS = [
  { value: "suggest-title", label: "Suggest Document Title" },
  { value: "summarise-document", label: "Summarise Document" },
  { value: "suggest-organisation", label: "Suggest Organisation" },
] as const;

const TASK_INSTRUCTIONS: Record<string, string> = {
  "suggest-title": `Suggest one concise, professional document title for the provided content.
- Return only the title text on a single line.
- Maximum 80 characters. No quotes, no trailing punctuation, no commentary.
- Include the document type when obvious, for example "BRD: Payment Gateway Integration".`,
  "summarise-document": `Write a workspace summary of the provided document:
- "## Summary": three to four sentences.
- "## Highlights": up to five bullets with the most decision-relevant points.
Keep it under 200 words total.`,
  "suggest-organisation": `Given the document content and the list of existing projects and folders, recommend where to file it:
- "## Recommendation": name the best matching project and folder, or state that a new one is needed and propose its name.
- "## Reasoning": two or three bullets.
Only reference projects and folders from the provided lists, plus any new ones you propose.`,
};

function taskOf(input: AgentInput): string {
  const task = typeof input.task === "string" ? input.task : "suggest-title";
  return TASK_INSTRUCTIONS[task] ? task : "suggest-title";
}

export const workspaceAgent: AgentDefinition = {
  id: "workspace",
  name: "Workspace Agent",
  role: "Knowledge management assistant for the document workspace, handling titling, summarisation, and filing recommendations.",
  goal: "Keep the analyst's workspace organised with sharp titles, faithful summaries, and sensible filing suggestions.",
  documentType: "note",
  estimatedTime: "under 30 sec",
  temperature: 0.3,
  maxOutputTokens: 800,
  inputSchema: [
    {
      name: "task",
      label: "Task",
      type: "select",
      required: true,
      options: WORKSPACE_TASKS.map((task) => ({ value: task.value, label: task.label })),
    },
    {
      name: "content",
      label: "Document Content",
      type: "textarea",
      required: true,
      minLength: 20,
      maxLength: 24000,
      rows: 6,
    },
    {
      name: "documentType",
      label: "Document Type",
      type: "text",
      required: false,
      maxLength: 60,
    },
    {
      name: "projects",
      label: "Existing Projects",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 2,
    },
    {
      name: "folders",
      label: "Existing Folders",
      type: "textarea",
      required: false,
      maxLength: 2000,
      rows: 2,
    },
  ],
  systemInstructions: (input) => TASK_INSTRUCTIONS[taskOf(input)],
  userPrompt: (input) =>
    joinSections(
      section("Document type", input.documentType),
      section("Existing projects", input.projects),
      section("Existing folders", input.folders),
      section("Document content", input.content)
    ),
  outputSpec: {
    format: "markdown",
    minLength: 3,
  },
  qualityChecklist: [
    {
      id: "title-length",
      description: "Suggested titles should be one short line.",
      severity: "error",
      test: (output, input) => {
        if (taskOf(input) !== "suggest-title") return true;
        const lines = output.trim().split("\n").filter(Boolean);
        return lines.length === 1 && lines[0].length <= 110;
      },
    },
    qualityRules.noEmDash,
    qualityRules.noApology,
  ],
};
