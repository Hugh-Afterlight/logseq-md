import panelCss from "../style.css?inline";
import { buildDiagnostics } from "./diagnostics";
import { markAvailable, state } from "./state";

type LogseqLike = {
  hideMainUI?: () => void;
  showMainUI?: (opts?: { autoFocus: boolean }) => void;
  setMainUIInlineStyle?: (style: Record<string, unknown>) => void;
  UI?: {
    showMsg?: (message: string, status?: string, opts?: Record<string, unknown>) => Promise<void> | void;
  };
};

export interface StatusPanelActions {
  repairSmart: () => Promise<void>;
  repairCurrent: () => Promise<void>;
  repairSelected: () => Promise<void>;
}

let panelActions: StatusPanelActions | null = null;

export function setStatusPanelActions(actions: StatusPanelActions): void {
  panelActions = actions;
}

interface PanelPosition {
  top: number;
  left: number;
}

const DEFAULT_PANEL_POSITION: PanelPosition = {
  top: 72,
  left: 24
};
const PANEL_POSITION_STORAGE_KEY = "logseq-md-panel-position";
let panelPosition: PanelPosition | null = null;

function getPanelPosition(): PanelPosition {
  if (panelPosition) return panelPosition;

  if (typeof localStorage !== "undefined") {
    try {
      const stored = localStorage.getItem(PANEL_POSITION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<PanelPosition>;
        if (typeof parsed.top === "number" && typeof parsed.left === "number") {
          panelPosition = {
            top: Math.max(8, parsed.top),
            left: Math.max(8, parsed.left)
          };
          return panelPosition;
        }
      }
    } catch {
      // Ignore invalid stored UI state.
    }
  }

  panelPosition = DEFAULT_PANEL_POSITION;
  return panelPosition;
}

function savePanelPosition(position: PanelPosition): void {
  panelPosition = position;

  if (typeof localStorage === "undefined") return;

  try {
    localStorage.setItem(PANEL_POSITION_STORAGE_KEY, JSON.stringify(position));
  } catch {
    // Position memory is a convenience only.
  }
}

function applyPanelPosition(api: LogseqLike, position = getPanelPosition()): void {
  api.setMainUIInlineStyle?.({
    position: "fixed",
    zIndex: 9999,
    top: `${position.top}px`,
    left: `${position.left}px`,
    right: "auto",
    width: "420px",
    maxWidth: "calc(100vw - 32px)",
    background: "transparent"
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statusLabel(): string {
  if (state.pluginStatus === "available") return "可用";
  if (state.pluginStatus === "warning") return "警告";
  if (state.pluginStatus === "error") return "错误";
  return "未运行";
}

function reportText(): string {
  if (!state.report) return "暂无修复记录";

  return [
    `表格：${state.report.tableCount}`,
    `标题：${state.report.headingCount}`,
    `空行：${state.report.blankLineCount}`,
    `代码块保护：${state.report.codeFenceCount}`
  ].join(" / ");
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand("copy");
  textarea.remove();
  return ok;
}

function setActionButtonsDisabled(disabled: boolean): void {
  document.querySelectorAll<HTMLButtonElement>("[data-logseq-md-action]").forEach((button) => {
    button.disabled = disabled;
  });
}

async function runPanelAction(action: (() => Promise<void>) | undefined): Promise<void> {
  if (!action) return;

  setActionButtonsDisabled(true);
  try {
    await action();
  } finally {
    setActionButtonsDisabled(false);
  }
}

function attachPanelDrag(api: LogseqLike): void {
  const header = document.querySelector<HTMLElement>(".logseq-md-header");
  if (!header) return;

  header.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("button")) return;

    event.preventDefault();

    const startPosition = getPanelPosition();
    const startX = event.screenX;
    const startY = event.screenY;

    document.body.classList.add("logseq-md-dragging");

    const handleMove = (moveEvent: PointerEvent) => {
      const nextPosition = {
        top: Math.max(8, startPosition.top + moveEvent.screenY - startY),
        left: Math.max(8, startPosition.left + moveEvent.screenX - startX)
      };
      panelPosition = nextPosition;
      applyPanelPosition(api, nextPosition);
    };

    const handleUp = () => {
      document.removeEventListener("pointermove", handleMove);
      document.body.classList.remove("logseq-md-dragging");
      savePanelPosition(getPanelPosition());
    };

    document.addEventListener("pointermove", handleMove);
    document.addEventListener("pointerup", handleUp, { once: true });
  });
}

export function renderStatusPanel(api: LogseqLike): void {
  if (typeof document === "undefined") return;

  const root = document.getElementById("app");
  if (!root) return;

  root.innerHTML = `
    <style>${panelCss}</style>
    <section class="logseq-md-panel" role="dialog" aria-label="Logseq-MD status">
      <header class="logseq-md-header">
        <div>
          <h1>Logseq-MD</h1>
          <p>Version ${escapeHtml(state.version)}</p>
        </div>
        <button id="logseq-md-close" type="button">关闭</button>
      </header>
      <main class="logseq-md-body">
        <section class="quick-actions" aria-label="repair actions">
          <button id="logseq-md-smart-repair" data-logseq-md-action="true" class="primary-action" type="button">
            一键修复
          </button>
          <div class="secondary-actions">
            <button id="logseq-md-repair-current" data-logseq-md-action="true" type="button">修复当前 block</button>
            <button id="logseq-md-repair-selected" data-logseq-md-action="true" type="button">修复选中 blocks</button>
          </div>
        </section>
        <div class="status-row">
          <span>插件状态</span>
          <strong class="status-${escapeHtml(state.pluginStatus)}">${escapeHtml(statusLabel())}</strong>
        </div>
        <div class="status-row">
          <span>最近一次命令</span>
          <strong>${escapeHtml(state.lastCommand ?? "暂无")}</strong>
        </div>
        <div class="status-row">
          <span>最近一次结果</span>
          <strong>${escapeHtml(state.lastResult ?? "暂无")}</strong>
        </div>
        <div class="status-row">
          <span>修复报告</span>
          <strong>${escapeHtml(reportText())}</strong>
        </div>
        <div class="status-row">
          <span>最近一次错误</span>
          <strong>${escapeHtml(state.error ?? "暂无错误")}</strong>
        </div>
        <pre aria-label="diagnostics">${escapeHtml(buildDiagnostics(state))}</pre>
      </main>
      <footer class="logseq-md-actions">
        <button id="logseq-md-refresh" type="button">重新检测</button>
        <button id="logseq-md-copy" type="button">复制诊断信息</button>
      </footer>
    </section>
  `;

  document.getElementById("logseq-md-close")?.addEventListener("click", () => {
    api.hideMainUI?.();
  });

  document.getElementById("logseq-md-refresh")?.addEventListener("click", () => {
    markAvailable();
    renderStatusPanel(api);
  });

  document.getElementById("logseq-md-copy")?.addEventListener("click", async () => {
    const ok = await copyText(buildDiagnostics(state)).catch(() => false);
    if (ok) {
      await api.UI?.showMsg?.("Logseq-MD：诊断信息已复制。", "success", { timeout: 3000 });
    } else {
      await api.UI?.showMsg?.("Logseq-MD：未能复制诊断信息。", "error", { timeout: 3000 });
    }
  });

  document.getElementById("logseq-md-smart-repair")?.addEventListener("click", async () => {
    await runPanelAction(panelActions?.repairSmart);
  });

  document.getElementById("logseq-md-repair-current")?.addEventListener("click", async () => {
    await runPanelAction(panelActions?.repairCurrent);
  });

  document.getElementById("logseq-md-repair-selected")?.addEventListener("click", async () => {
    await runPanelAction(panelActions?.repairSelected);
  });

  attachPanelDrag(api);
}

export function openStatusPanel(api: LogseqLike): void {
  applyPanelPosition(api);
  renderStatusPanel(api);
  api.showMainUI?.({ autoFocus: true });
}
