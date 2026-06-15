import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface LogoProps {
  href?: string;
  showTagline?: boolean;
  light?: boolean;
}

export default function Logo({ href = "/", showTagline = false, light = false }: LogoProps) {
  return (
    <Link href={href} className="group inline-flex flex-col">
      <span className="inline-flex items-center gap-2.5">
        <span className="gradient-primary relative flex h-8 w-8 items-center justify-center rounded-[10px] shadow-purple-md">
          <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
            <path
              d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"
              fill="white"
            />
            <circle cx="17.5" cy="17.5" r="2" fill="#C4B5FD" />
          </svg>
        </span>
        <span className={cn("text-lg font-extrabold tracking-tight", light ? "text-white" : "text-ink")}>
          Analyst<span className="text-gradient">.io</span>
        </span>
      </span>
      {showTagline ? (
        <span className={cn("mt-1.5 text-[10.5px] font-medium leading-snug", light ? "text-white/70" : "text-muted")}>
          AI Workspace for Business Analysts & Tech Consultants
        </span>
      ) : null}
    </Link>
  );
}
