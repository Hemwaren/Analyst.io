import { Users } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";

export default function TeamPage() {
  return (
    <div className="animate-fade-in">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Team" }]} />

      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Team</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
          Shared workspaces for teams of analysts and consultants.
        </p>
      </div>

      <div className="mt-6 rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <EmptyState
          icon={Users}
          title="Team collaboration is not configured yet"
          description="This workspace currently runs in single user mode. Shared projects, member roles, and review workflows arrive in a future update."
        />
      </div>
    </div>
  );
}
