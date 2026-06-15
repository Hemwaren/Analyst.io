import type { AgentDefinition, AgentId } from "./core/agent-types";
import { brdAgent } from "./brd-agent";
import { userStoryAgent } from "./user-story-agent";
import { gapAnalysisAgent } from "./gap-analysis-agent";
import { acceptanceCriteriaAgent } from "./acceptance-criteria-agent";
import { rtmAgent } from "./rtm-agent";
import { useCaseAgent } from "./use-case-agent";
import { copilotAgent } from "./copilot-agent";
import { slideAgent } from "./slide-agent";
import { diagramAgent } from "./diagram-agent";
import { datalensAgent } from "./datalens-agent";
import { workspaceAgent } from "./workspace-agent";

// Central registry of every specialised agent in the workspace.
export const AGENT_REGISTRY: Record<AgentId, AgentDefinition> = {
  brd: brdAgent,
  "user-story": userStoryAgent,
  "gap-analysis": gapAnalysisAgent,
  "acceptance-criteria": acceptanceCriteriaAgent,
  rtm: rtmAgent,
  "use-case": useCaseAgent,
  copilot: copilotAgent,
  slides: slideAgent,
  diagram: diagramAgent,
  datalens: datalensAgent,
  workspace: workspaceAgent,
};

export function getAgent(id: AgentId): AgentDefinition {
  return AGENT_REGISTRY[id];
}
