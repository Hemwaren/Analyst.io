"use client";

import { useState } from "react";
import { Eraser, Sparkles } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import InputField from "@/components/ui/InputField";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import OutputPanel from "@/components/agents/OutputPanel";
import SlideDeckPreview from "@/components/agents/SlideDeckPreview";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { validateAgentInput } from "@/lib/agents/core/input-validator";
import { slideAgent } from "@/lib/agents/slide-agent";
import type { SlideDeck } from "@/lib/types";

export default function SlidesPage() {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({ slideCount: "8" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deck, setDeck] = useState<SlideDeck | null>(null);
  const [rawOutput, setRawOutput] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const handleGenerate = async () => {
    const validation = validateAgentInput(slideAgent.inputSchema, values);
    if (!validation.valid) {
      const errors: Record<string, string> = {};
      for (const fieldError of validation.errors) errors[fieldError.field] = fieldError.message;
      setFieldErrors(errors);
      toast({ title: "Check the highlighted fields", variant: "error" });
      return;
    }

    setLoading(true);
    setError(null);
    setDeck(null);
    setRawOutput("");
    setWarnings([]);
    setSavedDocumentId(null);

    try {
      const response = await fetch("/api/agents/slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: validation.cleaned }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.error ?? "Slide generation failed. Please try again.");
        return;
      }
      const formatted = (data.formatted ?? JSON.parse(data.output)) as SlideDeck;
      setDeck(formatted);
      setRawOutput(data.output);
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch {
      setError("Could not reach the Slide Agent. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setValues({ slideCount: "8" });
    setFieldErrors({});
    setDeck(null);
    setRawOutput("");
    setWarnings([]);
    setError(null);
    setSavedDocumentId(null);
  };

  const deckTitle = deck?.title || "Slide Deck";

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "AI Slides" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">AI Slide Generator</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Paste source content and the Slide Agent designs an export-ready deck structure: assertive
            titles, scannable bullets, speaker notes, and visual suggestions.
          </p>
        </div>
        <span className="rounded-full bg-softer px-3 py-1 text-[11px] font-semibold text-primary">
          Typical run: {slideAgent.estimatedTime}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <div className="border-b border-line px-5 py-3.5">
              <h2 className="text-sm font-bold text-ink">Inputs</h2>
            </div>
            <div className="space-y-4 px-5 py-5">
              <TextareaField
                label="Source Content"
                required
                rows={8}
                placeholder="Paste the report, notes, or analysis you want turned into slides."
                value={values.content ?? ""}
                onChange={(event) => setValue("content", event.target.value)}
                error={fieldErrors.content}
              />
              <InputField
                label="Audience"
                required
                placeholder="Executive steering committee"
                value={values.audience ?? ""}
                onChange={(event) => setValue("audience", event.target.value)}
                error={fieldErrors.audience}
              />
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="Number of Slides"
                  required
                  type="number"
                  min={3}
                  max={15}
                  value={values.slideCount ?? ""}
                  onChange={(event) => setValue("slideCount", event.target.value)}
                  error={fieldErrors.slideCount}
                  helpText="Between 3 and 15."
                />
                <SelectField
                  label="Style"
                  required
                  options={slideAgent.inputSchema.find((field) => field.name === "style")?.options ?? []}
                  placeholder="Select a style"
                  value={values.style ?? ""}
                  onChange={(event) => setValue("style", event.target.value)}
                  error={fieldErrors.style}
                />
              </div>
              <TextareaField
                label="Presentation Goal"
                required
                rows={2}
                placeholder="Get approval for phase two budget."
                value={values.goal ?? ""}
                onChange={(event) => setValue("goal", event.target.value)}
                error={fieldErrors.goal}
              />
              <div className="flex flex-wrap gap-2.5 pt-1">
                <GradientButton onClick={handleGenerate} loading={loading}>
                  <Sparkles size={15} />
                  {loading ? "Designing deck" : "Generate Slides"}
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
          <OutputPanel
            output={rawOutput}
            loading={loading}
            error={error}
            warnings={warnings}
            documentTitle={deckTitle}
            documentType="slides"
            savedDocumentId={savedDocumentId}
            onRetry={handleGenerate}
            onClear={() => {
              setDeck(null);
              setRawOutput("");
            }}
            onSave={() => setSaveOpen(true)}
            emptyTitle="Your deck appears here"
            emptyDescription="Provide source content, audience, and goal. The Slide Agent returns a structured deck with speaker notes you can save and export."
          >
            {deck ? <SlideDeckPreview deck={deck} /> : undefined}
          </OutputPanel>
        </div>
      </div>

      <SaveToWorkspaceDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        content={rawOutput}
        documentType="slides"
        agentType="slides"
        defaultTitle={deckTitle}
        onSaved={(documentId) => setSavedDocumentId(documentId)}
      />
    </div>
  );
}
