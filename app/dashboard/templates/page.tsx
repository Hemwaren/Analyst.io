"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Eye, LayoutTemplate, Plus, Trash2 } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import InputField from "@/components/ui/InputField";
import TextareaField from "@/components/ui/TextareaField";
import SelectField from "@/components/ui/SelectField";
import Badge from "@/components/ui/Badge";
import MarkdownRenderer from "@/components/agents/MarkdownRenderer";
import { useToast } from "@/components/ui/toast";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { TemplateRow } from "@/lib/types";
import { formatRelative } from "@/lib/utils/dates";

const CATEGORIES = [
  { value: "requirements", label: "Requirements" },
  { value: "analysis", label: "Analysis" },
  { value: "communication", label: "Communication" },
  { value: "testing", label: "Testing" },
  { value: "other", label: "Other" },
];

export default function TemplatesPage() {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<TemplateRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TemplateRow | null>(null);
  const [working, setWorking] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("requirements");
  const [content, setContent] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("templates")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) {
        // Table missing or not readable: show the honest empty state.
        setAvailable(false);
        setTemplates([]);
      } else {
        setAvailable(true);
        setTemplates((data as TemplateRow[]) ?? []);
      }
    } catch {
      setAvailable(false);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (name.trim().length < 2 || content.trim().length < 10) {
      toast({
        title: "Template incomplete",
        description: "Give the template a name and at least a short content body.",
        variant: "error",
      });
      return;
    }
    setWorking(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");
      const { error } = await supabase.from("templates").insert({
        user_id: user.id,
        name: name.trim(),
        description: description.trim() || null,
        category,
        content: content.trim(),
      });
      if (error) throw new Error(error.message);
      toast({ title: "Template created", variant: "success" });
      setCreateOpen(false);
      setName("");
      setDescription("");
      setContent("");
      load();
    } catch (error) {
      toast({
        title: "Could not create template",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setWorking(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setWorking(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("templates").delete().eq("id", deleteTarget.id);
      if (error) throw new Error(error.message);
      toast({ title: "Template deleted", variant: "success" });
      setTemplates((current) => current.filter((template) => template.id !== deleteTarget.id));
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setWorking(false);
      setDeleteTarget(null);
    }
  };

  const copyContent = async (template: TemplateRow) => {
    try {
      await navigator.clipboard.writeText(template.content);
      toast({ title: "Template copied", description: "Paste it into any tool input.", variant: "success" });
    } catch {
      toast({ title: "Copy failed", variant: "error" });
    }
  };

  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Templates" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">Templates</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Reusable starting points you create yourself: input briefs, standard scopes, boilerplate
            sections.
          </p>
        </div>
        {available ? (
          <GradientButton size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={13} />
            New Template
          </GradientButton>
        ) : null}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="skeleton h-40 rounded-card-lg" />
            ))}
          </div>
        ) : !available ? (
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <EmptyState
              icon={LayoutTemplate}
              title="Templates are not configured"
              description="The templates table is missing from your database. Run the SQL in supabase/schema.sql to enable templates."
            />
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
            <EmptyState
              icon={LayoutTemplate}
              title="No templates yet"
              description="Create your first reusable template, for example a standard BRD input brief for your clients."
              action={
                <GradientButton size="sm" onClick={() => setCreateOpen(true)}>
                  <Plus size={13} />
                  Create template
                </GradientButton>
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => (
              <div
                key={template.id}
                className="flex flex-col rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition hover:-translate-y-0.5 hover:shadow-purple-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="gradient-soft flex h-10 w-10 items-center justify-center rounded-card shadow-purple-sm">
                    <LayoutTemplate size={17} className="text-white" />
                  </div>
                  <Badge>{CATEGORIES.find((item) => item.value === template.category)?.label ?? "Other"}</Badge>
                </div>
                <h3 className="mt-3 text-sm font-bold text-ink">{template.name}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-muted">
                  {template.description || "No description."}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[10.5px] text-muted">Updated {formatRelative(template.updated_at)}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setViewTarget(template)}
                      className="rounded-md p-1.5 text-muted transition hover:bg-soft hover:text-primary"
                      aria-label="View template"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyContent(template)}
                      className="rounded-md p-1.5 text-muted transition hover:bg-soft hover:text-primary"
                      aria-label="Copy template"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(template)}
                      className="rounded-md p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete template"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create template */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New template"
        description="Save reusable content you can copy into any generator input."
        footer={
          <>
            <GlassButton size="sm" onClick={() => setCreateOpen(false)} disabled={working}>
              Cancel
            </GlassButton>
            <GradientButton size="sm" onClick={handleCreate} loading={working}>
              <Plus size={13} />
              Create template
            </GradientButton>
          </>
        }
      >
        <div className="space-y-4">
          <InputField
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Standard BRD input brief"
            maxLength={120}
            required
          />
          <InputField
            label="Description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="When to use this template"
            maxLength={300}
          />
          <SelectField
            label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            options={CATEGORIES}
          />
          <TextareaField
            label="Content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={8}
            placeholder="The reusable text, in Markdown if you like."
            required
          />
        </div>
      </Modal>

      {/* View template */}
      <Modal
        open={viewTarget !== null}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.name ?? "Template"}
        description={viewTarget?.description ?? undefined}
        size="lg"
        footer={
          <GlassButton size="sm" onClick={() => viewTarget && copyContent(viewTarget)}>
            <Copy size={13} />
            Copy content
          </GlassButton>
        }
      >
        {viewTarget ? <MarkdownRenderer content={viewTarget.content} /> : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete template"
        message={`Delete the template "${deleteTarget?.name}"? This cannot be undone.`}
        loading={working}
      />
    </div>
  );
}
