import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { copilotAgent } from "@/lib/agents/copilot-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(copilotAgent);
