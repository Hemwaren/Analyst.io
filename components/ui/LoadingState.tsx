"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  title?: string;
  messages?: string[];
}

const DEFAULT_MESSAGES = [
  "Validating your inputs",
  "Planning the document structure",
  "Drafting content with the agent",
  "Running quality checks",
  "Formatting the final output",
];

export default function LoadingState({ title = "Working on it", messages = DEFAULT_MESSAGES }: LoadingStateProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((current) => (current + 1 < messages.length ? current + 1 : current));
    }, 2800);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative">
        <div className="gradient-primary flex h-12 w-12 items-center justify-center rounded-full shadow-purple-lg">
          <Loader2 size={22} className="animate-spin text-white" />
        </div>
        <span className="absolute -inset-1.5 -z-10 animate-pulse rounded-full bg-soft" />
      </div>
      <h3 className="mt-5 text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-xs text-muted">{messages[messageIndex]}</p>
      <div className="mt-6 w-full max-w-xs space-y-2">
        <div className="skeleton h-2.5 w-full rounded-full" />
        <div className="skeleton h-2.5 w-4/5 rounded-full" />
        <div className="skeleton h-2.5 w-3/5 rounded-full" />
      </div>
    </div>
  );
}
