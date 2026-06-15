// Central navigation model used by the sidebar, topbar titles, and breadcrumbs.

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export const SIDEBAR_MAIN: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Projects", href: "/dashboard/projects", icon: "FolderKanban" },
  { label: "Documents", href: "/dashboard/documents", icon: "FileText" },
  { label: "Templates", href: "/dashboard/templates", icon: "LayoutTemplate" },
  { label: "BA Suite", href: "/dashboard/ba-suite", icon: "Briefcase" },
  { label: "AI Slides", href: "/dashboard/slides", icon: "Presentation" },
  { label: "Diagram Builder", href: "/dashboard/diagrams", icon: "Workflow" },
  { label: "AI Copilot", href: "/dashboard/copilot", icon: "Sparkles" },
  { label: "DataLens", href: "/dashboard/datalens", icon: "BarChart3" },
  { label: "Workspace Library", href: "/dashboard/workspace-library", icon: "Library" },
  { label: "Team", href: "/dashboard/team", icon: "Users" },
];

export const SIDEBAR_BOTTOM: NavItem[] = [
  { label: "Settings", href: "/dashboard/settings", icon: "Settings" },
  { label: "Help & Support", href: "/dashboard/help", icon: "HelpCircle" },
];

const PAGE_TITLES: [string, string][] = [
  ["/dashboard/ba-suite/brd-generator", "BRD Generator"],
  ["/dashboard/ba-suite/user-story", "User Story Builder"],
  ["/dashboard/ba-suite/gap-analysis", "Gap Analysis"],
  ["/dashboard/ba-suite/acceptance-criteria", "Acceptance Criteria"],
  ["/dashboard/ba-suite/rtm", "Traceability Matrix"],
  ["/dashboard/ba-suite/use-case", "Use Case Generator"],
  ["/dashboard/ba-suite", "BA Suite"],
  ["/dashboard/slides", "AI Slides"],
  ["/dashboard/diagrams", "Diagram Builder"],
  ["/dashboard/copilot", "AI Copilot"],
  ["/dashboard/datalens", "DataLens"],
  ["/dashboard/workspace-library/documents", "Document"],
  ["/dashboard/workspace-library", "Workspace Library"],
  ["/dashboard/projects", "Projects"],
  ["/dashboard/documents", "Documents"],
  ["/dashboard/templates", "Templates"],
  ["/dashboard/settings", "Settings"],
  ["/dashboard/team", "Team"],
  ["/dashboard/help", "Help & Support"],
  ["/dashboard", "Dashboard"],
];

export function pageTitleForPath(pathname: string): string {
  for (const [prefix, title] of PAGE_TITLES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return title;
  }
  return "Dashboard";
}
