import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { diagramAgent } from "@/lib/agents/diagram-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(diagramAgent);
