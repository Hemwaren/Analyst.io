import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { brdAgent } from "@/lib/agents/brd-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(brdAgent);
