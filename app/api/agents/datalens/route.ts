import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { datalensAgent } from "@/lib/agents/datalens-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(datalensAgent);
