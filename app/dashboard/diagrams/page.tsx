"use client";

import { useState } from "react";
import { Eraser, PencilRuler, Sparkles, Workflow } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import DiagramEditor from "@/components/diagrams/DiagramEditor";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { validateAgentInput } from "@/lib/agents/core/input-validator";
import { diagramAgent, DIAGRAM_TYPES } from "@/lib/agents/diagram-agent";

export default function DiagramsPage() {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({ diagramType: "process-flow", direction: "TD" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [initialContent, setInitialContent] = useState<string | null>(null);
  const [sceneKey, setSceneKey] = useState(0);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveContent, setSaveContent] = useState("");
  const [savedDocumentId, setSavedDocumentId] = useState<string | null>(null);

  const setValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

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
      setInitialContent(data.output);
      setCanvasOpen(true);
      setSceneKey((key) => key + 1);
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch {
      setError("Could not reach the Diagram Agent. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBlankCanvas = () => {
    setError(null);
    setWarnings([]);
    setInitialContent(null);
    setSavedDocumentId(null);
    setCanvasOpen(true);
    setSceneKey((key) => key + 1);
  };

  const handleClear = () => {
    setValues({ diagramType: "process-flow", direction: "TD" });
    setFieldErrors({});
    setInitialContent(null);
    setWarnings([]);
    setError(null);
    setCanvasOpen(false);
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
            Describe a process and the Diagram Agent draws it on an editable canvas. Move shapes, add
            text, draw freehand, then save it. Reopen any saved diagram to keep editing.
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
                <GlassButton onClick={handleBlankCanvas} disabled={loading}>
                  <PencilRuler size={14} />
                  Blank canvas
                </GlassButton>
                <GlassButton onClick={handleClear} disabled={loading}>
                  <Eraser size={14} />
                  Clear
                </GlassButton>
              </div>
              {warnings.length > 0 ? (
                <div className="rounded-card border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-700">
                  {warnings.join(" ")}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="min-h-[420px] overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
            {loading ? (
              <LoadingState
                title="The Diagram Agent is working"
                messages={[
                  "Reading your description",
                  "Choosing nodes and edges",
                  "Laying out the canvas",
                  "Preparing editable shapes",
                ]}
              />
            ) : error ? (
              <ErrorState message={error} onRetry={handleGenerate} />
            ) : canvasOpen ? (
              <DiagramEditor
                key={sceneKey}
                initialContent={initialContent}
                title={diagramTitle}
                saveLabel="Save to Workspace"
                onSave={(content) => {
                  setSaveContent(content);
                  setSaveOpen(true);
                }}
              />
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-12 text-center">
                <div className="gradient-soft flex h-12 w-12 items-center justify-center rounded-card">
                  <Workflow size={22} className="text-primary" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-ink">Your editable diagram appears here</h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
                  Describe a process and generate it, or open a blank canvas to draw from scratch like a
                  whiteboard.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <SaveToWorkspaceDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        content={saveContent}
        documentType="diagram"
        agentType="diagram"
        defaultTitle={diagramTitle}
        onSaved={(documentId) => setSavedDocumentId(documentId)}
      />
    </div>
  );
}
