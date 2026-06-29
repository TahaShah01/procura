import React, { useEffect } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, type = "success", onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={cn(
      "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-[var(--radius-lg)] shadow-lg border animate-in slide-in-from-bottom-5 fade-in",
      type === "success" ? "bg-[var(--color-success)]/10 border-[var(--color-success)]/20 text-[var(--color-success)]" : "bg-[var(--color-danger)]/10 border-[var(--color-danger)]/20 text-[var(--color-danger)]"
    )}>
      {type === "success" ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
      <span className="text-[14px] font-medium text-[var(--color-text-primary)]">{message}</span>
      <button onClick={onClose} className="ml-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
