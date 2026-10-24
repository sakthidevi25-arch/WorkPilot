const WORKSPACE_KEY = "workpilot.workspace";
const SIDEBAR_KEY = "workpilot.sidebar.collapsed";

export function loadWorkspace(fallback: string): string {
  try {
    return window.localStorage.getItem(WORKSPACE_KEY) || fallback;
  } catch {
    return fallback;
  }
}

export function saveWorkspace(workspace: string): void {
  try {
    window.localStorage.setItem(WORKSPACE_KEY, workspace);
  } catch {
    // Storage can be unavailable in private windows; the in-memory value still works.
  }
}

export function loadSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(collapsed: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_KEY, String(collapsed));
  } catch {
    // Ignore storage failures.
  }
}
