"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import GlassButton from "./GlassButton";

interface ErrorStateProps {
  title?: string;
  message: string;
  details?: string[];
  onRetry?: () => void;
}

export default function ErrorState({ title = "Something went wrong", message, details, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-card bg-red-50">
        <AlertTriangle size={22} className="text-red-500" />
      </div>
      <h3 className="mt-4 text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">{message}</p>
      {details && details.length > 0 ? (
        <ul className="mt-3 max-w-sm space-y-1 text-left text-xs text-red-600">
          {details.map((detail) => (
            <li key={detail} className="rounded-md bg-red-50 px-2.5 py-1.5">
              {detail}
            </li>
          ))}
        </ul>
      ) : null}
      {onRetry ? (
        <GlassButton size="sm" onClick={onRetry} className="mt-5">
          <RefreshCw size={13} />
          Try again
        </GlassButton>
      ) : null}
    </div>
  );
}
