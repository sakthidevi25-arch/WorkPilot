export type TaskMode =
  | "auto"
  | "project_docs"
  | "code_assistant"
  | "incident"
  | "tests"
  | "documentation"
  | "reports";

export type ToolStatus = "success" | "error" | "skipped";

export interface Citation {
  source_id: string;
  filename: string;
  page?: number | null;
  section?: string | null;
  chunk_index?: number | null;
  excerpt: string;
  score: number;
  embedding_backend: string;
}

export interface ToolExecution {
  tool: string;
  status: ToolStatus;
  summary: string;
  duration_ms: number;
  error?: string | null;
  details: Record<string, unknown>;
}

export interface MessageMetadata {
  intent?: string;
  tool_executions?: ToolExecution[];
  citations?: Citation[];
  followups?: string[];
  warnings?: string[];
  demo_mode?: boolean;
  llm_mode?: string;
  report?: boolean;
  filename?: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | string;
  content: string;
  task_mode: TaskMode | string;
  metadata: MessageMetadata;
  created_at: string;
  pending?: boolean;
}

export interface ChatResponse {
  conversation_id: string;
  conversation_title: string;
  task_mode: string;
  message: ChatMessage;
  tool_executions: ToolExecution[];
  citations: Citation[];
  followups: string[];
  warnings: string[];
  demo_mode: boolean;
  llm_mode: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  workspace: string;
  task_mode: string;
  preview?: string | null;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: ChatMessage[];
}

export interface ConversationListResponse {
  items: ConversationSummary[];
  total: number;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  app: string;
  version: string;
  environment: string;
  llm_mode: string;
  llm_configured: boolean;
  demo_mode: boolean;
  database: string;
  vector_store: string;
}

export interface DocumentInfo {
  source_id: string;
  filename: string;
  file_type: string;
  chunks: number;
  pages?: number | null;
  uploaded_at?: string | null;
  embedding_backend: string;
}

export interface DocumentListResponse {
  items: DocumentInfo[];
  total: number;
  embedding_backend: string;
  demo_mode: boolean;
}

export interface IngestResponse {
  document: DocumentInfo;
  duplicate: boolean;
  message: string;
  demo_mode: boolean;
}

export interface ToolInfo {
  name: string;
  description: string;
  task_modes: string[];
  input_schema: Record<string, unknown>;
  requires_llm: boolean;
  available: boolean;
  demo_mode: boolean;
}

export interface ToolListResponse {
  items: ToolInfo[];
}

export interface ReportResponse {
  filename: string;
  title: string;
  markdown: string;
  demo_mode: boolean;
}
