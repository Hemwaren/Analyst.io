import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jsonError, readJsonBody, requireUser } from "@/lib/validators/api";
import { runAgenticChat } from "@/lib/agents/core/agentic-runner";

export const maxDuration = 60;

// POST /api/copilot/chat  { question, history? }
// Agentic Copilot: a tool-calling loop that can search and read the user's
// workspace (RAG) before answering.
export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { supabase, user } = auth.ctx;

  const body = await readJsonBody(request);
  if (!body) return jsonError("Invalid request body.", 400);

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) return jsonError("Please enter a question.", 400);

  const rawHistory = Array.isArray(body.history) ? (body.history as unknown[]) : [];
  const history = rawHistory
    .map((item) => {
      if (item && typeof item === "object" && "role" in item && "content" in item) {
        const role = (item as { role: unknown }).role;
        const content = (item as { content: unknown }).content;
        if ((role === "user" || role === "assistant") && typeof content === "string") {
          return { role, content };
        }
      }
      return null;
    })
    .filter((item): item is { role: "user" | "assistant"; content: string } => item !== null)
    .slice(-8);

  const result = await runAgenticChat({ supabase, userId: user.id, question, history });

  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: result.statusCode ?? 502 });
  }

  return NextResponse.json({
    success: true,
    output: result.output,
    sources: result.sources,
    runId: result.runId,
    model: result.model,
  });
}
