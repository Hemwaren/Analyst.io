import type { AgentDefinition, AgentInput, ChatMessage } from "./agent-types";

// Global writing standards applied to every agent in the workspace.
const HOUSE_STYLE = `Writing standards that apply to everything you produce:
- Write in clear, confident, professional business English.
- Be specific and grounded in the provided input. Never invent stakeholder names, figures, or systems that were not implied by the input.
- Never use emojis.
- Never use the em dash character. Use commas, colons, or full stops instead.
- Do not mention that you are an AI model and do not add meta commentary about the task.
- Do not wrap the entire response in a code fence unless the output format explicitly requires it.`;

const FORMAT_GUIDANCE: Record<string, string> = {
  markdown: `Output format: GitHub flavoured Markdown only. Use "##" for top level sections and "###" for subsections. Use bullet lists and tables where they improve clarity. Do not include any preamble before the first heading.`,
  json: `Output format: a single valid JSON object and nothing else. No Markdown, no code fences, no commentary. All property names must use double quotes.`,
  mermaid: `Output format: valid Mermaid.js code only. No Markdown fences, no commentary, no explanation. The first line must be the diagram declaration.`,
};

// Builds the final message array for an agent call by combining the agent
// identity, role, goal, global standards, format rules, and the agent
// specific prompt planning logic.
export function buildAgentMessages(agent: AgentDefinition, input: AgentInput): ChatMessage[] {
  const systemParts = [
    `You are ${agent.name}, a specialised agent inside Analyst.io, an AI workspace for business analysts and tech consultants.`,
    `Agent role: ${agent.role}`,
    `Agent goal: ${agent.goal}`,
    HOUSE_STYLE,
    FORMAT_GUIDANCE[agent.outputSpec.format],
    agent.systemInstructions(input),
  ];

  return [
    { role: "system", content: systemParts.filter(Boolean).join("\n\n") },
    { role: "user", content: agent.userPrompt(input) },
  ];
}

// Builds a corrective retry message when the first response failed
// structural validation, giving the model one chance to repair its output.
export function buildRetryMessages(
  agent: AgentDefinition,
  input: AgentInput,
  previousOutput: string,
  validationErrors: string[]
): ChatMessage[] {
  const base = buildAgentMessages(agent, input);
  return [
    ...base,
    { role: "assistant", content: previousOutput.slice(0, 12000) },
    {
      role: "user",
      content: `Your previous response failed validation for these reasons:\n${validationErrors
        .map((error) => `- ${error}`)
        .join(
          "\n"
        )}\n\nRegenerate the complete response and fix every issue. Follow the required output format exactly. Return the full corrected output, not only the fixed parts.`,
    },
  ];
}

// Utility used by agents to render optional fields inside user prompts.
export function section(label: string, value: AgentInput[string]): string {
  if (value === undefined || value === null || value === "") return "";
  const text = typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
  return `${label}:\n${text}`;
}

export function joinSections(...parts: string[]): string {
  return parts.filter((part) => part && part.trim().length > 0).join("\n\n");
}
