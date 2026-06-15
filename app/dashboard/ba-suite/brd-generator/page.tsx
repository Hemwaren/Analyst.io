"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { brdAgent } from "@/lib/agents/brd-agent";

export default function BrdGeneratorPage() {
  return (
    <AgentWorkbench
      agent={{
        id: brdAgent.id,
        name: "BRD Generator",
        description:
          "Provide the project context and the BRD Agent drafts a complete, decision-ready Business Requirements Document with eleven standard sections.",
        documentType: brdAgent.documentType,
        estimatedTime: brdAgent.estimatedTime,
        endpoint: "/api/agents/brd",
        inputSchema: brdAgent.inputSchema,
        defaultTitle: (values) => (values.projectName ? `BRD: ${values.projectName}` : "Business Requirements Document"),
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "BRD Generator" },
      ]}
    />
  );
}
