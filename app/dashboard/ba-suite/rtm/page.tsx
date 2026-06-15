"use client";

import AgentWorkbench from "@/components/agents/AgentWorkbench";
import { rtmAgent } from "@/lib/agents/rtm-agent";

export default function RtmPage() {
  return (
    <AgentWorkbench
      agent={{
        id: rtmAgent.id,
        name: "Requirements Traceability Matrix",
        description:
          "Paste your objectives, requirements, and features. The RTM Agent builds a complete traceability matrix with coverage notes, exportable to CSV.",
        documentType: rtmAgent.documentType,
        estimatedTime: rtmAgent.estimatedTime,
        endpoint: "/api/agents/rtm",
        inputSchema: rtmAgent.inputSchema,
        defaultTitle: (values) => (values.projectName ? `RTM: ${values.projectName}` : "Requirements Traceability Matrix"),
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "BA Suite", href: "/dashboard/ba-suite" },
        { label: "Traceability Matrix" },
      ]}
    />
  );
}
