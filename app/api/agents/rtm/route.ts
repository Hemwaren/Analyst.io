import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { rtmAgent } from "@/lib/agents/rtm-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(rtmAgent);
