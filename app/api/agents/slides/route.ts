import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { slideAgent } from "@/lib/agents/slide-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(slideAgent);
