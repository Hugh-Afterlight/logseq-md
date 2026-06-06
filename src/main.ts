import "@logseq/libs";
import { repairCurrentBlock, repairMarkdownTable, repairSelectedBlocks, repairSmart } from "./logseq/commands";
import { markAvailable } from "./ui/state";
import { openStatusPanel, renderStatusPanel, setStatusPanelActions } from "./ui/statusPanel";

declare const logseq: any;

function registerCommands() {
  logseq.Editor.registerSlashCommand("Logseq-MD: Repair current block", async () => {
    await repairCurrentBlock(logseq);
  });

  logseq.Editor.registerSlashCommand("Logseq-MD: Repair selected blocks", async () => {
    await repairSelectedBlocks(logseq);
  });

  logseq.Editor.registerSlashCommand("Logseq-MD: Repair Markdown table", async () => {
    await repairMarkdownTable(logseq);
  });

  logseq.Editor.registerSlashCommand("Logseq-MD: Open status panel", () => {
    openStatusPanel(logseq);
  });
}

function registerPanelActions() {
  setStatusPanelActions({
    repairSmart: async () => repairSmart(logseq),
    repairCurrent: async () => repairCurrentBlock(logseq),
    repairSelected: async () => repairSelectedBlocks(logseq)
  });
}

function registerToolbar() {
  logseq.provideModel({
    openLogseqMdPanel() {
      openStatusPanel(logseq);
    }
  });

  logseq.App.registerUIItem?.("toolbar", {
    key: "logseq-md-toolbar",
    template: `
      <a class="button" data-on-click="openLogseqMdPanel" title="Logseq-MD">
        <span style="font-weight: 700; font-size: 12px;">MD</span>
      </a>
    `
  });
}

async function main() {
  markAvailable();
  registerPanelActions();
  renderStatusPanel(logseq);
  registerCommands();
  registerToolbar();
  await logseq.UI.showMsg?.("Logseq-MD：插件已启动。", "success", { timeout: 3000 });
}

logseq.ready(main).catch((error: unknown) => {
  console.error("[Logseq-MD] failed to start", error);
});
