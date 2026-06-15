"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { useCaseAgent } from "@/lib/agents/use-case-agent";

export default function UseCasePage() {
  return (
    <AgentWorkbench
      agent={{
        id: useCaseAgent.id,
        name: "Use Case Generator",
        description:
          "Define the actor, feature, and goal. The Use Case Agent writes a formal specification with main, alternative, and exception flows.",
        documentType: useCaseAgent.documentType,
        estimatedTime: useCaseAgent.estimatedTime,
        endpoint: "/api/agents/use-case",
        inputSchema: useCaseAgent.inputSchema,
        defaultTitle: (values) => (values.feature ? `Use Case: ${String(values.feature).slice(0, 60)}` : "Use Case"),
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "Use Case Generator" },
      ]}
    />
  );
}
