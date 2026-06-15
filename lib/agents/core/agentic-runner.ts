import "server-only";

import OpenAI from "openai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { describeOpenAIError, getOpenAIClient, OpenAIConfigError, OPENAI_NOT_CONFIGURED_MESSAGE } from "@/lib/openai";
import { resolveModelForAgent } from "./model-router";
import { saveAgentRun } from "./save-agent-run";
import { retrieveContext } from "../rag/retrieve";
import { extractSearchableText } from "../rag/embeddings";

type Msg = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type Tool = OpenAI.Chat.Completions.ChatCompletionTool;

export interface AgenticChatParams {
  supabase: SupabaseClient;
  userId: string;
  question: string;
  history?: { role: "user" | "assistant"; content: string }[];
}

export interface AgenticSource {
  documentId: string;
  title: string;
}

export interface AgenticChatResult {
  success: boolean;
  output: string;
  sources: AgenticSource[];
  error?: string;
  statusCode?: number;
  runId?: string | null;
  model?: string;
}

const MAX_STEPS = 5;

const SYSTEM_PROMPT = `You are the Analyst.io Copilot, an agentic assistant for business analysts and tech consultants.

You can call tools to ground your answers in the user's own workspace:
- search_workspace: semantic search across the user's saved documents. Use this first whenever the question could relate to their work (their BRDs, user stories, analyses, diagrams, decks, dashboards).
- list_recent_documents: see the user's most recent documents by title and type.
- get_document: read the full text of a specific document by id when you need detail.

Working rules:
- Prefer grounded answers. When workspace results are relevant, base your answer on them and cite the document titles you used, like (source: Title).
- If a search returns nothing relevant, say so briefly, then answer from general business analysis expertise.
- Never invent the contents of a document you did not retrieve.
- Write in clear, professional business English. Never use emojis. Never use the em dash character; use commas, colons, or full stops.
- Be concise and practical. Use short headings or bullets for longer answers and recommend concrete next steps.`;

const TOOLS: Tool[] = [
  {
    type: "function",
    function: {
      name: "search_workspace",
      description: "Semantic search across the user's saved workspace documents. Returns the most relevant snippets.",
      parameters: {
        type: "object",
        properties: { query: { type: "string", description: "What to look for in the workspace." } },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_recent_documents",
      description: "List the user's most recently updated documents with their titles and types.",
      parameters: {
        type: "object",
        properties: { limit: { type: "number", description: "How many documents to list (max 15)." } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_document",
      description: "Read the full text of one workspace document by its id.",
      parameters: {
        type: "object",
        properties: { documentId: { type: "string", description: "The document id." } },
        required: ["documentId"],
      },
    },
  },
];

export async function runAgenticChat(params: AgenticChatParams): Promise<AgenticChatResult> {
  const { supabase, userId, question, history = [] } = params;
  const model = resolveModelForAgent("copilot");
  const sources: AgenticSource[] = [];
  const addSource = (source: AgenticSource) => {
    if (!sources.some((existing) => existing.documentId === source.documentId)) sources.push(source);
  };

  async function executeTool(name: string, rawArgs: string): Promise<string> {
    let args: Record<string, unknown> = {};
    try {
      args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
    } catch {
      args = {};
    }

    if (name === "search_workspace") {
      const query = typeof args.query === "string" ? args.query : question;
      const chunks = await retrieveContext(supabase, userId, query, 6);
      if (chunks.length === 0) return "No matching documents were found in the workspace.";
      return chunks
        .map((chunk) => {
          addSource({ documentId: chunk.documentId, title: chunk.title });
          return `Document: ${chunk.title} (id: ${chunk.documentId})\n${chunk.content}`;
        })
        .join("\n\n---\n\n");
    }

    if (name === "list_recent_documents") {
      const limit = Math.min(Math.max(Number(args.limit) || 8, 1), 15);
      const { data } = await supabase
        .from("documents")
        .select("id, title, type, updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(limit);
      if (!data || data.length === 0) return "The workspace has no documents yet.";
      return data
        .map((doc) => `- ${doc.title} [type: ${doc.type}, id: ${doc.id}]`)
        .join("\n");
    }

    if (name === "get_document") {
      const documentId = typeof args.documentId === "string" ? args.documentId : "";
      const { data } = await supabase
        .from("documents")
        .select("id, title, type, content")
        .eq("id", documentId)
        .eq("user_id", userId)
        .single();
      if (!data) return "Document not found.";
      addSource({ documentId: data.id, title: data.title });
      const text = extractSearchableText(data.type, data.title, data.content ?? "");
      return text.slice(0, 6000);
    }

    return `Unknown tool: ${name}`;
  }

  const messages: Msg[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.slice(-8).map((message) => ({ role: message.role, content: message.content }) as Msg),
    { role: "user", content: question },
  ];

  let tokenInput = 0;
  let tokenOutput = 0;
  let finalText = "";

  try {
    const client = getOpenAIClient();

    for (let step = 0; step < MAX_STEPS; step += 1) {
      const lastStep = step === MAX_STEPS - 1;
      const completion = await client.chat.completions.create({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 1800,
        tools: TOOLS,
        tool_choice: lastStep ? "none" : "auto",
      });

      tokenInput += completion.usage?.prompt_tokens ?? 0;
      tokenOutput += completion.usage?.completion_tokens ?? 0;

      const choice = completion.choices[0]?.message;
      if (!choice) break;

      const toolCalls = choice.tool_calls ?? [];
      if (toolCalls.length === 0 || lastStep) {
        finalText = choice.content ?? "";
        break;
      }

      messages.push(choice as Msg);
      for (const call of toolCalls) {
        if (call.type !== "function") continue;
        const result = await executeTool(call.function.name, call.function.arguments);
        messages.push({ role: "tool", tool_call_id: call.id, content: result });
      }
    }

    if (!finalText.trim()) {
      finalText = "I could not find enough information to answer that. Please add more detail or save relevant documents to your workspace.";
    }

    const runId = await saveAgentRun({
      supabase,
      userId,
      agentType: "copilot",
      input: { task: "chat", question },
      output: finalText,
      status: "success",
      model,
      tokenInput: tokenInput || null,
      tokenOutput: tokenOutput || null,
    });

    return { success: true, output: finalText, sources, runId, model };
  } catch (error) {
    if (error instanceof OpenAIConfigError) {
      return { success: false, output: "", sources: [], error: OPENAI_NOT_CONFIGURED_MESSAGE, statusCode: 503 };
    }
    const message = error instanceof Error ? error.message : "Unknown error.";
    console.error("[copilot:agentic] failed:", message);
    return {
      success: false,
      output: "",
      sources: [],
      error: describeOpenAIError(error) ?? "The Copilot request failed. Please try again.",
      statusCode: 502,
    };
  }
}
