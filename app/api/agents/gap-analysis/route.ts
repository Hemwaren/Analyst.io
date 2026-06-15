import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { gapAnalysisAgent } from "@/lib/agents/gap-analysis-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(gapAnalysisAgent);
