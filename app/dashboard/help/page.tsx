import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Library,
  LifeBuoy,
  Presentation,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";

const GUIDES = [
  {
    icon: Briefcase,
    title: "Generate your first BRD",
    description:
      "Open BA Suite, choose BRD Generator, fill in the six guided inputs, and select Generate. Save the result to your workspace when you are happy with it.",
    href: "/dashboard/ba-suite/brd-generator",
  },
  {
    icon: Library,
    title: "Organise with projects and folders",
    description:
      "Create a project per engagement, add folders for requirement areas, and pick them in the save dialog. Everything stays searchable in the Workspace Library.",
    href: "/dashboard/workspace-library",
  },
  {
    icon: Workflow,
    title: "Build a process diagram",
    description:
      "Describe the process in plain language in the Diagram Builder. The agent writes Mermaid code and renders a live preview you can export as SVG.",
    href: "/dashboard/diagrams",
  },
  {
    icon: BarChart3,
    title: "Analyse a dataset",
    description:
      "Upload a CSV or Excel file in DataLens. Your data is parsed locally; the agent receives only a profile and sample, then answers questions with charts.",
    href: "/dashboard/datalens",
  },
  {
    icon: Presentation,
    title: "Turn analysis into slides",
    description:
      "Paste any report into AI Slides, set the audience and goal, and get a structured deck with speaker notes ready for your presentation tool.",
    href: "/dashboard/slides",
  },
  {
    icon: Sparkles,
    title: "Work faster with the Copilot",
    description:
      "Use quick actions to summarise documents, translate jargon, draft stakeholder emails, and convert meeting notes to action items.",
    href: "/dashboard/copilot",
  },
];

export default function HelpPage() {
  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Help & Support" }]} />

      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Help & Support</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
          Short guides to get the most out of your workspace.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {GUIDES.map((guide) => (
          <Link
            key={guide.title}
            href={guide.href}
            className="group flex flex-col rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition hover:-translate-y-0.5 hover:border-lavender hover:shadow-purple-md"
          >
            <div className="gradient-soft flex h-10 w-10 items-center justify-center rounded-card shadow-purple-sm">
              <guide.icon size={17} className="text-white" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-ink transition group-hover:text-primary">{guide.title}</h3>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{guide.description}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-primary">
              Open
              <ArrowRight size={11} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-primary" />
            <h3 className="text-sm font-bold text-ink">Privacy and data</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Your documents are stored in your own Supabase project, protected by row level security so only
            your account can read them. AI generation runs server side; your OpenAI key never reaches the
            browser. DataLens parses files locally and sends only a dataset profile and a small sample to
            the model.
          </p>
        </div>
        <div className="rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm">
          <div className="flex items-center gap-2">
            <LifeBuoy size={15} className="text-primary" />
            <h3 className="text-sm font-bold text-ink">Something not working?</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            If generation fails, check that OPENAI_API_KEY is set in your environment and that the Supabase
            SQL from the supabase folder has been applied. Every agent run, including failures, is logged in
            the agent_runs table for troubleshooting.
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            <BookOpen size={12} />
            See the README for full setup steps
          </span>
        </div>
      </div>
    </div>
  );
}
