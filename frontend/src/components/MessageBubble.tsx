import { useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Download,
  FlaskConical,
  Sparkles,
  User,
} from "lucide-react";
import type { ChatMessage } from "../types";
import { copyText } from "../lib/clipboard";
import { formatClock } from "../lib/format";
import { cn, downloadText, modeLabel, slugify } from "../lib/utils";
import Markdown from "./Markdown";
import ToolRuns from "./ToolRuns";
import Citations from "./Citations";

interface MessageBubbleProps {
  message: ChatMessage;
  isLast: boolean;
  onFollowup: (prompt: string) => void;
}

export default function MessageBubble({ message, isLast, onFollowup }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const executions = message.metadata?.tool_executions ?? [];
  const citations = message.metadata?.citations ?? [];
  const warnings = message.metadata?.warnings ?? [];
  const followups = message.metadata?.followups ?? [];
  const errorText =
    message.metadata?.error === "stopped"
      ? "Generation stopped before the response completed."
      : message.metadata?.error;

  const handleCopy = async () => {
    const ok = await copyText(message.content);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleDownload = () => {
    const filename =
      message.metadata?.filename ??
      `${slugify(message.metadata?.intent || modeLabel(message.task_mode))}.md`;
    downloadText(filename, message.content);
  };

  return (
    <article
      className={cn("flex animate-fade-up gap-3 sm:gap-4", isUser && "flex-row-reverse")}
      data-testid={`message-${isUser ? "user" : "assistant"}`}
    >
      <div
        className={cn(
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-sm",
          isUser
            ? "border-[#E5E0F5] bg-[#F0EDFF] text-brand-600"
            : "border-[#E5E0F5] bg-white text-brand-600",
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div className={cn("min-w-0 flex-1", isUser && "flex flex-col items-end")}>
        <header className={cn("flex flex-wrap items-center gap-2", isUser && "justify-end")}>
          <span className="text-xs font-semibold text-slate-300">{isUser ? "You" : "WorkPilot"}</span>
          {!isUser && message.task_mode && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              {modeLabel(message.task_mode)}
            </span>
          )}
          {!isUser && message.metadata?.demo_mode && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
              <FlaskConical className="h-2.5 w-2.5" />
              Demo
            </span>
          )}
          {message.pending && <Sparkles className="h-3 w-3 animate-pulse text-brand-300" />}
          {message.created_at && (
            <time className="text-[10px] text-slate-600" dateTime={message.created_at}>
              {formatClock(message.created_at)}
            </time>
          )}
        </header>

        <div className={cn("mt-1.5 w-full", isUser && "flex justify-end")}>
          <div
            className={cn(
              "min-w-0",
              isUser
                ? "max-w-[88%] rounded-2xl rounded-tr-md border border-[#d7d0f3] bg-[#F0EDFF] px-4 py-3 text-sm text-[#28243D] shadow-[0_12px_30px_-20px_rgba(115,87,232,0.4)]"
                : "w-full text-[#28243D]",
              message.pending && "opacity-80",
            )}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap break-words leading-6">{message.content}</p>
            ) : (
              <Markdown content={message.content} />
            )}
          </div>
        </div>

        {errorText && (
          <div className="mt-2 w-full rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {errorText}
          </div>
        )}

        {!isUser && warnings.length > 0 && (
          <div className="mt-2 w-full space-y-1.5">
            {warnings.map((warning, index) => (
              <div
                key={`${warning}-${index}`}
                className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-200"
              >
                {warning}
              </div>
            ))}
          </div>
        )}

        {!isUser && <ToolRuns executions={executions} />}
        {!isUser && <Citations citations={citations} />}

        {!isUser && (
          <footer className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-[11px] text-[#77738D] transition hover:border-[#E5E0F5] hover:bg-white hover:text-[#28243D]"
              aria-label="Copy message"
            >
              {copied ? <Check className="h-3 w-3 text-teal-500" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
            {message.metadata?.filename && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-[11px] text-slate-500 transition hover:border-white/10 hover:bg-white/5 hover:text-slate-300"
              >
                <Download className="h-3 w-3" />
                Download Markdown
              </button>
            )}
          </footer>
        )}

        {!isUser && isLast && followups.length > 0 && !message.pending && (
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              Suggested follow-ups
            </p>
            <div className="flex flex-wrap gap-2">
              {followups.map((followup) => (
                <button
                  key={followup}
                  type="button"
                  onClick={() => onFollowup(followup)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-brand-400/30 hover:bg-brand-500/10 hover:text-brand-200"
                >
                  {followup}
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
