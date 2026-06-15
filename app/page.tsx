import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileText,
  Layers,
  Library,
  Presentation,
  ShieldCheck,
  Sparkles,
  Wand2,
  Workflow,
  Zap,
} from "lucide-react";
import Logo from "@/components/layout/Logo";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Modules", href: "#modules" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
];

const BENEFITS = [
  {
    icon: Zap,
    title: "Faster Documentation",
    description: "Turn short guided inputs into complete deliverables in minutes, not days.",
  },
  {
    icon: CheckCircle2,
    title: "Standardised Deliverables",
    description: "Every output follows proven BA structures with built-in quality checks.",
  },
  {
    icon: Library,
    title: "Unified Workspace",
    description: "Projects, folders, versions, and exports live in one organised library.",
  },
  {
    icon: Sparkles,
    title: "AI Assisted Analysis",
    description: "Specialised agents for each task, from BRDs to dataset insights.",
  },
];

const MODULES = [
  {
    icon: Briefcase,
    title: "BA Suite",
    description:
      "BRDs, user stories, gap analysis, acceptance criteria, traceability matrices, and use cases from guided forms.",
  },
  {
    icon: Presentation,
    title: "AI Slide Generator",
    description: "Transform reports and analysis into structured slide decks with speaker notes and visual cues.",
  },
  {
    icon: Workflow,
    title: "AI Diagram Builder",
    description: "Describe a process or system and get clean Mermaid diagrams: flows, swimlanes, journeys.",
  },
  {
    icon: Sparkles,
    title: "AI Copilot",
    description: "Summarise documents, translate jargon, draft stakeholder emails, and extract action items.",
  },
  {
    icon: BarChart3,
    title: "DataLens",
    description: "Upload CSV or Excel, profile the dataset, ask questions in plain English, and get charts.",
  },
  {
    icon: Library,
    title: "Workspace Library",
    description: "Save every output with projects, folders, full version history, and one-click exports.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: FileText,
    title: "Describe",
    description: "Answer a short guided form: the context, the goal, the constraints. No prompt engineering needed.",
  },
  {
    step: "02",
    icon: Wand2,
    title: "Generate",
    description:
      "A specialised agent validates your input, drafts the deliverable, and runs structural quality checks.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Refine & Export",
    description: "Edit, version, and organise in your library. Export to PDF, DOCX, CSV, or SVG when ready.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Fixed glass navbar */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <div className="glass-strong flex h-14 items-center justify-between rounded-full px-5 shadow-purple-md">
            <Logo />
            <nav className="hidden items-center gap-7 md:flex">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs font-bold text-muted transition hover:text-primary"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="hidden h-9 items-center rounded-full px-4 text-xs font-bold text-ink transition hover:bg-softer sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="gradient-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white shadow-purple-md transition hover:brightness-110"
              >
                Get Started
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="gradient-dark relative overflow-hidden pb-28 pt-36 sm:pt-44">
        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-deep/60 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-lavender/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
          <span className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold text-white/90">
            <Sparkles size={12} className="text-lavender" />
            Multi-agent AI workspace, built for analysis work
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            AI Workspace for{" "}
            <span className="bg-gradient-to-r from-lavender to-violet-300 bg-clip-text text-transparent">
              Business Analysts
            </span>{" "}
            & Tech Consultants
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Generate BRDs, user stories, gap analysis, diagrams, slides, and insights from simple guided
            inputs. Every deliverable is validated, versioned, and ready to export.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-white px-7 text-sm font-bold text-deep shadow-xl transition hover:-translate-y-0.5"
            >
              Start Building
              <ArrowRight size={15} />
            </Link>
            <a
              href="#modules"
              className="glass-dark inline-flex h-12 items-center gap-2 rounded-[10px] px-7 text-sm font-bold text-white transition hover:bg-white/15"
            >
              View Modules
            </a>
          </div>

          {/* Dashboard preview card (illustrative shapes only) */}
          <div className="relative mx-auto mt-16 max-w-4xl">
            <div className="glass-dark rounded-card-lg p-2.5 shadow-purple-lg">
              <div className="overflow-hidden rounded-card bg-background">
                <div className="flex items-center gap-1.5 border-b border-line bg-surface px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  <span className="ml-3 h-4 w-56 rounded-full bg-softer" />
                </div>
                <div className="flex">
                  <div className="hidden w-40 shrink-0 space-y-2 border-r border-line bg-surface p-3 sm:block">
                    <div className="h-5 w-24 rounded-md bg-soft" />
                    {[...Array(7)].map((_, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded-md bg-softer" />
                        <span className={`h-2.5 rounded-full bg-gray-100 ${index % 2 ? "w-16" : "w-20"}`} />
                      </div>
                    ))}
                  </div>
                  <div className="flex-1 space-y-3 p-4">
                    <div className="gradient-primary flex h-20 items-center justify-between rounded-card px-5">
                      <div className="space-y-2">
                        <div className="h-3 w-40 rounded-full bg-white/50" />
                        <div className="h-2.5 w-56 rounded-full bg-white/25" />
                      </div>
                      <div className="hidden h-10 w-24 rounded-[10px] bg-white/90 sm:block" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {[...Array(4)].map((_, index) => (
                        <div key={index} className="space-y-2 rounded-card border border-line bg-surface p-3">
                          <div className="gradient-soft h-7 w-7 rounded-md" />
                          <div className="h-3.5 w-12 rounded-full bg-gray-100" />
                          <div className="h-2 w-16 rounded-full bg-gray-100" />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2 space-y-2.5 rounded-card border border-line bg-surface p-3">
                        {[...Array(3)].map((_, index) => (
                          <div key={index} className="flex items-center gap-2.5">
                            <span className="h-7 w-7 rounded-md bg-soft" />
                            <div className="flex-1 space-y-1.5">
                              <div className="h-2.5 w-3/4 rounded-full bg-gray-100" />
                              <div className="h-2 w-1/3 rounded-full bg-gray-100" />
                            </div>
                            <span className="h-4 w-12 rounded-full bg-softer" />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-3">
                        <div className="relative h-14 w-14 rounded-full border-[5px] border-soft">
                          <div className="absolute inset-0 rounded-full border-[5px] border-transparent border-r-brand border-t-brand" />
                        </div>
                        <div className="h-2 w-14 rounded-full bg-gray-100" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-6 left-1/2 h-12 w-3/4 -translate-x-1/2 rounded-full bg-deep/60 blur-2xl" />
          </div>
        </div>
      </section>

      {/* Benefits strip */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-card-lg border border-line bg-surface p-6 shadow-purple-sm transition hover:-translate-y-0.5 hover:shadow-purple-md"
            >
              <div className="gradient-soft flex h-10 w-10 items-center justify-center rounded-card shadow-purple-sm">
                <benefit.icon size={18} className="text-white" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-ink">{benefit.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modules grid */}
      <section id="modules" className="scroll-mt-24 bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-softer px-3.5 py-1 text-[11px] font-bold text-primary">
              Six specialised modules
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">
              One workspace for every deliverable
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Each module is powered by its own specialised agent with input validation, structured
              prompting, output checks, and workspace persistence.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((module) => (
              <div
                key={module.title}
                className="group rounded-card-lg border border-line bg-background p-6 transition hover:-translate-y-0.5 hover:border-lavender hover:shadow-purple-md"
              >
                <div className="gradient-primary flex h-11 w-11 items-center justify-center rounded-card shadow-purple-md transition group-hover:scale-105">
                  <module.icon size={20} className="text-white" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{module.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{module.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">From input to deliverable in three steps</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Behind every step is a real agent pipeline: validation, prompt planning, generation, quality
            checks, and persistence.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.step} className="relative rounded-card-lg border border-line bg-surface p-6 shadow-purple-sm">
              <span className="text-gradient absolute right-5 top-4 text-3xl font-extrabold opacity-40">
                {step.step}
              </span>
              <div className="gradient-soft flex h-10 w-10 items-center justify-center rounded-card shadow-purple-sm">
                <step.icon size={18} className="text-white" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink">Simple while in early access</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Run Analyst.io on your own infrastructure with your own keys. No seat fees during early access.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-lg">
            <div className="gradient-primary rounded-card-lg p-[1.5px] shadow-purple-lg">
              <div className="rounded-[14.5px] bg-surface p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-ink">Early Access</h3>
                  <span className="rounded-full bg-softer px-3 py-1 text-[11px] font-bold text-primary">
                    Self hosted
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Deploy to Vercel with your Supabase project and OpenAI key. You control the data and the
                  model spend.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {[
                    "All eleven specialised agents",
                    "Unlimited projects, folders, and documents",
                    "Full version history and exports",
                    "Row level security on your own database",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs font-medium text-gray-700">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className="gradient-primary mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-sm font-bold text-white shadow-purple-md transition hover:brightness-110"
                >
                  Create your workspace
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="px-4 py-20 sm:px-6">
        <div className="gradient-dark relative mx-auto max-w-6xl overflow-hidden rounded-card-lg px-8 py-16 text-center shadow-purple-lg">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-lavender/20 blur-3xl" />
          <div className="relative">
            <ShieldCheck size={28} className="mx-auto text-lavender" />
            <h2 className="mx-auto mt-4 max-w-xl text-3xl font-extrabold tracking-tight text-white">
              Ship analysis work your stakeholders trust
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/75">
              Join Business Analysts and Tech Consultants using a structured, multi-agent workspace instead
              of a blank page.
            </p>
            <Link
              href="/signup"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-[10px] bg-white px-7 text-sm font-bold text-deep shadow-xl transition hover:-translate-y-0.5"
            >
              Get Started Free
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-3 text-xs leading-relaxed text-muted">
                The AI workspace that turns guided inputs into professional business analysis deliverables.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">Product</h4>
                <ul className="mt-3 space-y-2 text-xs text-muted">
                  <li><a href="#features" className="transition hover:text-primary">Features</a></li>
                  <li><a href="#modules" className="transition hover:text-primary">Modules</a></li>
                  <li><a href="#workflow" className="transition hover:text-primary">Workflow</a></li>
                  <li><a href="#pricing" className="transition hover:text-primary">Pricing</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">Modules</h4>
                <ul className="mt-3 space-y-2 text-xs text-muted">
                  <li>BA Suite</li>
                  <li>AI Slides</li>
                  <li>Diagram Builder</li>
                  <li>DataLens</li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">Account</h4>
                <ul className="mt-3 space-y-2 text-xs text-muted">
                  <li><Link href="/login" className="transition hover:text-primary">Sign in</Link></li>
                  <li><Link href="/signup" className="transition hover:text-primary">Create account</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-line pt-6 text-center text-[11px] text-muted">
            Copyright {new Date().getFullYear()} Analyst.io. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
