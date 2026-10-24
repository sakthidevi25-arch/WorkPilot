import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Code2,
  FileText,
  FlaskConical,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { TaskMode } from "../types";

export interface TaskModeOption {
  id: TaskMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
}

export const TASK_MODES: TaskModeOption[] = [
  {
    id: "auto",
    label: "Auto Assist",
    shortLabel: "Auto",
    description: "Routes each request to the right workflow automatically.",
    icon: Sparkles,
  },
  {
    id: "project_docs",
    label: "Project Documentation",
    shortLabel: "Project docs",
    description: "Answers grounded in your indexed project documents.",
    icon: BookOpen,
  },
  {
    id: "code_assistant",
    label: "Code Assistant",
    shortLabel: "Code",
    description: "Explains code, flags risks and suggests refactors.",
    icon: Code2,
  },
  {
    id: "incident",
    label: "Incident Investigation",
    shortLabel: "Incident",
    description: "Triages API failures from evidence you provide.",
    icon: AlertTriangle,
  },
  {
    id: "tests",
    label: "Test Generation",
    shortLabel: "Tests",
    description: "Generates xUnit, pytest or Vitest test suites.",
    icon: FlaskConical,
  },
  {
    id: "documentation",
    label: "Documentation Generator",
    shortLabel: "Docs",
    description: "Creates READMEs, API docs, runbooks and RFCs.",
    icon: FileText,
  },
  {
    id: "reports",
    label: "Engineering Reports",
    shortLabel: "Reports",
    description: "Turns evidence into a structured engineering report.",
    icon: ClipboardList,
  },
];

export const MODE_MAP = Object.fromEntries(
  TASK_MODES.map((mode) => [mode.id, mode]),
) as Record<TaskMode, TaskModeOption>;

export const WORKSPACES = [
  "WorkPilot Capstone",
  "Platform Sandbox",
  "Personal Scratchpad",
];

export interface WelcomeCard {
  title: string;
  description: string;
  mode: TaskMode;
  prompt: string;
  icon: LucideIcon;
  gradient: string;
}

export const WELCOME_CARDS: WelcomeCard[] = [
  {
    title: "Project Documentation",
    description: "Search indexed architecture docs, RFCs and runbooks with citations.",
    mode: "project_docs",
    prompt: "What does the architecture documentation say about authentication and authorization?",
    icon: BookOpen,
    gradient: "bg-brand-500/10 text-brand-600",
  },
  {
    title: "Code Assistant",
    description: "Explain code, identify risks, and suggest clean refactors.",
    mode: "code_assistant",
    prompt:
      "Explain this code, identify potential bugs or security issues, and suggest refactors:\n```python\ndef load_user(user_id, db):\n    query = f\"SELECT * FROM users WHERE id = {user_id}\"\n    return db.execute(query).fetchone()\n```",
    icon: Code2,
    gradient: "bg-sky-500/10 text-sky-600",
  },
  {
    title: "Incident Investigation",
    description: "Triage failures with evidence-based analysis and next steps.",
    mode: "incident",
    prompt:
      "Investigate this API failure:\n- Endpoint: GET /api/orders/{id}\n- Status: 500\n- Error: System.NullReferenceException: Object reference not set to an instance of an object.\n- Expected: order details should load for an authorized customer.",
    icon: AlertTriangle,
    gradient: "bg-coral-500/10 text-coral-500",
  },
  {
    title: "Test Generation",
    description: "Generate edge-case focused tests with mocks and coverage notes.",
    mode: "tests",
    prompt:
      "Generate unit tests for this code, including edge cases and dependency failures:\n```python\nclass PricingService:\n    def total(self, items):\n        return sum(item.price * item.quantity for item in items)\n```",
    icon: FlaskConical,
    gradient: "bg-teal-500/10 text-teal-500",
  },
  {
    title: "Documentation Generator",
    description: "Draft READMEs, API docs, runbooks, and RFCs quickly.",
    mode: "documentation",
    prompt: "Write a README for the Orders API service, including setup, configuration and troubleshooting sections.",
    icon: FileText,
    gradient: "bg-orange-500/10 text-orange-500",
  },
  {
    title: "Engineering Reports",
    description: "Turn evidence into a structured report with risks and actions.",
    mode: "reports",
    prompt:
      "Summarize this engineering issue as a report with evidence, recommendations, risks and next steps: intermittent checkout failures caused by a downstream inventory timeout.",
    icon: ClipboardList,
    gradient: "bg-violet-500/10 text-violet-600",
  },
];

export const TOOL_LABELS: Record<string, string> = {
  search_project_docs: "Docs search",
  analyze_code: "Code analysis",
  investigate_api_failure: "Incident triage",
  generate_unit_tests: "Test generation",
  generate_documentation: "Docs generation",
  generate_engineering_report: "Report generation",
};

export const MODE_PLACEHOLDERS: Record<TaskMode, string> = {
  auto: "Ask anything, paste code, or describe a failure…",
  project_docs: "Ask a question about your indexed project documents…",
  code_assistant: "Paste code (or attach a code file) to explain, review or refactor…",
  incident: "Paste the endpoint, status code, exception, stack trace or logs…",
  tests: "Paste the code you want unit tests for…",
  documentation: "Describe the document, API or guide you want to create…",
  reports: "Describe the issue or conversation to turn into an engineering report…",
};

export const LOADING_LABELS: Record<TaskMode, string> = {
  auto: "Routing your request…",
  project_docs: "Searching your project documents…",
  code_assistant: "Analysing the code statically…",
  incident: "Correlating failure evidence…",
  tests: "Generating test cases…",
  documentation: "Drafting documentation…",
  reports: "Building the engineering report…",
};

export const CODE_FILE_EXTENSIONS = [".cs", ".py", ".js", ".jsx", ".ts", ".tsx", ".sql", ".json", ".txt", ".md"];
