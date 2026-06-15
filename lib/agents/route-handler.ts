import "server-only";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jsonError, readJsonBody, requireUser } from "@/lib/validators/api";
import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { runAgent } from "./core/agent-runner";

// Factory producing the POST handler for an agent API route. Every agent
// endpoint shares the same contract:
//   request body: { input: Record<string, value> }
//   response:     { success, output, formatted?, warnings, runId, model }
export function createAgentRouteHandler(agent: AgentDefinition) {
  return async function POST(request: NextRequest): Promise<NextResponse> {
    const auth = await requireUser();
    if ("response" in auth) return auth.response;
    const { supabase, user } = auth.ctx;

    const body = await readJsonBody(request);
    if (!body) {
      return jsonError("Invalid request body.", 400);
    }

    const input = (body.input && typeof body.input === "object" ? body.input : body) as AgentInput;

    const result = await runAgent({ agent, input, userId: user.id, supabase });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          fieldErrors: result.fieldErrors ?? [],
          validationErrors: result.validationErrors ?? [],
        },
        { status: result.statusCode }
      );
    }

    return NextResponse.json({
      success: true,
      agent: agent.id,
      output: result.output,
      formatted: result.formatted ?? null,
      warnings: result.warnings,
      runId: result.runId,
      model: result.model,
      tokenInput: result.tokenInput,
      tokenOutput: result.tokenOutput,
    });
  };
}
