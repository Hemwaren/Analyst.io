import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { workspaceAgent } from "@/lib/agents/workspace-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(workspaceAgent);
