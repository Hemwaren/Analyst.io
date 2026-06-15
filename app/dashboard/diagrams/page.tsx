"use client";

import { useCallback, useState } from "react";
import { Check, Copy, Download, Eraser, Save, Sparkles } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import MermaidPreview from "@/components/diagrams/MermaidPreview";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { validateAgentInput } from "@/lib/agents/core/input-validator";
import { diagramAgent, DIAGRAM_TYPES } from "@/lib/agents/diagram-agent";
import { runExport } from "@/lib/exports";
import { Workflow } from "lucide-react";

export default function DiagramsPage() {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({ diagramType: "process-flow", direction: "TD" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savedDocumentId, setSavedDocumentId] = useState<string | null>(null);

  const setValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleRendered = useCallback((svg: string) => setSvgMarkup(svg), []);

  const handleGenerate = async () => {
    const validation = validateAgentInput(diagramAgent.inputSchema, values);
    if (!validation.valid) {
      const errors: Record<string, string> = {};
      for (const fieldError of validation.errors) errors[fieldError.field] = fieldError.message;
      setFieldErrors(errors);
      toast({ title: "Check the highlighted fields", variant: "error" });
      return;
    }

    setLoading(true);
    setError(null);
    setCode("");
    setSvgMarkup(null);
    setWarnings([]);
    setSavedDocumentId(null);

    try {
      const response = await fetch("/api/agents/diagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: validation.cleaned }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.error ?? "Diagram generation failed. Please try again.");
        return;
      }
      setCode(data.output);
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch {
      setError("Could not reach the Diagram Agent. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast({ title: "Mermaid code copied", variant: "success" });
    } catch {
      toast({ title: "Copy failed", variant: "error" });
    }
  };

  const handleExportSvg = async () => {
    const outcome = await runExport({
      exportType: "svg",
      title: diagramTitle,
      content: code,
      documentId: savedDocumentId,
      svgMarkup,
    });
    toast({
      title: outcome.ok ? "SVG exported" : "Export not available",
      description: outcome.message,
      variant: outcome.ok ? "success" : "error",
    });
  };

  const handleClear = () => {
    setValues({ diagramType: "process-flow", direction: "TD" });
    setFieldErrors({});
    setCode("");
    setSvgMarkup(null);
    setWarnings([]);
    setError(null);
    setSavedDocumentId(null);
  };

  const typeLabel = DIAGRAM_TYPES.find((type) => type.value === values.diagramType)?.label ?? "Diagram";
  const diagramTitle = `${typeLabel}: ${String(values.description ?? "").slice(0, 50) || "Untitled"}`;

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Diagram Builder" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">AI Diagram Builder</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Describe a process or system and the Diagram Agent produces valid Mermaid.js code, rendered
            instantly in the browser.
          </p>
        </div>
        <span className="rounded-full bg-softer px-3 py-1 text-[11px] font-semibold text-primary">
          Typical run: {diagramAgent.estimatedTime}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <div className="border-b border-line px-5 py-3.5">
              <h2 className="text-sm font-bold text-ink">Inputs</h2>
            </div>
            <div className="space-y-4 px-5 py-5">
              <SelectField
                label="Diagram Type"
                required
                options={DIAGRAM_TYPES.map((type) => ({ value: type.value, label: type.label }))}
                value={values.diagramType ?? ""}
                onChange={(event) => setValue("diagramType", event.target.value)}
                error={fieldErrors.diagramType}
              />
              <TextareaField
                label="Process or System Description"
                required
                rows={6}
                placeholder="Describe the steps, decisions, systems, or journey you want to visualise."
                value={values.description ?? ""}
                onChange={(event) => setValue("description", event.target.value)}
                error={fieldErrors.description}
              />
              <TextareaField
                label="Actors or Components"
                rows={2}
                placeholder="Customer, Support agent, CRM, Billing system"
                value={values.actors ?? ""}
                onChange={(event) => setValue("actors", event.target.value)}
                error={fieldErrors.actors}
              />
              <SelectField
                label="Direction Preference"
                options={[
                  { value: "TD", label: "Top to bottom" },
                  { value: "LR", label: "Left to right" },
                ]}
                value={values.direction ?? ""}
                onChange={(event) => setValue("direction", event.target.value)}
              />
              <div className="flex flex-wrap gap-2.5 pt-1">
                <GradientButton onClick={handleGenerate} loading={loading}>
                  <Sparkles size={15} />
                  {loading ? "Drawing" : "Generate Diagram"}
                </GradientButton>
                <GlassButton onClick={handleClear} disabled={loading}>
                  <Eraser size={14} />
                  Clear
                </GlassButton>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="flex min-h-[420px] flex-col rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <h2 className="text-sm font-bold text-ink">Diagram Preview</h2>
              {code && !loading && !error ? (
                <div className="flex flex-wrap gap-2">
                  <GlassButton size="sm" onClick={handleCopy}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copied" : "Copy code"}
                  </GlassButton>
                  <GlassButton size="sm" onClick={handleExportSvg} disabled={!svgMarkup}>
                    <Download size={13} />
                    Export SVG
                  </GlassButton>
                  <GradientButton size="sm" onClick={() => setSaveOpen(true)}>
                    <Save size={13} />
                    Save to Workspace
                  </GradientButton>
                </div>
              ) : null}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {loading ? (
                <LoadingState
                  title="The Diagram Agent is working"
                  messages={[
                    "Reading your description",
                    "Choosing nodes and edges",
                    "Writing Mermaid syntax",
                    "Validating the diagram",
                  ]}
                />
              ) : error ? (
                <ErrorState message={error} onRetry={handleGenerate} />
              ) : code ? (
                <>
                  {warnings.length > 0 ? (
                    <div className="rounded-card border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-700">
                      {warnings.join(" ")}
                    </div>
                  ) : null}
                  <MermaidPreview code={code} onRendered={handleRendered} />
                  <div>
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                      Mermaid source
                    </p>
                    <pre className="overflow-x-auto rounded-card border border-line bg-[#f8f7fc] px-4 py-3 text-[11.5px] leading-relaxed text-gray-800">
                      {code}
                    </pre>
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={Workflow}
                  title="Your diagram appears here"
                  description="Choose a diagram type, describe the flow, and the agent generates Mermaid code with a live preview."
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <SaveToWorkspaceDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        content={code}
        documentType="diagram"
        agentType="diagram"
        defaultTitle={diagramTitle}
        onSaved={(documentId) => setSavedDocumentId(documentId)}
      />
    </div>
  );
}
