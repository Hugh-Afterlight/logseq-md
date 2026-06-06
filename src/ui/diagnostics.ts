import type { PluginState } from "./state";

function formatList(values: string[]): string {
  return values.length > 0 ? values.join(", ") : "none";
}

export function buildDiagnostics(state: PluginState): string {
  const report = state.report;

  return [
    "Plugin: Logseq-MD",
    `Version: ${state.version}`,
    `Status: ${state.pluginStatus}`,
    `Command: ${state.lastCommand ?? "none"}`,
    `Input blocks: ${state.inputBlocks}`,
    `Input chars: ${state.inputChars}`,
    `Repairs: ${formatList(report?.repairs ?? [])}`,
    `Table repairs: ${report?.tableCount ?? 0}`,
    `Heading repairs: ${report?.headingCount ?? 0}`,
    `Blank line cleanups: ${report?.blankLineCount ?? 0}`,
    `Code fences protected: ${report?.codeFenceCount ?? 0}`,
    `Result: ${state.lastResult ?? "none"}`,
    `Warnings: ${formatList(state.warnings)}`,
    `Error: ${state.error ?? "none"}`,
    `Time: ${state.updatedAt ?? "none"}`
  ].join("\n");
}
