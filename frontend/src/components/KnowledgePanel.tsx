import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  Database,
  FileText,
  FlaskConical,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { DocumentListResponse } from "../types";
import { api, getErrorMessage } from "../lib/api";
import { formatRelative } from "../lib/format";
import { cn } from "../lib/utils";
import type { ToastKind } from "./Toast";

const MAX_UPLOAD_MB = 20;
const ALLOWED_FILE = /\.(txt|md|markdown|pdf|docx)$/i;

interface KnowledgePanelProps {
  open: boolean;
  onClose: () => void;
  onNotify: (kind: ToastKind, message: string) => void;
  onDocumentsChanged: (total: number) => void;
}

export default function KnowledgePanel({
  open,
  onClose,
  onNotify,
  onDocumentsChanged,
}: KnowledgePanelProps) {
  const [data, setData] = useState<DocumentListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.documents();
      setData(response);
      onDocumentsChanged(response.total);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const uploadFile = async (file: File) => {
    if (!ALLOWED_FILE.test(file.name)) {
      setError("Unsupported file. Use TXT, Markdown, PDF or DOCX.");
      return;
    }
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setError(`File exceeds the ${MAX_UPLOAD_MB} MB upload limit.`);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const result = await api.uploadDocument(file);
      onNotify(result.duplicate ? "info" : "success", result.message);
      await loadDocuments();
    } catch (uploadError) {
      const message = getErrorMessage(uploadError);
      setError(message);
      onNotify("error", message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  };

  const deleteDocument = async (sourceId: string) => {
    setDeletingId(sourceId);
    setError(null);
    try {
      await api.deleteDocument(sourceId);
      setConfirmDeleteId(null);
      onNotify("success", "Document removed from the knowledge base.");
      await loadDocuments();
    } catch (deleteError) {
      const message = getErrorMessage(deleteError);
      setError(message);
      onNotify("error", message);
    } finally {
      setDeletingId(null);
    }
  };

  if (!open) return null;

  const totalChunks = data?.items.reduce((sum, document) => sum + document.chunks, 0) ?? 0;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close knowledge base"
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col border-l border-white/10 bg-slate-950 shadow-2xl shadow-black/50"
        aria-label="Knowledge base"
      >
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">Knowledge base</h2>
            <p className="truncate text-[11px] text-slate-500">
              Ground answers in your own project documents
            </p>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "rounded-2xl border border-dashed p-5 text-center transition",
              dragging
                ? "border-brand-400/60 bg-brand-500/10"
                : "border-white/15 bg-white/[0.02] hover:border-white/25",
            )}
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-300">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <UploadCloud className="h-5 w-5" />
              )}
            </div>
            <p className="mt-2.5 text-sm font-medium text-slate-200">
              {uploading ? "Indexing document…" : "Drop a document here"}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              TXT, Markdown, PDF or DOCX · up to {MAX_UPLOAD_MB} MB
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="ghost-button mt-3 px-3 py-1.5 text-xs"
            >
              Browse files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.markdown,.pdf,.docx"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadFile(file);
              }}
              aria-label="Upload project document"
            />
          </div>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {data?.demo_mode && (
            <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3 py-2.5 text-[11px] leading-5 text-amber-200/90">
              <p className="flex items-center gap-1.5 font-medium text-amber-200">
                <FlaskConical className="h-3.5 w-3.5" />
                Demo retrieval index
              </p>
              <p className="mt-1 text-amber-200/70">
                Documents are indexed with deterministic hash embeddings. Retrieval is local and
                clearly labelled, but semantic quality is lower than Gemini embeddings.
              </p>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Indexed documents
              </h3>
              <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-600">
                <span>{data?.total ?? 0} documents</span>
                <span>·</span>
                <span>{totalChunks} chunks</span>
                {data?.embedding_backend && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Database className="h-2.5 w-2.5" />
                      {data.embedding_backend}
                    </span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadDocuments()}
              disabled={loading}
              className="icon-button h-8 w-8"
              aria-label="Refresh documents"
              title="Refresh"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            </button>
          </div>

          <div className="mt-2 space-y-2">
            {loading && !data && (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading documents…
              </div>
            )}

            {!loading && data && data.items.length === 0 && (
              <div className="rounded-xl border border-white/5 bg-white/[0.02] px-4 py-8 text-center">
                <FileText className="mx-auto h-6 w-6 text-slate-600" />
                <p className="mt-2 text-xs text-slate-500">No documents indexed yet.</p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Upload an architecture doc or README, then ask a question about it.
                </p>
              </div>
            )}

            {data?.items.map((document) => (
              <div
                key={document.source_id}
                className="group rounded-xl border border-white/10 bg-slate-900/60 p-3"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-slate-400">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-200" title={document.filename}>
                      {document.filename}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {document.file_type.toUpperCase()} · {document.chunks} chunks
                      {document.pages ? ` · ${document.pages} pages` : ""}
                      {document.uploaded_at ? ` · ${formatRelative(document.uploaded_at)}` : ""}
                    </p>
                  </div>
                  {confirmDeleteId === document.source_id ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void deleteDocument(document.source_id)}
                        disabled={deletingId === document.source_id}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
                        aria-label="Confirm delete"
                      >
                        {deletingId === document.source_id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Check className="h-3 w-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-white/5 text-slate-400 hover:bg-white/10"
                        aria-label="Cancel delete"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(document.source_id)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-600 opacity-0 transition hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100 focus:opacity-100"
                      aria-label={`Delete ${document.filename}`}
                      title="Delete document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {confirmDeleteId === document.source_id && (
                  <p className="mt-2 text-[10px] text-rose-300/80">
                    Delete this document and all of its indexed chunks?
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <footer className="shrink-0 border-t border-white/10 px-5 py-3">
          <p className="text-[10px] leading-4 text-slate-600">
            Uploaded files stay on this machine in the local Chroma index. Duplicate uploads reuse
            the existing document.
          </p>
        </footer>
      </aside>
    </div>
  );
}
