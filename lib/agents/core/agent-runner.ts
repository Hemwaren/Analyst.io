import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { describeOpenAIError, getOpenAIClient, OpenAIConfigError, OPENAI_NOT_CONFIGURED_MESSAGE } from "@/lib/openai";
import type { AgentDefinition, AgentInput, AgentRunResult, ChatMessage } from "./agent-types";
import { validateAgentInput } from "./input-validator";
import { buildAgentMessages, buildRetryMessages } from "./prompt-builder";
import { validateAgentOutput } from "./output-validator";
import { runQualityChecks } from "./quality-checker";
import { resolveModelForAgent } from "./model-router";
import { saveAgentRun } from "./save-agent-run";

export interface RunAgentParams {
  agent: AgentDefinition;
  input: AgentInput;
  userId: string;
  supabase: SupabaseClient;
}

interface ModelCallResult {
  text: string;
  tokenInput: number;
  tokenOutput: number;
}

async function callModel(
  agent: AgentDefinition,
  model: string,
  messages: ChatMessage[]
): Promise<ModelCallResult> {
  const client = getOpenAIClient();
  const completion = await client.chat.completions.create({
    model,
    messages,
    temperature: agent.temperature ?? 0.4,
    max_tokens: agent.maxOutputTokens ?? 4000,
    ...(agent.outputSpec.format === "json"
      ? { response_format: { type: "json_object" as const } }
      : {}),
  });

  return {
    text: completion.choices[0]?.message?.content ?? "",
    tokenInput: completion.usage?.prompt_tokens ?? 0,
    tokenOutput: completion.usage?.completion_tokens ?? 0,
  };
}

// Executes the complete agent pipeline for one request:
// input validation, prompt planning, model call, output validation with one
// corrective retry, quality checks, structured formatting, and run logging.
export async function runAgent(params: RunAgentParams): Promise<AgentRunResult> {
  const { agent, input, userId, supabase } = params;

  // 1. Input validation against the agent schema.
  const inputValidation = validateAgentInput(agent.inputSchema, input);
  if (!inputValidation.valid) {
    return {
      success: false,
      error: "Some inputs need attention before the agent can run.",
      statusCode: 400,
      fieldErrors: inputValidation.errors,
    };
  }
  const cleaned = inputValidation.cleaned;

  // 2. Model routing.
  const model = resolveModelForAgent(agent.id);

  let totalTokenInput = 0;
  let totalTokenOutput = 0;
  let lastRawOutput = "";

  const logFailure = async (errorNote: string) => {
    return saveAgentRun({
      supabase,
      userId,
      agentType: agent.id,
      input: cleaned,
      output: lastRawOutput ? lastRawOutput : `[error] ${errorNote}`,
      status: "failed",
      model,
      tokenInput: totalTokenInput || null,
      tokenOutput: totalTokenOutput || null,
    });
  };

  try {
    // 3. Prompt planning and first model call.
    const messages = buildAgentMessages(agent, cleaned);
    let call = await callModel(agent, model, messages);
    totalTokenInput += call.tokenInput;
    totalTokenOutput += call.tokenOutput;
    lastRawOutput = call.text;

    // 4. Output validation and quality checking, with one corrective retry.
    let outputValidation = validateAgentOutput(agent, call.text);
    let quality = outputValidation.valid
      ? runQualityChecks(agent, outputValidation.normalized, cleaned)
      : { passed: true, failures: [], warnings: [] };

    const structuralIssues = [
      ...(!outputValidation.valid ? outputValidation.errors : []),
      ...(!quality.passed ? quality.failures : []),
    ];

    if (structuralIssues.length > 0) {
      const retryMessages = buildRetryMessages(agent, cleaned, call.text, structuralIssues);
      call = await callModel(agent, model, retryMessages);
      totalTokenInput += call.tokenInput;
      totalTokenOutput += call.tokenOutput;
      lastRawOutput = call.text;

      outputValidation = validateAgentOutput(agent, call.text);
      quality = outputValidation.valid
        ? runQualityChecks(agent, outputValidation.normalized, cleaned)
        : { passed: true, failures: [], warnings: [] };
    }

    if (!outputValidation.valid) {
      const runId = await logFailure(outputValidation.errors.join(" "));
      return {
        success: false,
        error: "The agent could not produce a valid structured output. Please try again.",
        statusCode: 502,
        validationErrors: outputValidation.errors,
        runId,
      };
    }

    const normalized = outputValidation.normalized;

    // 5. Structured formatting.
    let formatted: unknown = undefined;
    if (agent.formatOutput) {
      try {
        formatted = agent.formatOutput(normalized);
      } catch {
        const runId = await logFailure("Structured formatting failed.");
        return {
          success: false,
          error: "The agent output could not be formatted. Please try again.",
          statusCode: 502,
          runId,
        };
      }
    }

    // 6. Persist the successful run.
    const runId = await saveAgentRun({
      supabase,
      userId,
      agentType: agent.id,
      input: cleaned,
      output: normalized,
      status: "success",
      model,
      tokenInput: totalTokenInput || null,
      tokenOutput: totalTokenOutput || null,
    });

    // 7. Return the final output with quality notes.
    return {
      success: true,
      output: normalized,
      formatted,
      warnings: [...quality.failures, ...quality.warnings],
      runId,
      model,
      tokenInput: totalTokenInput || null,
      tokenOutput: totalTokenOutput || null,
    };
  } catch (error) {
    if (error instanceof OpenAIConfigError) {
      return { success: false, error: OPENAI_NOT_CONFIGURED_MESSAGE, statusCode: 503 };
    }

    const message = error instanceof Error ? error.message : "Unknown model error.";
    console.error(`[agent:${agent.id}] run failed:`, message);
    const runId = await logFailure(message);

    const specific = describeOpenAIError(error);
    return {
      success: false,
      error: specific ?? "The AI request failed. Please check your connection and try again.",
      statusCode: 502,
      runId,
    };
  }
}
