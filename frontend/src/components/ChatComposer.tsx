import { useEffect, useRef, type ChangeEvent, type KeyboardEvent } from "react";
import { ArrowUp, BookOpenCheck, Loader2, Paperclip, Square } from "lucide-react";
import type { TaskMode } from "../types";
import {
  CODE_FILE_EXTENSIONS,
  MODE_PLACEHOLDERS,
  TASK_MODES,
} from "../lib/constants";
import { cn } from "../lib/utils";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  sending: boolean;
  mode: TaskMode;
  onModeChange: (mode: TaskMode) => void;
  onAttachCodeFile: (file: File) => void;
  onOpenKnowledge: () => void;
  draftVersion: number;
}

export default function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  sending,
  mode,
  onModeChange,
  onAttachCodeFile,
  onOpenKnowledge,
  draftVersion,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 220)}px`;
  }, [value]);

  useEffect(() => {
    if (draftVersion > 0) textareaRef.current?.focus();
  }, [draftVersion]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!sending) onSend();
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onAttachCodeFile(file);
    event.target.value = "";
  };

  const canSend = !sending && value.trim().length > 0;
  const isLong = value.length > 20_000;

  return (
    <div className="shrink-0 border-t border-[#E5E0F5] bg-white/80 px-3 pb-3 pt-2.5 backdrop-blur-xl sm:px-5 sm:pb-4">
      <div className="mx-auto w-full max-w-4xl">
        <div className="rounded-2xl border border-[#E5E0F5] bg-white p-2 shadow-[0_20px_50px_-30px_rgba(40,36,61,0.16)] transition focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/10">
          <div className="flex items-center justify-between gap-2 px-1 pb-1">
            <label className="sr-only" htmlFor="composer-mode">
              Task mode
            </label>
            <select
              id="composer-mode"
              value={mode}
              onChange={(event) => onModeChange(event.target.value as TaskMode)}
              className="max-w-[190px] cursor-pointer appearance-none rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-300 outline-none transition hover:bg-white/[0.08] focus:border-brand-400/50"
            >
              {TASK_MODES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
                title="Attach a code file as text"
              >
                <Paperclip className="h-3 w-3" />
                <span className="hidden sm:inline">Code</span>
              </button>
              <button
                type="button"
                onClick={onOpenKnowledge}
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
                title="Upload a project document for retrieval"
              >
                <BookOpenCheck className="h-3 w-3" />
                <span className="hidden sm:inline">Docs</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={CODE_FILE_EXTENSIONS.join(",")}
                className="hidden"
                onChange={handleFileChange}
                aria-label="Attach code file"
              />
            </div>
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={MODE_PLACEHOLDERS[mode]}
            className="max-h-[220px] min-h-[46px] w-full resize-none bg-transparent px-2 py-2 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-500"
            aria-label="Message"
          />

          <div className="flex items-end justify-between gap-3 px-1 pt-1">
            <div className="min-w-0 text-[10px] leading-4 text-slate-600">
              <span className="hidden sm:inline">Enter to send · Shift+Enter for a new line</span>
              <span className="sm:hidden">Enter to send</span>
              {value.length > 0 && (
                <span className={cn("ml-2", isLong ? "text-amber-400" : "text-slate-600")}>
                  {value.length.toLocaleString()} chars
                </span>
              )}
            </div>

            {sending ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={onSend}
                disabled={!canSend}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-[0_18px_40px_-24px_rgba(115,87,232,0.9)] transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUp className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        <p className="mt-1.5 px-1 text-center text-[10px] text-slate-600">
          WorkPilot can make mistakes. Verify critical findings and generated code before shipping.
        </p>
      </div>
    </div>
  );
}
