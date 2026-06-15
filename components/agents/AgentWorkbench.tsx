"use client";

import { useMemo, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";
import Breadcrumb, { type Crumb } from "@/components/ui/Breadcrumb";
import InputField from "@/components/ui/InputField";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import OutputPanel from "./OutputPanel";
import SaveToWorkspaceDialog from "./SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { validateAgentInput } from "@/lib/agents/core/input-validator";
import type { AgentInputField } from "@/lib/agents/core/agent-types";

export interface WorkbenchAgentMeta {
  id: string;
  name: string;
  description: string;
  documentType: string;
  estimatedTime: string;
  endpoint: string;
  inputSchema: AgentInputField[];
  defaultTitle?: (values: Record<string, string>) => string;
}

interface AgentWorkbenchProps {
  agent: WorkbenchAgentMeta;
  breadcrumbs: Crumb[];
}

// Shared two-panel generator page used by every BA Suite tool. The left card
// renders the agent input schema as a form; the right card shows the
// validated, quality-checked output with copy, save, and export actions.
export default function AgentWorkbench({ agent, breadcrumbs }: AgentWorkbenchProps) {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savedDocumentId, setSavedDocumentId] = useState<string | null>(null);

  const visibleFields = useMemo(
    () => agent.inputSchema.filter((field) => field.type !== "json" && field.name !== "history"),
    [agent.inputSchema]
  );

  const setValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((current) => {
        const next = { ...current };
        delete next[name];
        return next;
      });
    }
  };

  const handleGenerate = async () => {
    // Client side validation mirrors the server, using the same validator.
    const validation = validateAgentInput(visibleFields, values);
    if (!validation.valid) {
      const errors: Record<string, string> = {};
      for (const fieldError of validation.errors) errors[fieldError.field] = fieldError.message;
      setFieldErrors(errors);
      toast({
        title: "Check the highlighted fields",
        description: "Some required inputs are missing or too short.",
        variant: "error",
      });
      return;
    }

    setLoading(true);
    setError(null);
    setErrorDetails([]);
    setOutput("");
    setWarnings([]);
    setSavedDocumentId(null);

    try {
      const response = await fetch(agent.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: validation.cleaned }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        if (Array.isArray(data.fieldErrors) && data.fieldErrors.length > 0) {
          const errors: Record<string, string> = {};
          for (const fieldError of data.fieldErrors) errors[fieldError.field] = fieldError.message;
          setFieldErrors(errors);
        }
        setError(data.error ?? "Generation failed. Please try again.");
        setErrorDetails(Array.isArray(data.validationErrors) ? data.validationErrors : []);
        return;
      }

      setOutput(data.output);
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch {
      setError("Could not reach the agent service. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setValues({});
    setFieldErrors({});
    setOutput("");
    setWarnings([]);
    setError(null);
    setErrorDetails([]);
    setSavedDocumentId(null);
  };

  const defaultTitle = agent.defaultTitle
    ? agent.defaultTitle(values)
    : values[visibleFields[0]?.name ?? ""] || agent.name;

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={breadcrumbs} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">{agent.name.replace(" Agent", "")}</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">{agent.description}</p>
        </div>
        <span className="rounded-full bg-softer px-3 py-1 text-[11px] font-semibold text-primary">
          Typical run: {agent.estimatedTime}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Input form card */}
        <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
          <div className="border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-bold text-ink">Inputs</h2>
          </div>
          <div className="space-y-4 px-5 py-5">
            {visibleFields.map((field) => {
              const shared = {
                label: field.label,
                required: field.required,
                error: fieldErrors[field.name],
                helpText: field.helpText,
                placeholder: field.placeholder,
              };
              if (field.type === "textarea") {
                return (
                  <TextareaField
                    key={field.name}
                    {...shared}
                    rows={field.rows ?? 4}
                    value={values[field.name] ?? ""}
                    onChange={(event) => setValue(field.name, event.target.value)}
                  />
                );
              }
              if (field.type === "select") {
                return (
                  <SelectField
                    key={field.name}
                    {...shared}
                    options={field.options ?? []}
                    placeholder={field.required ? "Select an option" : "Optional"}
                    value={values[field.name] ?? ""}
                    onChange={(event) => setValue(field.name, event.target.value)}
                  />
                );
              }
              return (
                <InputField
                  key={field.name}
                  {...shared}
                  type={field.type === "number" ? "number" : "text"}
                  min={field.min}
                  max={field.max}
                  value={values[field.name] ?? ""}
                  onChange={(event) => setValue(field.name, event.target.value)}
                />
              );
            })}

            <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
              <GradientButton onClick={handleGenerate} loading={loading}>
                <Sparkles size={15} />
                {loading ? "Generating" : "Generate"}
              </GradientButton>
              <GlassButton onClick={handleClear} disabled={loading}>
                <Eraser size={14} />
                Clear
              </GlassButton>
            </div>
          </div>
        </div>

        {/* Output card */}
        <OutputPanel
          output={output}
          loading={loading}
          error={error}
          errorDetails={errorDetails}
          warnings={warnings}
          documentTitle={defaultTitle}
          documentType={agent.documentType}
          savedDocumentId={savedDocumentId}
          onRetry={handleGenerate}
          onClear={() => {
            setOutput("");
            setWarnings([]);
          }}
          onSave={() => setSaveOpen(true)}
        />
      </div>

      <SaveToWorkspaceDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        content={output}
        documentType={agent.documentType}
        agentType={agent.id}
        defaultTitle={defaultTitle}
        onSaved={(documentId) => setSavedDocumentId(documentId)}
      />
    </div>
  );
}
