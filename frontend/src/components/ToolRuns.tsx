import { AlertCircle, CheckCircle2, ChevronDown, Clock3, MinusCircle, Wrench } from "lucide-react";
import type { ToolExecution } from "../types";
import { TOOL_LABELS } from "../lib/constants";
import { cn } from "../lib/utils";

const statusStyles = {
  success: "border-emerald-400/25 bg-emerald-500/10 text-emerald-200",
  error: "border-rose-400/25 bg-rose-500/10 text-rose-200",
  skipped: "border-amber-400/25 bg-amber-500/10 text-amber-200",
};

function StatusIcon({ status }: { status: ToolExecution["status"] }) {
  if (status === "success") return <CheckCircle2 className="h-3.5 w-3.5" />;
  if (status === "error") return <AlertCircle className="h-3.5 w-3.5" />;
  return <MinusCircle className="h-3.5 w-3.5" />;
}

function readableDetails(details: Record<string, unknown>): string {
  try {
    return JSON.stringify(details, null, 2);
  } catch {
    return String(details);
  }
}

export default function ToolRuns({ executions }: { executions: ToolExecution[] }) {
  if (!executions.length) return null;

  return (
    <section className="mt-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <Wrench className="h-3 w-3" />
          Tools
        </span>
        {executions.map((execution, index) => (
          <details
            key={`${execution.tool}-${index}`}
            className={cn(
              "group rounded-full border text-[11px]",
              statusStyles[execution.status] ?? statusStyles.skipped,
            )}
          >
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full px-2.5 py-1 font-medium">
              <StatusIcon status={execution.status} />
              {TOOL_LABELS[execution.tool] ?? execution.tool}
              {execution.duration_ms > 0 && (
                <span className="flex items-center gap-0.5 opacity-60">
                  <Clock3 className="h-2.5 w-2.5" />
                  {execution.duration_ms}ms
                </span>
              )}
              <ChevronDown className="h-3 w-3 opacity-50 transition group-open:rotate-180" />
            </summary>
            <div className="mx-2 mb-2 mt-1 max-w-lg rounded-lg border border-white/10 bg-slate-950/70 p-3 text-xs font-normal text-slate-300 shadow-xl">
              <p className="font-medium text-slate-200">{execution.summary || "Tool run"}</p>
              {execution.error && <p className="mt-1 text-rose-300">{execution.error}</p>}
              {execution.details && Object.keys(execution.details).length > 0 && (
                <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-black/30 p-2 text-[10px] leading-4 text-slate-400">
                  {readableDetails(execution.details)}
                </pre>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
