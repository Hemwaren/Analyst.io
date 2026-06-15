"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileSearch,
  Languages,
  ListTodo,
  Mail,
  SendHorizontal,
  Sparkles,
} from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SelectField from "@/components/ui/SelectField";
import InputField from "@/components/ui/InputField";
import MarkdownRenderer from "@/components/agents/MarkdownRenderer";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import ExportMenu from "@/components/agents/ExportMenu";
import GlassButton from "@/components/ui/GlassButton";
import { useToast } from "@/components/ui/toast";
import { COPILOT_TASKS } from "@/lib/agents/copilot-agent";
import { cn } from "@/lib/utils/cn";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  task?: string;
  sources?: { documentId: string; title: string }[];
}

const QUICK_ACTIONS = [
  {
    task: "summarise",
    icon: FileSearch,
    title: "Document Summariser",
    description: "Condense long documents into key points and decisions.",
    placeholder: "Paste the document you want summarised.",
  },
  {
    task: "jargon",
    icon: Languages,
    title: "Jargon Translator",
    description: "Rewrite technical content in plain business language.",
    placeholder: "Paste the technical text to translate.",
  },
  {
    task: "email",
    icon: Mail,
    title: "Stakeholder Email Drafter",
    description: "Draft a clear, professional stakeholder email.",
    placeholder: "Describe what the email needs to communicate.",
  },
  {
    task: "actions",
    icon: ListTodo,
    title: "Meeting Notes to Action Items",
    description: "Extract actions, owners, and decisions from notes.",
    placeholder: "Paste your raw meeting notes.",
  },
];

function CopilotWorkspace() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [task, setTask] = useState("chat");
  const [tone, setTone] = useState("");
  const [audience, setAudience] = useState("");
  const [loading, setLoading] = useState(false);
  const [saveContent, setSaveContent] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialQuestionSent = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (content: string, selectedTask: string) => {
    const trimmed = content.trim();
    if (!trimmed) {
      toast({ title: "Enter some content first", variant: "error" });
      return;
    }
    setLoading(true);
    setMessages((current) => [...current, { role: "user", content: trimmed, task: selectedTask }]);
    setInput("");

    // Provide brief conversation context for continuity.
    const history = messages
      .slice(-6)
      .map((message) => `${message.role === "user" ? "User" : "Copilot"}: ${message.content.slice(0, 800)}`)
      .join("\n");
    const historyPairs = messages.slice(-8).map((message) => ({ role: message.role, content: message.content }));

    try {
      if (selectedTask === "chat") {
        // Agentic path: the Copilot can search and read the workspace (RAG).
        const response = await fetch("/api/copilot/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed, history: historyPairs }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          toast({ title: "Copilot request failed", description: data.error, variant: "error" });
          setMessages((current) => current.slice(0, -1));
          return;
        }
        setMessages((current) => [
          ...current,
          { role: "assistant", content: data.output, task: "chat", sources: data.sources ?? [] },
        ]);
        return;
      }

      const response = await fetch("/api/agents/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            task: selectedTask,
            content: trimmed,
            tone: tone || undefined,
            audience: audience || undefined,
            history: history || undefined,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        toast({ title: "Copilot request failed", description: data.error, variant: "error" });
        setMessages((current) => current.slice(0, -1));
        return;
      }
      setMessages((current) => [...current, { role: "assistant", content: data.output, task: selectedTask }]);
    } catch {
      toast({ title: "Copilot request failed", description: "Check your connection.", variant: "error" });
      setMessages((current) => current.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  // Handle a question handed over from the dashboard command bar.
  useEffect(() => {
    const question = searchParams.get("q");
    if (question && !initialQuestionSent.current) {
      initialQuestionSent.current = true;
      send(question, "chat");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeAction = QUICK_ACTIONS.find((action) => action.task === task);

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "AI Copilot" }]} />

      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">AI Copilot</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
          Your assistant for everyday analysis work. Pick a quick action or ask anything; every response
          can be saved to your workspace.
        </p>
      </div>

      <div className="mt-6 flex h-[calc(100vh-15.5rem)] min-h-[480px] flex-col rounded-card-lg border border-line bg-surface shadow-purple-sm">
        {/* Conversation area */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 && !loading ? (
            <div className="mx-auto max-w-2xl">
              <div className="text-center">
                <div className="gradient-primary mx-auto flex h-12 w-12 items-center justify-center rounded-card shadow-purple-lg">
                  <Sparkles size={22} className="text-white" />
                </div>
                <h2 className="mt-4 text-base font-extrabold text-ink">How can I help you analyse today?</h2>
                <p className="mt-1.5 text-xs text-muted">
                  Choose a quick action below or type a question to begin.
                </p>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action.task}
                    type="button"
                    onClick={() => setTask(action.task)}
                    className={cn(
                      "rounded-card-lg border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-purple-md",
                      task === action.task ? "border-brand bg-softer shadow-purple-sm" : "border-line bg-surface"
                    )}
                  >
                    <action.icon size={17} className="text-primary" />
                    <h3 className="mt-2.5 text-xs font-bold text-ink">{action.title}</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{action.description}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((message, index) => (
                <div key={index} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                  {message.role === "user" ? (
                    <div className="gradient-primary max-w-[85%] rounded-card-lg rounded-br-md px-4 py-3 text-sm leading-relaxed text-white shadow-purple-md">
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  ) : (
                    <div className="max-w-[92%] rounded-card-lg rounded-bl-md border border-line bg-background px-5 py-4 shadow-purple-sm">
                      <MarkdownRenderer content={message.content} />
                      {message.sources && message.sources.length > 0 ? (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10.5px] font-semibold text-muted">Sources</span>
                          {message.sources.map((source) => (
                            <Link
                              key={source.documentId}
                              href={`/dashboard/workspace-library/documents/${source.documentId}`}
                              className="rounded-full border border-line bg-softer px-2 py-0.5 text-[10.5px] font-semibold text-deep transition hover:border-brand"
                            >
                              {source.title}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                        <GlassButton
                          size="sm"
                          onClick={() => {
                            navigator.clipboard
                              .writeText(message.content)
                              .then(() => toast({ title: "Copied to clipboard", variant: "success" }))
                              .catch(() => toast({ title: "Copy failed", variant: "error" }));
                          }}
                        >
                          Copy
                        </GlassButton>
                        <ExportMenu title="Copilot Output" content={message.content} documentType="copilot" />
                        <GlassButton size="sm" onClick={() => setSaveContent(message.content)}>
                          Save to Workspace
                        </GlassButton>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {loading ? (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2.5 rounded-card-lg border border-line bg-background px-5 py-3.5 shadow-purple-sm">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"
                          style={{ animationDelay: `${dot * 0.15}s` }}
                        />
                      ))}
                    </span>
                    <span className="text-xs font-medium text-muted">Copilot is thinking</span>
                  </div>
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-line bg-surface/95 px-4 py-4 backdrop-blur sm:px-6">
          <div className="mx-auto max-w-3xl space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <SelectField
                label="Task"
                options={COPILOT_TASKS.map((item) => ({ value: item.value, label: item.label }))}
                value={task}
                onChange={(event) => setTask(event.target.value)}
              />
              {task === "email" ? (
                <>
                  <SelectField
                    label="Tone"
                    options={[
                      { value: "professional", label: "Professional" },
                      { value: "friendly", label: "Friendly" },
                      { value: "formal", label: "Formal" },
                      { value: "direct", label: "Direct" },
                    ]}
                    placeholder="Optional"
                    value={tone}
                    onChange={(event) => setTone(event.target.value)}
                  />
                  <InputField
                    label="Audience"
                    placeholder="Executive sponsor"
                    value={audience}
                    onChange={(event) => setAudience(event.target.value)}
                  />
                </>
              ) : null}
            </div>
            <div className="glass flex items-end gap-2.5 rounded-card-lg p-2.5 shadow-purple-sm">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send(input, task);
                  }
                }}
                rows={2}
                placeholder={activeAction?.placeholder ?? "Ask the Copilot anything about your analysis work..."}
                className="max-h-40 w-full resize-y bg-transparent px-2 py-1.5 text-sm leading-relaxed text-ink outline-none placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => send(input, task)}
                disabled={loading}
                className="gradient-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-white shadow-purple-md transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                aria-label="Send message"
              >
                <SendHorizontal size={16} />
              </button>
            </div>
            <p className="text-[10.5px] text-muted">Enter to send, Shift and Enter for a new line.</p>
          </div>
        </div>
      </div>

      <SaveToWorkspaceDialog
        open={saveContent !== null}
        onClose={() => setSaveContent(null)}
        content={saveContent ?? ""}
        documentType="copilot"
        agentType="copilot"
        defaultTitle="Copilot Output"
      />
    </div>
  );
}

export default function CopilotPage() {
  return (
    <Suspense>
      <CopilotWorkspace />
    </Suspense>
  );
}
