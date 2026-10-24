import {
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ConversationSummary, TaskMode } from "../types";
import { TASK_MODES, WORKSPACES } from "../lib/constants";
import { formatRelative } from "../lib/format";
import { cn } from "../lib/utils";

interface SidebarProps {
  conversations: ConversationSummary[];
  conversationsLoading: boolean;
  conversationsError: string | null;
  selectedId: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  mode: TaskMode;
  onModeChange: (mode: TaskMode) => void;
  workspace: string;
  onWorkspaceChange: (workspace: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onRenameConversation: (conversation: ConversationSummary) => void;
  onDeleteConversation: (conversation: ConversationSummary) => void;
  onOpenSettings: () => void;
  onOpenKnowledge: () => void;
  demoMode: boolean;
}

export default function Sidebar({
  conversations,
  conversationsLoading,
  conversationsError,
  selectedId,
  search,
  onSearchChange,
  onSelectConversation,
  onNewChat,
  mode,
  onModeChange,
  workspace,
  onWorkspaceChange,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onRenameConversation,
  onDeleteConversation,
  onOpenSettings,
  onOpenKnowledge,
  demoMode,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-full w-[286px] shrink-0 flex-col border-r border-[#E5E0F5] bg-[#F0EDFF] transition-all duration-300 lg:static lg:z-auto",
          collapsed ? "lg:w-[84px]" : "lg:w-[286px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        aria-label="Primary navigation"
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center gap-2.5 border-b border-[#E5E0F5] px-4",
            collapsed && "lg:justify-center lg:gap-1 lg:px-2",
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-sky-500 shadow-[0_18px_40px_-24px_rgba(115,87,232,0.9)]">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
            <p className="truncate text-sm font-semibold tracking-tight text-[#28243D]">WorkPilot AI</p>
            <p className="truncate text-[10px] uppercase tracking-wider text-[#77738D]">
              AI engineering copilot
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn("icon-button hidden lg:inline-flex", collapsed && "h-7 w-7 rounded-lg")}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="icon-button lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
          <div className={cn("px-1", collapsed && "lg:hidden")}>
            <label
              htmlFor="workspace-select"
              className="mb-1.5 block px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600"
            >
              Workspace
            </label>
            <select
              id="workspace-select"
              value={workspace}
              onChange={(event) => onWorkspaceChange(event.target.value)}
              className="field cursor-pointer appearance-none bg-slate-950/40 py-2 text-xs"
            >
              {WORKSPACES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onNewChat}
            className={cn(
              "mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_-24px_rgba(115,87,232,0.9)] transition hover:bg-brand-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60",
              collapsed && "lg:px-0",
            )}
            title="New chat"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "lg:hidden")}>New Chat</span>
          </button>

          <div className={cn("relative mt-3", collapsed && "lg:hidden")}>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search conversations…"
              className="field py-2 pl-8 pr-8 text-xs [&::-webkit-search-cancel-button]:hidden"
              aria-label="Search conversations"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="mt-5">
            <p
              className={cn(
                "mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-600",
                collapsed && "lg:hidden",
              )}
            >
              Task modes
            </p>
            <nav className="space-y-0.5" aria-label="Task modes">
              {TASK_MODES.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onModeChange(item.id)}
                    title={collapsed ? item.label : item.description}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60",
                    active
                      ? "bg-brand-500/10 font-medium text-brand-600"
                      : "text-[#77738D] hover:bg-white/60 hover:text-[#28243D]",
                      collapsed && "lg:justify-center lg:px-0",
                    )}
                    aria-pressed={active}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className={cn("min-w-0 flex-1 truncate", collapsed && "lg:hidden")}>
                      {item.label}
                    </span>
                    {active && (
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full bg-brand-300",
                          collapsed && "lg:hidden",
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-5">
            <div
              className={cn(
                "mb-1.5 flex items-center justify-between px-2",
                collapsed && "lg:hidden",
              )}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                Recent
              </p>
              <span className="text-[10px] text-slate-600">{conversations.length}</span>
            </div>

            {conversationsLoading && conversations.length === 0 && (
              <div
                className={cn(
                  "flex items-center gap-2 px-2 py-3 text-xs text-slate-500",
                  collapsed && "lg:justify-center lg:px-0",
                )}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className={cn(collapsed && "lg:hidden")}>Loading…</span>
              </div>
            )}

            {conversationsError && (
              <p className={cn("px-2 py-2 text-[11px] leading-4 text-rose-300", collapsed && "lg:hidden")}>
                {conversationsError}
              </p>
            )}

            {!conversationsLoading && !conversationsError && conversations.length === 0 && (
              <p
                className={cn(
                  "px-2 py-3 text-[11px] leading-5 text-slate-600",
                  collapsed && "lg:hidden",
                )}
              >
                {search ? "No matching conversations." : "No conversations yet. Start with a prompt."}
              </p>
            )}

            <div className="space-y-0.5">
              {conversations.map((conversation) => {
                const active = conversation.id === selectedId;
                return (
                  <div key={conversation.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => onSelectConversation(conversation.id)}
                      title={conversation.title}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60",
                        active
                          ? "bg-white/[0.07] text-slate-100"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
                        collapsed && "lg:justify-center lg:px-0",
                      )}
                    >
                      <MessageSquare
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-brand-300" : "text-slate-600",
                        )}
                      />
                      <span className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
                        <span className="block truncate text-[12.5px] font-medium">
                          {conversation.title}
                        </span>
                        <span className="block truncate text-[10px] text-slate-600">
                          {conversation.message_count} msg · {formatRelative(conversation.updated_at)}
                        </span>
                      </span>
                    </button>
                    <div
                      className={cn(
                        "absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100",
                        collapsed && "lg:hidden",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onRenameConversation(conversation)}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-white/10 hover:text-white"
                        aria-label={`Rename ${conversation.title}`}
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteConversation(conversation)}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                        aria-label={`Delete ${conversation.title}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={cn("mt-4 px-2", collapsed && "lg:hidden")}>
            <button
              type="button"
              onClick={onOpenKnowledge}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 px-2 py-2 text-[11px] text-slate-500 transition hover:border-white/20 hover:text-slate-300"
            >
              Manage knowledge base
            </button>
          </div>
        </div>

        <div className="shrink-0 border-t border-white/[0.06] p-3">
          <button
            type="button"
            onClick={onOpenSettings}
            title="Settings"
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-slate-400 transition hover:bg-white/[0.04] hover:text-slate-200",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className={cn("flex-1", collapsed && "lg:hidden")}>Settings</span>
          </button>

          <div
            className={cn(
              "mt-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-600 to-slate-800 text-[10px] font-bold text-white ring-1 ring-white/10">
              DL
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="truncate text-xs font-medium text-slate-300">Local workspace</p>
              <p className="flex items-center gap-1 truncate text-[10px] text-slate-600">
                {demoMode ? (
                  <>
                    <FlaskConical className="h-2.5 w-2.5 text-amber-400" />
                    Demo session
                  </>
                ) : (
                  "Live session"
                )}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
