import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "../lib/utils";

export type ToastKind = "success" | "error" | "info";

export interface ToastState {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastProps {
  toast: ToastState | null;
  onClose: () => void;
}

const styles: Record<ToastKind, string> = {
  success: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
  error: "border-rose-400/30 bg-rose-500/10 text-rose-100",
  info: "border-brand-400/30 bg-brand-500/10 text-brand-100",
};

export default function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;
  const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? AlertCircle : Info;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex max-w-sm">
      <div
        className={cn(
          "pointer-events-auto flex animate-slide-in items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl shadow-black/40 backdrop-blur-xl",
          styles[toast.kind],
        )}
        role="status"
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="pr-2 leading-5">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 opacity-60 transition hover:bg-white/10 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
