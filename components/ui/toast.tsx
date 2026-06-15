"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (options: { title: string; description?: string; variant?: ToastVariant }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}

const VARIANT_STYLES: Record<ToastVariant, { icon: typeof Info; iconClass: string; barClass: string }> = {
  success: { icon: CheckCircle2, iconClass: "text-emerald-600", barClass: "bg-emerald-500" },
  error: { icon: AlertCircle, iconClass: "text-red-600", barClass: "bg-red-500" },
  info: { icon: Info, iconClass: "text-primary", barClass: "bg-primary" },
};

let toastCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, variant = "info" }: { title: string; description?: string; variant?: ToastVariant }) => {
      toastCounter += 1;
      const id = toastCounter;
      setToasts((current) => [...current.slice(-3), { id, title, description, variant }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[92vw] max-w-sm flex-col gap-2.5">
        {toasts.map((item) => {
          const variant = VARIANT_STYLES[item.variant];
          const Icon = variant.icon;
          return (
            <div
              key={item.id}
              className="pointer-events-auto relative animate-rise overflow-hidden rounded-card glass-strong shadow-purple-md"
              role="status"
            >
              <div className={cn("absolute inset-y-0 left-0 w-1", variant.barClass)} />
              <div className="flex items-start gap-3 py-3 pl-4 pr-3">
                <Icon className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", variant.iconClass)} size={18} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  {item.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  className="rounded-md p-1 text-muted transition hover:bg-soft hover:text-ink"
                  aria-label="Dismiss notification"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
