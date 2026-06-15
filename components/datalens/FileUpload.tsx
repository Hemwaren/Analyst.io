"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, Loader2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface FileUploadProps {
  onFile: (file: File) => Promise<void> | void;
  busy?: boolean;
}

// Drag and drop upload zone for CSV and Excel datasets.
export default function FileUpload({ onFile, busy = false }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-card-lg border-2 border-dashed px-6 py-12 text-center transition",
        dragging
          ? "border-brand bg-softer shadow-purple-md"
          : "border-line bg-surface hover:border-lavender hover:bg-softer/50"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.tsv,.txt,.xlsx,.xls"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />
      <div className="gradient-light flex h-12 w-12 items-center justify-center rounded-card shadow-purple-md">
        {busy ? (
          <Loader2 size={22} className="animate-spin text-white" />
        ) : (
          <UploadCloud size={22} className="text-white" />
        )}
      </div>
      <h3 className="mt-4 text-sm font-bold text-ink">
        {busy ? "Parsing your dataset" : "Upload a dataset"}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
        Drag and drop a file here, or select to browse. CSV and Excel files are parsed locally in your
        browser; only a profile and a small sample are sent for analysis.
      </p>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-softer px-3 py-1 text-[11px] font-semibold text-primary">
        <FileSpreadsheet size={12} />
        CSV, TSV, XLSX, XLS
      </span>
    </div>
  );
}
