"use client";

import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import GlassButton from "./GlassButton";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle size={16} className="text-red-500" />
        </div>
        <p className="text-sm leading-relaxed text-muted">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2.5">
        <GlassButton size="sm" onClick={onClose} disabled={loading}>
          Cancel
        </GlassButton>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex h-8 items-center justify-center gap-2 rounded-[10px] bg-red-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? "Working" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
