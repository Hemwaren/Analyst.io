"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { acceptanceCriteriaAgent } from "@/lib/agents/acceptance-criteria-agent";

export default function AcceptanceCriteriaPage() {
  return (
    <AgentWorkbench
      agent={{
        id: acceptanceCriteriaAgent.id,
        name: "Acceptance Criteria Writer",
        description:
          "Give the Acceptance Criteria Agent a requirement and it produces testable criteria, Given, When, Then scenarios, edge cases, and validation rules.",
        documentType: acceptanceCriteriaAgent.documentType,
        estimatedTime: acceptanceCriteriaAgent.estimatedTime,
        endpoint: "/api/agents/acceptance-criteria",
        inputSchema: acceptanceCriteriaAgent.inputSchema,
        defaultTitle: (values) =>
          values.featureName ? `Acceptance Criteria: ${values.featureName}` : "Acceptance Criteria",
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "Acceptance Criteria" },
      ]}
    />
  );
}
