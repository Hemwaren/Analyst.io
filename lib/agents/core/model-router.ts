import type { AgentId } from "./agent-types";

// Model routing policy for the workspace.
// Heavy long-form generation runs on the large model. Shorter structured
// tasks run on the small model for speed and cost.
const LARGE_MODEL_AGENTS: AgentId[] = ["brd", "gap-analysis", "use-case", "slides", "diagram", "datalens"];

const DEFAULT_LARGE_MODEL = "gpt-4o";
const DEFAULT_SMALL_MODEL = "gpt-4o-mini";

export function resolveModelForAgent(agentId: AgentId): string {
  const large = process.env.OPENAI_MODEL_LARGE?.trim() || DEFAULT_LARGE_MODEL;
  const small = process.env.OPENAI_MODEL_SMALL?.trim() || DEFAULT_SMALL_MODEL;
  return LARGE_MODEL_AGENTS.includes(agentId) ? large : small;
}
