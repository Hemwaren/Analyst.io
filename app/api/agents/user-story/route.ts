import { createAgentRouteHandler } from "@/lib/agents/route-handler";
import { userStoryAgent } from "@/lib/agents/user-story-agent";

export const maxDuration = 120;
export const POST = createAgentRouteHandler(userStoryAgent);
