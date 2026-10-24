import type {
  ChatResponse,
  ConversationDetail,
  ConversationListResponse,
  DocumentListResponse,
  HealthResponse,
  IngestResponse,
  ReportResponse,
  TaskMode,
  ToolListResponse,
} from "../types";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(message: string, status: number, code = "request_failed", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const isFormData = options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      `Cannot reach the WorkPilot backend at ${API_BASE_URL}. Is FastAPI running?`,
      0,
      "network_error",
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    let code = "request_failed";
    let details: unknown;
    try {
      const body = await response.json();
      if (body?.error) {
        message = body.error.message || message;
        code = body.error.code || code;
        details = body.error.details;
      } else if (body?.detail) {
        message = typeof body.detail === "string" ? body.detail : message;
      }
    } catch {
      // Non-JSON error body: keep the generic message.
    }
    throw new ApiError(message, response.status, code, details);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export const api = {
  health: () => request<HealthResponse>("/health"),

  tools: () => request<ToolListResponse>("/api/tools"),

  conversations: (params: { search?: string; workspace?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.workspace) query.set("workspace", params.workspace);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request<ConversationListResponse>(`/api/conversations${suffix}`);
  },

  conversation: (id: string) =>
    request<ConversationDetail>(`/api/conversations/${encodeURIComponent(id)}`),

  renameConversation: (id: string, title: string) =>
    request<ConversationDetail>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),

  deleteConversation: (id: string) =>
    request<void>(`/api/conversations/${encodeURIComponent(id)}`, { method: "DELETE" }),

  chat: (
    payload: {
      message: string;
      conversation_id?: string | null;
      task_mode: TaskMode;
      workspace: string;
    },
    signal?: AbortSignal,
  ) =>
    request<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
    }),

  documents: () => request<DocumentListResponse>("/api/documents"),

  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<IngestResponse>("/api/documents/upload", { method: "POST", body: form });
  },

  deleteDocument: (sourceId: string) =>
    request<void>(`/api/documents/${encodeURIComponent(sourceId)}`, { method: "DELETE" }),

  generateReport: (conversationId: string, title?: string) =>
    request<ReportResponse>("/api/reports/generate", {
      method: "POST",
      body: JSON.stringify({ conversation_id: conversationId, title: title || null }),
    }),
};
