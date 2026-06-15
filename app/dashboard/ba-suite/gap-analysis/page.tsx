"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { gapAnalysisAgent } from "@/lib/agents/gap-analysis-agent";

export default function GapAnalysisPage() {
  return (
    <AgentWorkbench
      agent={{
        id: gapAnalysisAgent.id,
        name: "Gap Analysis Tool",
        description:
          "Describe where the process is today and where it needs to be. The Gap Analysis Agent identifies gaps, root causes, impact, and a phased roadmap.",
        documentType: gapAnalysisAgent.documentType,
        estimatedTime: gapAnalysisAgent.estimatedTime,
        endpoint: "/api/agents/gap-analysis",
        inputSchema: gapAnalysisAgent.inputSchema,
        defaultTitle: (values) => (values.processName ? `Gap Analysis: ${values.processName}` : "Gap Analysis"),
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "Gap Analysis" },
      ]}
    />
  );
}
