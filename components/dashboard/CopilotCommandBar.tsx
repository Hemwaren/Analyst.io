"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal, Sparkles } from "lucide-react";

// Floating glass command bar that hands the question to the AI Copilot page.
export default function CopilotCommandBar() {
  const router = useRouter();
  const [value, setValue] = useState("");

  const submit = () => {
    const question = value.trim();
    if (!question) {
      router.push("/dashboard/copilot");
      return;
    }
    router.push(`/dashboard/copilot?q=${encodeURIComponent(question)}`);
  };

  return (
    <div className="pointer-events-none fixed bottom-6 left-0 right-0 z-30 flex justify-center px-4 lg:left-[224px]">
      <div className="glass-strong pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-full py-2 pl-4 pr-2 shadow-purple-lg">
        <Sparkles size={16} className="shrink-0 text-primary" />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
          placeholder="Ask AI Copilot anything..."
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={submit}
          className="gradient-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-purple-md transition hover:brightness-110 active:scale-95"
          aria-label="Ask AI Copilot"
        >
          <SendHorizontal size={15} />
        </button>
      </div>
    </div>
  );
}
