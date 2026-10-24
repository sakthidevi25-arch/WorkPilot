import {
  BookOpenCheck,
  ClipboardList,
  FlaskConical,
  Loader2,
  Menu,
  Settings,
  Sparkles,
  WifiOff,
} from "lucide-react";
import type { ConversationSummary, HealthResponse, TaskMode } from "../types";
import { MODE_MAP } from "../lib/constants";
import { cn } from "../lib/utils";

interface ChatHeaderProps {
  health: HealthResponse | null;
  healthError: string | null;
  mode: TaskMode;
  conversation: ConversationSummary | null;
  docCount: number | null;
  onOpenSidebar: () => void;
  onOpenKnowledge: () => void;
  onOpenSettings: () => void;
  onGenerateReport: () => void;
  reportLoading: boolean;
  canGenerateReport: boolean;
}

export default function ChatHeader({
  health,
  healthError,
  mode,
  conversation,
  docCount,
  onOpenSidebar,
  onOpenKnowledge,
  onOpenSettings,
  onGenerateReport,
  reportLoading,
  canGenerateReport,
}: ChatHeaderProps) {
  const modeInfo = MODE_MAP[mode];
  const ModeIcon = modeInfo.icon;
  const offline = Boolean(healthError) || !health;
  const demo = health?.demo_mode ?? false;

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-3 sm:px-5">
        <button
          type="button"
          className="icon-button lg:hidden"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-slate-800 to-slate-900 text-brand-300">
          <ModeIcon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 truncate text-sm font-semibold text-slate-100">
            {conversation?.title ?? modeInfo.label}
            {conversation && (
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-normal text-slate-500 sm:inline">
                {conversation.message_count} messages
              </span>
            )}
          </h2>
          <p className="truncate text-[11px] text-slate-500">
            {conversation
              ? `${conversation.workspace} · ${modeInfo.label}`
              : modeInfo.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span
            className={cn(
              "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium sm:inline-flex",
              offline
                ? "border-rose-400/25 bg-rose-500/10 text-rose-200"
                : demo
                  ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
                  : "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
            )}
            title={
              offline
                ? healthError ?? "Backend unavailable"
                : demo
                  ? "Demo mode: deterministic responses without a Gemini key"
                  : "Live mode: Gemini is configured"
            }
          >
            {offline ? (
              <WifiOff className="h-3 w-3" />
            ) : demo ? (
              <FlaskConical className="h-3 w-3" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {offline ? "Offline" : demo ? "Demo mode" : "Live"}
          </span>

          <button
            type="button"
            onClick={onOpenKnowledge}
            className="ghost-button px-2.5 py-2"
            title="Knowledge base"
          >
            <BookOpenCheck className="h-4 w-4" />
            <span className="hidden md:inline">Knowledge</span>
            {docCount !== null && docCount > 0 && (
              <span className="rounded-full bg-brand-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-brand-200">
                {docCount}
              </span>
            )}
          </button>

          {canGenerateReport && (
            <button
              type="button"
              onClick={onGenerateReport}
              disabled={reportLoading}
              className="ghost-button px-2.5 py-2"
              title="Generate an engineering report from this conversation"
            >
              {reportLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ClipboardList className="h-4 w-4" />
              )}
              <span className="hidden md:inline">{reportLoading ? "Generating…" : "Report"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="icon-button hidden sm:inline-flex"
            aria-label="Open settings"
            title="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
