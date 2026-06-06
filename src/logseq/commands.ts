import { repairMarkdown, type RepairReport, type RepairResult, type RepairStatus } from "../core/repairMarkdown";
import { updateLastRun } from "../ui/state";
import { renderStatusPanel } from "../ui/statusPanel";

const MAX_SELECTED_BLOCKS = 50;

type BlockIdentity = string | number;

type LogseqBlock = {
  id?: number;
  uuid?: string;
  content?: string;
};

export type LogseqLike = {
  Editor: {
    getCurrentBlock: () => Promise<LogseqBlock | null>;
    getSelectedBlocks: () => Promise<LogseqBlock[] | null>;
    updateBlock: (block: BlockIdentity, content: string) => Promise<void>;
    getBlock: (block: BlockIdentity) => Promise<LogseqBlock | null>;
    insertBlock: (
      block: BlockIdentity,
      content: string,
      opts?: Partial<{ before: boolean; sibling: boolean }>
    ) => Promise<LogseqBlock | null>;
    removeBlock: (block: BlockIdentity) => Promise<void>;
    registerSlashCommand?: (name: string, action: () => Promise<void> | void) => unknown;
  };
  UI?: {
    showMsg?: (message: string, status?: string, opts?: Record<string, unknown>) => Promise<void> | void;
  };
};

function blockIdentity(block: LogseqBlock): BlockIdentity | null {
  return block.uuid ?? block.id ?? null;
}

function blockContent(block: LogseqBlock): string {
  return typeof block.content === "string" ? block.content : "";
}

async function notify(api: LogseqLike, message: string, status: "success" | "warning" | "error" = "success") {
  await api.UI?.showMsg?.(message, status, { timeout: 3000 });
}

function setRunState(api: LogseqLike, params: {
  command: string;
  result: RepairStatus;
  inputBlocks: number;
  inputChars: number;
  report: RepairReport | null;
  warnings?: string[];
  error?: string | null;
}) {
  updateLastRun(params);
  renderStatusPanel(api);
}

function emptyReport(): RepairReport {
  return {
    tableCount: 0,
    headingCount: 0,
    blankLineCount: 0,
    codeFenceCount: 0,
    repairs: [],
    warnings: []
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function markPostWriteRepair(report: RepairReport): RepairReport {
  return {
    ...report,
    repairs: report.repairs.includes("postWriteRepair") ? report.repairs : [...report.repairs, "postWriteRepair"]
  };
}

async function updateBlockUntilStable(
  api: LogseqLike,
  id: BlockIdentity,
  firstResult: RepairResult
): Promise<RepairResult> {
  let finalResult = firstResult;

  await api.Editor.updateBlock(id, firstResult.output);

  for (let pass = 0; pass < 2; pass += 1) {
    await sleep(80);

    const rereadBlock = await api.Editor.getBlock(id).catch(() => null);
    const rereadContent = rereadBlock ? blockContent(rereadBlock) : "";
    if (!rereadContent.trim()) break;

    const nextResult = repairMarkdown(rereadContent);
    if (nextResult.status === "error" || !nextResult.changed) break;

    finalResult = {
      ...nextResult,
      report: markPostWriteRepair(nextResult.report)
    };
    await api.Editor.updateBlock(id, finalResult.output);
  }

  return finalResult;
}

export async function repairCurrentBlock(api: LogseqLike, command = "Repair current block"): Promise<void> {
  const block = await api.Editor.getCurrentBlock();
  const id = block ? blockIdentity(block) : null;
  const content = block ? blockContent(block) : "";

  if (!block || id === null || content.trim() === "") {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: block ? 1 : 0,
      inputChars: content.length,
      report: emptyReport(),
      error: "empty-current-block"
    });
    await notify(api, "Logseq-MD：当前 block 没有内容。", "error");
    return;
  }

  const result = repairMarkdown(content);

  if (result.status === "error") {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: 1,
      inputChars: content.length,
      report: result.report,
      warnings: result.report.warnings,
      error: result.error ?? "repair-error"
    });
    await notify(api, "Logseq-MD：发现未闭合代码块，未修改原内容。", "error");
    return;
  }

  if (!result.changed) {
    setRunState(api, {
      command,
      result: "unchanged",
      inputBlocks: 1,
      inputChars: content.length,
      report: result.report
    });
    await notify(api, "Logseq-MD：未发现需要修复的 Markdown 格式。", "success");
    return;
  }

  try {
    const stableResult = await updateBlockUntilStable(api, id, result);
    setRunState(api, {
      command,
      result: "success",
      inputBlocks: 1,
      inputChars: content.length,
      report: stableResult.report
    });
    await notify(api, "Logseq-MD：已修复当前 block。", "success");
  } catch (error) {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: 1,
      inputChars: content.length,
      report: result.report,
      error: error instanceof Error ? error.message : "update-block-failed"
    });
    await notify(api, "Logseq-MD：写入失败，原内容已保留。", "error");
  }
}

export async function repairSelectedBlocks(api: LogseqLike, command = "Repair selected blocks"): Promise<void> {
  const blocks = (await api.Editor.getSelectedBlocks()) ?? [];

  if (blocks.length === 0) {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: 0,
      inputChars: 0,
      report: emptyReport(),
      error: "no-selected-blocks"
    });
    await notify(api, "Logseq-MD：没有选中 blocks。", "error");
    return;
  }

  if (blocks.length > MAX_SELECTED_BLOCKS) {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: blocks.length,
      inputChars: 0,
      report: emptyReport(),
      error: "too-many-selected-blocks"
    });
    await notify(api, "Logseq-MD：一次最多处理 50 个 blocks。", "error");
    return;
  }

  const firstId = blockIdentity(blocks[0]);
  const merged = blocks.map(blockContent).join("\n");

  if (firstId === null || merged.trim() === "") {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: blocks.length,
      inputChars: merged.length,
      report: emptyReport(),
      error: "empty-selected-blocks"
    });
    await notify(api, "Logseq-MD：没有可处理的选中内容。", "error");
    return;
  }

  const result = repairMarkdown(merged);

  if (result.status === "error") {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: blocks.length,
      inputChars: merged.length,
      report: result.report,
      warnings: result.report.warnings,
      error: result.error ?? "repair-error"
    });
    await notify(api, "Logseq-MD：发现未闭合代码块，未修改原内容。", "error");
    return;
  }

  const shouldConsolidateTable = blocks.length > 1 && result.report.tableCount > 0;
  if (!result.changed && !shouldConsolidateTable) {
    setRunState(api, {
      command,
      result: "unchanged",
      inputBlocks: blocks.length,
      inputChars: merged.length,
      report: result.report
    });
    await notify(api, "Logseq-MD：未发现需要修复的 Markdown 格式。", "success");
    return;
  }

  if (blocks.length === 1) {
    try {
      const stableResult = await updateBlockUntilStable(api, firstId, result);
      setRunState(api, {
        command,
        result: "success",
        inputBlocks: 1,
        inputChars: merged.length,
        report: stableResult.report
      });
      await notify(api, "Logseq-MD：已修复选中 block。", "success");
    } catch (error) {
      setRunState(api, {
        command,
        result: "error",
        inputBlocks: 1,
        inputChars: merged.length,
        report: result.report,
        error: error instanceof Error ? error.message : "update-selected-block-failed"
      });
      await notify(api, "Logseq-MD：写入失败，原内容已保留。", "error");
    }
    return;
  }

  try {
    await api.Editor.insertBlock(firstId, result.output, { before: true, sibling: true });
  } catch (error) {
    setRunState(api, {
      command,
      result: "error",
      inputBlocks: blocks.length,
      inputChars: merged.length,
      report: result.report,
      error: error instanceof Error ? error.message : "insert-block-failed"
    });
    await notify(api, "Logseq-MD：写入失败，原内容已保留。", "error");
    return;
  }

  const failedDeletes: string[] = [];
  for (const block of blocks) {
    const id = blockIdentity(block);
    if (id === null) continue;

    try {
      await api.Editor.removeBlock(id);
    } catch {
      failedDeletes.push(String(id));
    }
  }

  if (failedDeletes.length > 0) {
    setRunState(api, {
      command,
      result: "warning",
      inputBlocks: blocks.length,
      inputChars: merged.length,
      report: result.report,
      warnings: ["delete-old-blocks-failed"],
      error: `delete failures: ${failedDeletes.length}`
    });
    await notify(api, "Logseq-MD：已插入修复内容，但旧 blocks 未能全部删除。", "warning");
    return;
  }

  setRunState(api, {
    command,
    result: "success",
    inputBlocks: blocks.length,
    inputChars: merged.length,
    report: result.report
  });
  await notify(api, "Logseq-MD：已修复选中 blocks。", "success");
}

export async function repairMarkdownTable(api: LogseqLike): Promise<void> {
  const selected = await api.Editor.getSelectedBlocks().catch(() => []);
  if (selected && selected.length > 0) {
    await repairSelectedBlocks(api, "Repair Markdown table");
    return;
  }

  await repairCurrentBlock(api, "Repair Markdown table");
}

export async function repairSmart(api: LogseqLike): Promise<void> {
  const selected = await api.Editor.getSelectedBlocks().catch(() => []);
  if (selected && selected.length > 0) {
    await repairSelectedBlocks(api, "Smart repair selected blocks");
    return;
  }

  await repairCurrentBlock(api, "Smart repair current block");
}
