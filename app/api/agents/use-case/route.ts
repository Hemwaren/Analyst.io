import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { useCaseAgent } from "@/lib/agents/use-case-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(useCaseAgent);
