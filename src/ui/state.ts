import type { RepairReport, RepairStatus } from "../core/repairMarkdown";

export const PLUGIN_VERSION = "0.1.0";

export interface PluginState {
  pluginStatus: "available" | "warning" | "error" | "not-running";
  version: string;
  lastCommand: string | null;
  lastResult: RepairStatus | null;
  inputBlocks: number;
  inputChars: number;
  report: RepairReport | null;
  warnings: string[];
  error: string | null;
  updatedAt: string | null;
}

export const state: PluginState = {
  pluginStatus: "not-running",
  version: PLUGIN_VERSION,
  lastCommand: null,
  lastResult: null,
  inputBlocks: 0,
  inputChars: 0,
  report: null,
  warnings: [],
  error: null,
  updatedAt: null
};

export function markAvailable(): void {
  state.pluginStatus = "available";
  state.error = null;
  state.updatedAt = new Date().toISOString();
}

export function updateLastRun(params: {
  command: string;
  result: RepairStatus;
  inputBlocks: number;
  inputChars: number;
  report: RepairReport | null;
  warnings?: string[];
  error?: string | null;
}): void {
  state.lastCommand = params.command;
  state.lastResult = params.result;
  state.inputBlocks = params.inputBlocks;
  state.inputChars = params.inputChars;
  state.report = params.report;
  state.warnings = params.warnings ?? [];
  state.error = params.error ?? null;
  state.pluginStatus = params.result === "error" ? "error" : params.result === "warning" ? "warning" : "available";
  state.updatedAt = new Date().toISOString();
}
