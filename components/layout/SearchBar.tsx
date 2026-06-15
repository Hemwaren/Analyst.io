"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Search } from "lucide-react";
import { DOCUMENT_TYPE_LABELS } from "@/lib/utils/constants";
import { formatRelative } from "@/lib/utils/dates";

interface SearchResult {
  id: string;
  title: string;
  type: string;
  updated_at: string;
}

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(`/api/documents?search=${encodeURIComponent(query.trim())}&limit=6`);
        const data = await response.json();
        setResults(data.success ? data.documents : []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="glass flex h-10 items-center gap-2.5 rounded-[10px] px-3.5 shadow-purple-sm transition focus-within:ring-2 focus-within:ring-soft">
        <Search size={15} className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search projects, documents, templates..."
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
        />
        {loading ? (
          <Loader2 size={13} className="animate-spin text-muted" />
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted sm:block">
            Ctrl K
          </kbd>
        )}
      </div>

      {open && query.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-12 z-50 animate-rise overflow-hidden rounded-card border border-line bg-surface shadow-purple-lg">
          {results.length === 0 && !loading ? (
            <p className="px-4 py-5 text-center text-xs text-muted">No documents match your search.</p>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1.5">
              {results.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                      router.push(`/dashboard/workspace-library/documents/${result.id}`);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-softer"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-soft text-primary">
                      <FileText size={13} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-ink">{result.title}</span>
                      <span className="block text-[10.5px] text-muted">
                        {DOCUMENT_TYPE_LABELS[result.type] ?? result.type} updated {formatRelative(result.updated_at)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
