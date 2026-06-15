import { ClipboardCheck, FileText, GitCompareArrows, ListChecks, Table2, UserSquare2 } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import ToolCard from "@/components/ui/ToolCard";
import { brdAgent } from "@/lib/agents/brd-agent";
import { userStoryAgent } from "@/lib/agents/user-story-agent";
import { gapAnalysisAgent } from "@/lib/agents/gap-analysis-agent";
import { acceptanceCriteriaAgent } from "@/lib/agents/acceptance-criteria-agent";
import { rtmAgent } from "@/lib/agents/rtm-agent";
import { useCaseAgent } from "@/lib/agents/use-case-agent";

const TOOLS = [
  {
    icon: FileText,
    title: "BRD Generator",
    description:
      "Produce a complete Business Requirements Document with objectives, scope, requirements, risks, and glossary.",
    estimatedTime: brdAgent.estimatedTime,
    href: "/dashboard/ba-suite/brd-generator",
  },
  {
    icon: UserSquare2,
    title: "User Story Builder",
    description:
      "Decompose a feature into 3 to 5 INVEST stories with Given, When, Then criteria and a Definition of Done.",
    estimatedTime: userStoryAgent.estimatedTime,
    href: "/dashboard/ba-suite/user-story",
  },
  {
    icon: GitCompareArrows,
    title: "Gap Analysis Tool",
    description:
      "Compare current and desired states, identify gaps with root causes, and get a phased action roadmap.",
    estimatedTime: gapAnalysisAgent.estimatedTime,
    href: "/dashboard/ba-suite/gap-analysis",
  },
  {
    icon: ListChecks,
    title: "Acceptance Criteria Writer",
    description:
      "Turn a requirement into testable criteria, scenario tables, edge cases, and validation rules.",
    estimatedTime: acceptanceCriteriaAgent.estimatedTime,
    href: "/dashboard/ba-suite/acceptance-criteria",
  },
  {
    icon: Table2,
    title: "Requirements Traceability Matrix",
    description:
      "Map every requirement to objectives, features, test cases, priority, status, and owner in one matrix.",
    estimatedTime: rtmAgent.estimatedTime,
    href: "/dashboard/ba-suite/rtm",
  },
  {
    icon: ClipboardCheck,
    title: "Use Case Generator",
    description:
      "Write formal use case specifications with main, alternative, and exception flows plus postconditions.",
    estimatedTime: useCaseAgent.estimatedTime,
    href: "/dashboard/ba-suite/use-case",
  },
];

export default function BASuitePage() {
  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "BA Suite" }]} />
      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">BA Suite</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
          Six specialised generators for the deliverables analysts produce most. Each tool runs its own
          agent with validation, quality checks, and workspace saving.
        </p>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {TOOLS.map((tool) => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </div>
  );
}
