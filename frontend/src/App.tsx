import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, FlaskConical, Loader2, RefreshCw, WifiOff, X } from "lucide-react";
import type {
  ChatMessage,
  ConversationSummary,
  HealthResponse,
  TaskMode,
  ToolInfo,
} from "./types";
import { api, getErrorMessage } from "./lib/api";
import {
  CODE_FILE_EXTENSIONS,
  LOADING_LABELS,
  TASK_MODES,
  WORKSPACES,
  type WelcomeCard,
} from "./lib/constants";
import { downloadText } from "./lib/utils";
import { loadSidebarCollapsed, loadWorkspace, saveSidebarCollapsed, saveWorkspace } from "./lib/storage";
import Sidebar from "./components/Sidebar";
import ChatHeader from "./components/ChatHeader";
import WelcomeScreen from "./components/WelcomeScreen";
import MessageList from "./components/MessageList";
import ChatComposer from "./components/ChatComposer";
import KnowledgePanel from "./components/KnowledgePanel";
import SettingsModal from "./components/SettingsModal";
import Modal from "./components/Modal";
import Toast, { type ToastKind, type ToastState } from "./components/Toast";

const LANGUAGE_MAP: Record<string, string> = {
  cs: "csharp",
  py: "python",
  js: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  sql: "sql",
  json: "json",
  md: "markdown",
  txt: "text",
};

function isTaskMode(value: string): value is TaskMode {
  return TASK_MODES.some((mode) => mode.id === value);
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [conversationsError, setConversationsError] = useState<string | null>(null);
  const [conversationsVersion, setConversationsVersion] = useState(0);
  const [conversationLoading, setConversationLoading] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mode, setMode] = useState<TaskMode>("auto");
  const [workspace, setWorkspace] = useState(() => loadWorkspace(WORKSPACES[0]));
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [input, setInput] = useState("");
  const [draftVersion, setDraftVersion] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(loadSidebarCollapsed);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [docCount, setDocCount] = useState<number | null>(null);
  const [demoBannerDismissed, setDemoBannerDismissed] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const [renameTarget, setRenameTarget] = useState<ConversationSummary | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ConversationSummary | null>(null);
  const [dialogBusy, setDialogBusy] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const loadSeqRef = useRef(0);

  const notify = useCallback((kind: ToastKind, message: string) => {
    setToast({ id: Date.now(), kind, message });
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const response = await api.health();
      setHealth(response);
      setHealthError(null);
    } catch (healthLoadError) {
      setHealth(null);
      setHealthError(getErrorMessage(healthLoadError));
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
    const timer = window.setInterval(() => void refreshHealth(), 60_000);
    return () => window.clearInterval(timer);
  }, [refreshHealth]);

  useEffect(() => {
    let cancelled = false;
    api
      .tools()
      .then((response) => {
        if (!cancelled) setTools(response.items);
      })
      .catch(() => {
        if (!cancelled) setTools([]);
      });
    api
      .documents()
      .then((response) => {
        if (!cancelled) setDocCount(response.total);
      })
      .catch(() => {
        if (!cancelled) setDocCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setConversationsLoading(true);
    setConversationsError(null);
    api
      .conversations({ search: debouncedSearch, workspace })
      .then((response) => {
        if (!cancelled) setConversations(response.items);
      })
      .catch((listError) => {
        if (!cancelled) setConversationsError(getErrorMessage(listError));
      })
      .finally(() => {
        if (!cancelled) setConversationsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, workspace, conversationsVersion]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!health?.demo_mode) setDemoBannerDismissed(false);
  }, [health?.demo_mode]);

  const bumpFocus = () => setDraftVersion((value) => value + 1);

  const resetConversationState = () => {
    loadSeqRef.current += 1;
    setSelectedId(null);
    setMessages([]);
    setMode("auto");
    setInput("");
    setError(null);
    setConversationLoading(false);
  };

  const handleNewChat = () => {
    if (sending) {
      notify("info", "Stop the current response before starting a new chat.");
      return;
    }
    resetConversationState();
    setSearch("");
    setMobileSidebarOpen(false);
  };

  const openConversation = async (id: string) => {
    if (sending) {
      notify("info", "Stop the current response before switching conversations.");
      return;
    }
    setMobileSidebarOpen(false);
    setSelectedId(id);
    setError(null);
    setConversationLoading(true);
    const sequence = ++loadSeqRef.current;
    try {
      const detail = await api.conversation(id);
      if (sequence !== loadSeqRef.current) return;
      setMessages(detail.messages);
      if (isTaskMode(detail.task_mode)) setMode(detail.task_mode);
    } catch (loadError) {
      if (sequence !== loadSeqRef.current) return;
      const message = getErrorMessage(loadError);
      setError(message);
      setMessages([]);
      notify("error", message);
    } finally {
      if (sequence === loadSeqRef.current) setConversationLoading(false);
    }
  };

  const handleWorkspaceChange = (nextWorkspace: string) => {
    if (sending) {
      notify("info", "Stop the current response before switching workspaces.");
      return;
    }
    setWorkspace(nextWorkspace);
    saveWorkspace(nextWorkspace);
    setSearch("");
    resetConversationState();
    setMobileSidebarOpen(false);
  };

  const handleModeChange = (nextMode: TaskMode) => {
    setMode(nextMode);
  };

  const handleSidebarToggle = () => {
    setSidebarCollapsed((previous) => {
      const next = !previous;
      saveSidebarCollapsed(next);
      return next;
    });
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    setError(null);
    setInput("");
    const optimisticId = `pending-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      role: "user",
      content: text,
      task_mode: mode,
      metadata: {},
      created_at: new Date().toISOString(),
      pending: true,
    };
    setMessages((previous) => [...previous, optimistic]);

    const controller = new AbortController();
    abortRef.current = controller;
    const conversationId = selectedId;

    try {
      const response = await api.chat(
        {
          message: text,
          conversation_id: conversationId,
          task_mode: mode,
          workspace,
        },
        controller.signal,
      );
      setMessages((previous) =>
        previous.map((message) =>
          message.id === optimisticId ? { ...message, pending: false } : message,
        ).concat(response.message),
      );
      setSelectedId(response.conversation_id);
      setConversationsVersion((version) => version + 1);
    } catch (sendError) {
      const aborted =
        sendError instanceof DOMException && sendError.name === "AbortError";
      if (aborted) {
        setMessages((previous) =>
          previous.map((message) =>
            message.id === optimisticId
              ? { ...message, pending: false, metadata: { ...message.metadata, error: "stopped" } }
              : message,
          ),
        );
        notify("info", "Stopped waiting. The server may still finish the response in the background.");
        setConversationsVersion((version) => version + 1);
      } else {
        const message = getErrorMessage(sendError);
        setError(message);
        setMessages((previous) =>
          previous.map((item) =>
            item.id === optimisticId
              ? { ...item, pending: false, metadata: { ...item.metadata, error: message } }
              : item,
          ),
        );
        notify("error", message);
        if (conversationId) setConversationsVersion((version) => version + 1);
      }
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleFollowup = (prompt: string) => {
    setInput(prompt);
    bumpFocus();
  };

  const handleWelcomeCard = (card: WelcomeCard) => {
    setMode(card.mode);
    setInput(card.prompt);
    bumpFocus();
  };

  const handleAttachCodeFile = async (file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!CODE_FILE_EXTENSIONS.includes(`.${extension}`)) {
      notify("error", "Unsupported file type. Attach a code or text file.");
      return;
    }
    if (file.size > 1_500_000) {
      notify("error", "That file is too large to attach. Keep code attachments under 1.5 MB.");
      return;
    }
    try {
      const content = await file.text();
      const language = LANGUAGE_MAP[extension] ?? extension;
      const block = `\`\`\`${language}\n${content.trimEnd()}\n\`\`\``;
      setInput((previous) => (previous.trim() ? `${previous.trim()}\n\n${block}` : block));
      bumpFocus();
      notify("success", `${file.name} added to the message as text.`);
    } catch {
      notify("error", "Could not read that file.");
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedId || reportLoading) return;
    setReportLoading(true);
    setError(null);
    try {
      const report = await api.generateReport(selectedId);
      downloadText(report.filename, report.markdown);
      const detail = await api.conversation(selectedId);
      setMessages(detail.messages);
      setConversationsVersion((version) => version + 1);
      notify("success", `Report downloaded as ${report.filename}.`);
    } catch (reportError) {
      const message = getErrorMessage(reportError);
      setError(message);
      notify("error", message);
    } finally {
      setReportLoading(false);
    }
  };

  const openRename = (conversation: ConversationSummary) => {
    setRenameTarget(conversation);
    setRenameValue(conversation.title);
  };

  const submitRename = async () => {
    const title = renameValue.trim();
    if (!renameTarget || !title || dialogBusy) return;
    setDialogBusy(true);
    try {
      await api.renameConversation(renameTarget.id, title);
      setConversationsVersion((version) => version + 1);
      setRenameTarget(null);
      notify("success", "Conversation renamed.");
    } catch (renameError) {
      notify("error", getErrorMessage(renameError));
    } finally {
      setDialogBusy(false);
    }
  };

  const openDelete = (conversation: ConversationSummary) => {
    if (sending && conversation.id === selectedId) {
      notify("info", "Stop the current response before deleting this conversation.");
      return;
    }
    setDeleteTarget(conversation);
  };

  const submitDelete = async () => {
    if (!deleteTarget || dialogBusy) return;
    setDialogBusy(true);
    try {
      await api.deleteConversation(deleteTarget.id);
      if (deleteTarget.id === selectedId) resetConversationState();
      setDeleteTarget(null);
      setConversationsVersion((version) => version + 1);
      notify("success", "Conversation deleted.");
    } catch (deleteError) {
      notify("error", getErrorMessage(deleteError));
    } finally {
      setDialogBusy(false);
    }
  };

  const selectedConversation =
    conversations.find((conversation) => conversation.id === selectedId) ?? null;
  const canGenerateReport =
    Boolean(selectedId) &&
    messages.some((message) => message.role === "assistant" && !message.pending);
  const loadingLabel = LOADING_LABELS[mode];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8F7FF] text-[#28243D]">
      <Sidebar
        conversations={conversations}
        conversationsLoading={conversationsLoading}
        conversationsError={conversationsError}
        selectedId={selectedId}
        search={search}
        onSearchChange={setSearch}
        onSelectConversation={(id) => void openConversation(id)}
        onNewChat={handleNewChat}
        mode={mode}
        onModeChange={handleModeChange}
        workspace={workspace}
        onWorkspaceChange={handleWorkspaceChange}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleSidebarToggle}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onRenameConversation={openRename}
        onDeleteConversation={openDelete}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenKnowledge={() => setKnowledgeOpen(true)}
        demoMode={health?.demo_mode ?? true}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          health={health}
          healthError={healthError}
          mode={mode}
          conversation={selectedConversation}
          docCount={docCount}
          onOpenSidebar={() => setMobileSidebarOpen(true)}
          onOpenKnowledge={() => setKnowledgeOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onGenerateReport={() => void handleGenerateReport()}
          reportLoading={reportLoading}
          canGenerateReport={canGenerateReport}
        />

        {healthError && (
          <div className="flex items-center gap-2 border-b border-rose-400/20 bg-rose-500/10 px-4 py-2 text-[11px] text-rose-200">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              Backend offline — start FastAPI on port 8000. ({healthError})
            </span>
            <button
              type="button"
              onClick={() => void refreshHealth()}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rose-400/25 px-2 py-1 font-medium hover:bg-rose-500/15"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        {health?.demo_mode && !demoBannerDismissed && (
          <div className="flex items-center gap-2 border-b border-amber-400/15 bg-amber-400/[0.06] px-4 py-2 text-[11px] text-amber-200/90">
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="min-w-0 flex-1">
              <strong className="font-semibold text-amber-200">Demo mode:</strong> deterministic
              responses and hash-based retrieval. Add a Gemini key in Settings for live reasoning.
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="hidden shrink-0 rounded-md border border-amber-400/25 px-2 py-1 font-medium hover:bg-amber-400/10 sm:block"
            >
              Configure
            </button>
            <button
              type="button"
              onClick={() => setDemoBannerDismissed(true)}
              className="shrink-0 rounded-md p-1 hover:bg-amber-400/10"
              aria-label="Dismiss demo notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <main className="min-h-0 flex-1 overflow-y-auto">
          {conversationLoading ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
              <p className="text-xs">Loading conversation…</p>
            </div>
          ) : messages.length === 0 ? (
            <WelcomeScreen onSelectCard={handleWelcomeCard} />
          ) : (
            <MessageList
              messages={messages}
              sending={sending}
              loadingLabel={loadingLabel}
              onFollowup={handleFollowup}
            />
          )}
        </main>

        {error && (
          <div className="mx-auto flex w-full max-w-4xl items-start gap-2 px-4 pt-2 sm:px-6">
            <div className="flex flex-1 items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="shrink-0 rounded p-0.5 hover:bg-rose-500/20"
                aria-label="Dismiss error"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <ChatComposer
          value={input}
          onChange={setInput}
          onSend={() => void handleSend()}
          onStop={handleStop}
          sending={sending}
          mode={mode}
          onModeChange={handleModeChange}
          onAttachCodeFile={(file) => void handleAttachCodeFile(file)}
          onOpenKnowledge={() => setKnowledgeOpen(true)}
          draftVersion={draftVersion}
        />
      </div>

      <KnowledgePanel
        open={knowledgeOpen}
        onClose={() => setKnowledgeOpen(false)}
        onNotify={notify}
        onDocumentsChanged={setDocCount}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        health={health}
        healthError={healthError}
        tools={tools}
        onRefreshHealth={() => void refreshHealth()}
      />

      <Modal
        open={Boolean(renameTarget)}
        onClose={() => {
          if (!dialogBusy) setRenameTarget(null);
        }}
        title="Rename conversation"
        description="Give this conversation a clearer title."
        footer={
          <>
            <button
              type="button"
              className="ghost-button px-3 py-2 text-xs"
              onClick={() => setRenameTarget(null)}
              disabled={dialogBusy}
            >
              Cancel
            </button>
            <button
              type="button"
              className="primary-button px-4 py-2 text-xs"
              onClick={() => void submitRename()}
              disabled={!renameValue.trim() || dialogBusy}
            >
              {dialogBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save
            </button>
          </>
        }
      >
        <label htmlFor="rename-title" className="mb-1.5 block text-xs font-medium text-slate-400">
          Conversation title
        </label>
        <input
          id="rename-title"
          value={renameValue}
          onChange={(event) => setRenameValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void submitRename();
            }
          }}
          maxLength={120}
          className="field"
          autoFocus
        />
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!dialogBusy) setDeleteTarget(null);
        }}
        title="Delete conversation"
        description="This permanently removes the conversation and its messages from local storage."
        footer={
          <>
            <button
              type="button"
              className="ghost-button px-3 py-2 text-xs"
              onClick={() => setDeleteTarget(null)}
              disabled={dialogBusy}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void submitDelete()}
              disabled={dialogBusy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {dialogBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-300">
          Delete <strong className="text-white">{deleteTarget?.title}</strong>?
        </p>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
