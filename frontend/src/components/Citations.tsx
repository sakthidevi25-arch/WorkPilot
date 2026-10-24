import { BookOpen, ChevronDown } from "lucide-react";
import type { Citation } from "../types";
import { percent } from "../lib/format";

export default function Citations({ citations }: { citations: Citation[] }) {
  if (!citations.length) return null;

  return (
    <section className="mt-4 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200">
        <BookOpen className="h-3.5 w-3.5" />
        Sources
        <span className="rounded-full bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
          {citations.length}
        </span>
      </div>
      <div className="space-y-2">
        {citations.map((citation, index) => {
          const location = [
            citation.filename,
            citation.page ? `page ${citation.page}` : null,
            citation.section,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <details
              key={`${citation.source_id}-${citation.chunk_index}-${index}`}
              className="group rounded-lg border border-white/10 bg-slate-950/30"
            >
              <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs text-slate-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-sky-400/10 text-[10px] font-bold text-sky-200">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-slate-200">{location}</span>
                <span
                  className="hidden items-center gap-1 text-[10px] text-slate-400 sm:flex"
                  title="Similarity score"
                >
                  <span className="h-1 w-12 overflow-hidden rounded-full bg-white/10">
                    <span
                      className="block h-full rounded-full bg-sky-400"
                      style={{ width: percent(citation.score) }}
                    />
                  </span>
                  {percent(citation.score)}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500 transition group-open:rotate-180" />
              </summary>
              <div className="border-t border-white/5 px-3 py-2 text-xs leading-5 text-slate-400">
                <p className="whitespace-pre-wrap">{citation.excerpt}</p>
                {citation.embedding_backend === "hash" && (
                  <p className="mt-2 text-[10px] uppercase tracking-wide text-amber-400/80">
                    Demo hash embedding index
                  </p>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
