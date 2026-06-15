import {
  BarChart3,
  Briefcase,
  Clock,
  FileText,
  FolderKanban,
  Library,
  LineChart,
  Presentation,
  Sparkles,
  Workflow,
} from "lucide-react";
import WelcomeBanner from "@/components/dashboard/WelcomeBanner";
import RecentDocuments from "@/components/dashboard/RecentDocuments";
import CopilotCommandBar from "@/components/dashboard/CopilotCommandBar";
import StatCard from "@/components/ui/StatCard";
import ModuleCard from "@/components/ui/ModuleCard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { estimateTimeSavedHours } from "@/lib/utils/constants";
import { greetingForNow } from "@/lib/utils/dates";
import type { DocumentRow, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

const MODULES = [
  {
    icon: Briefcase,
    title: "BA Suite",
    description: "Requirements, Use Cases, BRD, RTM and more.",
    href: "/dashboard/ba-suite",
  },
  {
    icon: Presentation,
    title: "AI Slides",
    description: "Create structured decks from any content.",
    href: "/dashboard/slides",
  },
  {
    icon: Workflow,
    title: "Diagram Builder",
    description: "Process flows, swimlanes, journeys and more.",
    href: "/dashboard/diagrams",
  },
  {
    icon: Sparkles,
    title: "AI Copilot",
    description: "Your intelligent assistant for analysis and writing.",
    href: "/dashboard/copilot",
  },
  {
    icon: BarChart3,
    title: "DataLens",
    description: "Visualise, explore and analyse your data.",
    href: "/dashboard/datalens",
  },
  {
    icon: Library,
    title: "Workspace Library",
    description: "Access saved documents, versions and exports.",
    href: "/dashboard/workspace-library",
  },
];

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [profileResult, documentTypesResult, documentsCountResult, chartsCountResult, activeProjectsResult, recentResult] =
    await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle<Pick<Profile, "full_name">>(),
      supabase.from("documents").select("type").eq("user_id", user.id),
      supabase.from("documents").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("type", ["datalens", "chart", "diagram"]),
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "active"),
      supabase
        .from("documents")
        .select("id, title, type, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

  const fullName =
    profileResult.data?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null;
  const firstName = fullName?.split(" ")[0] || user.email?.split("@")[0] || "Analyst";

  const documentTypes = (documentTypesResult.data ?? []).map((row) => row.type as string);
  const documentsGenerated = documentsCountResult.count ?? documentTypes.length;
  const timeSaved = estimateTimeSavedHours(documentTypes);
  const chartsCreated = chartsCountResult.count ?? 0;
  const activeProjects = activeProjectsResult.count ?? 0;
  const recentDocuments = (recentResult.data ?? []) as Pick<
    DocumentRow,
    "id" | "title" | "type" | "updated_at"
  >[];

  return (
    <div className="animate-fade-in space-y-6 pb-24">
      <WelcomeBanner greeting={greetingForNow()} firstName={firstName} />

      {/* Real stats from the database */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FileText}
          label="Documents Generated"
          value={String(documentsGenerated)}
          caption="All document types"
        />
        <StatCard
          icon={Clock}
          label="Time Saved"
          value={timeSaved % 1 === 0 ? String(timeSaved) : timeSaved.toFixed(1)}
          suffix="hrs"
          caption="Estimated from generated documents"
        />
        <StatCard
          icon={LineChart}
          label="Charts Created"
          value={String(chartsCreated)}
          caption="Diagrams and data insights"
        />
        <StatCard
          icon={FolderKanban}
          label="Active Projects"
          value={String(activeProjects)}
          caption="Projects with active status"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Module grid */}
        <section className="xl:col-span-2">
          <div className="rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm sm:p-6">
            <h2 className="text-sm font-bold text-ink">Your AI Workspace</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {MODULES.map((module) => (
                <ModuleCard key={module.href} {...module} />
              ))}
            </div>
          </div>
        </section>

        {/* Recent documents from the database */}
        <section>
          <RecentDocuments documents={recentDocuments} />
        </section>
      </div>

      <CopilotCommandBar />
    </div>
  );
}
