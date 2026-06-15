"use client";

import { useState } from "react";
import { Eraser, Presentation, Sparkles } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import InputField from "@/components/ui/InputField";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import SlideEditor from "@/components/slides/SlideEditor";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { validateAgentInput } from "@/lib/agents/core/input-validator";
import { slideAgent } from "@/lib/agents/slide-agent";
import { DEFAULT_THEME, buildEditableDeck } from "@/lib/slides/deck";
import type { EditableDeck, SemanticDeck } from "@/lib/types";

export default function SlidesPage() {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({ slideCount: "8" });
  const [brandPrimary, setBrandPrimary] = useState(DEFAULT_THEME.primary);
  const [brandAccent, setBrandAccent] = useState(DEFAULT_THEME.accent);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deck, setDeck] = useState<EditableDeck | null>(null);
  const [deckKey, setDeckKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveContent, setSaveContent] = useState("");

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
      const semantic = (data.formatted ?? JSON.parse(data.output)) as SemanticDeck;
      const built = buildEditableDeck(semantic, { primary: brandPrimary, accent: brandAccent });
      setDeck(built);
      setDeckKey((key) => key + 1);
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
    setError(null);
  };

  const deckTitle = deck?.title || "Slide Deck";

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "AI Slides" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">AI Slide Generator</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Generate a branded deck, then edit it right here: move and restyle text, change colours, add
            slides, and export to PDF. Reopen any saved deck to keep editing.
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
                rows={7}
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
              <TextareaField
                label="Brand Guideline (optional)"
                rows={3}
                placeholder="Describe the company brand: tone of voice, naming, do's and don'ts."
                value={values.brandNotes ?? ""}
                onChange={(event) => setValue("brandNotes", event.target.value)}
                helpText="Used to shape tone. Set exact brand colours below."
              />
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-muted">
                  Brand primary
                  <input
                    type="color"
                    value={brandPrimary}
                    onChange={(event) => setBrandPrimary(event.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border border-line bg-transparent p-0.5"
                    aria-label="Brand primary colour"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-muted">
                  Brand accent
                  <input
                    type="color"
                    value={brandAccent}
                    onChange={(event) => setBrandAccent(event.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border border-line bg-transparent p-0.5"
                    aria-label="Brand accent colour"
                  />
                </label>
              </div>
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
          <div className="min-h-[420px] overflow-hidden rounded-card-lg border border-line bg-surface shadow-purple-sm">
            {loading ? (
              <LoadingState
                title="The Slide Agent is designing your deck"
                messages={[
                  "Reading your source content",
                  "Choosing layouts per slide",
                  "Writing assertive titles",
                  "Applying your brand colours",
                ]}
              />
            ) : error ? (
              <ErrorState message={error} onRetry={handleGenerate} />
            ) : deck ? (
              <SlideEditor
                key={deckKey}
                initialDeck={deck}
                title={deckTitle}
                saveLabel="Save to Workspace"
                onSave={(content) => {
                  setSaveContent(content);
                  setSaveOpen(true);
                }}
              />
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-12 text-center">
                <div className="gradient-soft flex h-12 w-12 items-center justify-center rounded-card">
                  <Presentation size={22} className="text-primary" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-ink">Your editable deck appears here</h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
                  Provide source content, audience, and goal. The Slide Agent designs the deck and you edit
                  it live, just like a presentation tool.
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
        documentType="slides"
        agentType="slides"
        defaultTitle={deckTitle}
      />
    </div>
  );
}
