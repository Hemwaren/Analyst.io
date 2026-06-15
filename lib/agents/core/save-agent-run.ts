import type { SupabaseClient } from "@supabase/supabase-js";
import type { AgentInput } from "./agent-types";

export interface SaveAgentRunParams {
  supabase: SupabaseClient;
  userId: string;
  agentType: string;
  input: AgentInput;
  output: string | null;
  status: "success" | "failed";
  model: string | null;
  tokenInput: number | null;
  tokenOutput: number | null;
}

const MAX_STORED_OUTPUT = 200000;
const MAX_STORED_INPUT_VALUE = 20000;

function compactInput(input: AgentInput): Record<string, unknown> {
  const compacted: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === "string" && value.length > MAX_STORED_INPUT_VALUE) {
      compacted[key] = `${value.slice(0, MAX_STORED_INPUT_VALUE)}... [truncated]`;
    } else {
      compacted[key] = value;
    }
  }
  return compacted;
}

// Persists an agent run for auditability. Logging must never break the
// user-facing response, so failures are swallowed after being reported
// to the server log.
export async function saveAgentRun(params: SaveAgentRunParams): Promise<string | null> {
  try {
    const { data, error } = await params.supabase
      .from("agent_runs")
      .insert({
        user_id: params.userId,
        agent_type: params.agentType,
        input: compactInput(params.input),
        output: params.output ? params.output.slice(0, MAX_STORED_OUTPUT) : null,
        status: params.status,
        model: params.model,
        token_input: params.tokenInput,
        token_output: params.tokenOutput,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[agent-run] failed to log run:", error.message);
      return null;
    }
    return (data as { id: string } | null)?.id ?? null;
  } catch (error) {
    console.error("[agent-run] unexpected logging error:", error);
    return null;
  }
}
