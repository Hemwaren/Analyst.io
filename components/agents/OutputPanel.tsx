"use client";

import { useState } from "react";
import { Check, Copy, Eraser, FileOutput, Save, ShieldCheck } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";
import ExportMenu from "./ExportMenu";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import GlassButton from "@/components/ui/GlassButton";
import GradientButton from "@/components/ui/GradientButton";
import { useToast } from "@/components/ui/toast";

interface OutputPanelProps {
  output: string;
  loading: boolean;
  error: string | null;
  errorDetails?: string[];
  warnings?: string[];
  documentTitle: string;
  documentType: string;
  savedDocumentId?: string | null;
  onRetry?: () => void;
  onClear?: () => void;
  onSave?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  children?: React.ReactNode;
}

// Right-hand output card shared by all generator tools. Handles the four
// states: empty, loading, error, and rendered output with actions.
export default function OutputPanel({
  output,
  loading,
  error,
  errorDetails,
  warnings = [],
  documentTitle,
  documentType,
  savedDocumentId,
  onRetry,
  onClear,
  onSave,
  emptyTitle = "Output appears here",
  emptyDescription = "Fill in the inputs and select Generate. The agent validates, drafts, and quality checks the result before showing it.",
  children,
}: OutputPanelProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast({ title: "Copied to clipboard", variant: "success" });
    } catch {
      toast({ title: "Copy failed", description: "Your browser blocked clipboard access.", variant: "error" });
    }
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col rounded-card-lg border border-line bg-surface shadow-purple-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <h2 className="text-sm font-bold text-ink">Generated Output</h2>
        {output && !loading && !error ? (
          <div className="flex flex-wrap items-center gap-2">
            <GlassButton size="sm" onClick={handleCopy}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </GlassButton>
            {onClear ? (
              <GlassButton size="sm" onClick={onClear}>
                <Eraser size={13} />
                Clear
              </GlassButton>
            ) : null}
            <ExportMenu
              title={documentTitle}
              content={output}
              documentType={documentType}
              documentId={savedDocumentId}
            />
            {onSave ? (
              <GradientButton size="sm" onClick={onSave}>
                <Save size={13} />
                Save to Workspace
              </GradientButton>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {loading ? (
          <LoadingState title="The agent is working" />
        ) : error ? (
          <ErrorState message={error} details={errorDetails} onRetry={onRetry} />
        ) : output ? (
          <>
            {warnings.length > 0 ? (
              <div className="mb-4 rounded-card border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
                  <ShieldCheck size={12} />
                  Quality checker notes
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-amber-700">
                  {warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {children ?? <MarkdownRenderer content={output} />}
          </>
        ) : (
          <EmptyState icon={FileOutput} title={emptyTitle} description={emptyDescription} />
        )}
      </div>
    </div>
  );
}
