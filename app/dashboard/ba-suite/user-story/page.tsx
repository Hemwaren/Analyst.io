"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { userStoryAgent } from "@/lib/agents/user-story-agent";

export default function UserStoryPage() {
  return (
    <AgentWorkbench
      agent={{
        id: userStoryAgent.id,
        name: "User Story Builder",
        description:
          "Describe the role, feature, and benefit. The User Story Agent writes 3 to 5 INVEST stories with Given, When, Then acceptance criteria and a Definition of Done.",
        documentType: userStoryAgent.documentType,
        estimatedTime: userStoryAgent.estimatedTime,
        endpoint: "/api/agents/user-story",
        inputSchema: userStoryAgent.inputSchema,
        defaultTitle: (values) => (values.feature ? `User Stories: ${String(values.feature).slice(0, 60)}` : "User Stories"),
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "User Story Builder" },
      ]}
    />
  );
}
