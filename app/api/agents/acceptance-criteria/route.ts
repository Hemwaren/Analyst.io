import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { acceptanceCriteriaAgent } from "@/lib/agents/acceptance-criteria-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(acceptanceCriteriaAgent);
