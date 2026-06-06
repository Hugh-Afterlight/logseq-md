import { describe, expect, it } from "vitest";
import { repairCurrentBlock, type LogseqLike } from "../src/logseq/commands";

const rawVerticalTable = [
  "|",
  "**类型**",
  "|",
  "**例子**",
  "|",
  "**适合工具**",
  "|",
  "| ---- | ---- | ---- | ---- | ---- |",
  "|",
  "服务器状态",
  "|",
  "用户列表、订单列表、文章详情、接口返回数据",
  "|",
  "TanStack Query",
  "|",
  "|",
  "客户端状态",
  "|",
  "弹窗是否打开、当前选中的 tab、表单输入、主题色",
  "|",
  "Zustand / Redux / useState",
  "|"
].join("\n");

const collapsedIntermediateTable = [
  "| **类型** | **例子** | **适合工具** | | ---- | ---- | ---- | ---- | ---- | | 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |  |  |  |  |"
].join("\n");

const repairedTable = [
  "| **类型** | **例子** | **适合工具** |",
  "| --- | --- | --- |",
  "| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
  "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |"
].join("\n");

describe("Logseq commands", () => {
  it("automatically performs a post-write repair when Logseq returns an intermediate malformed table", async () => {
    const block = { uuid: "block-1", content: rawVerticalTable };
    const writes: string[] = [];

    const api: LogseqLike = {
      Editor: {
        getCurrentBlock: async () => block,
        getSelectedBlocks: async () => null,
        updateBlock: async (_id, content) => {
          writes.push(content);
          block.content = writes.length === 1 ? collapsedIntermediateTable : content;
        },
        getBlock: async () => block,
        insertBlock: async () => null,
        removeBlock: async () => undefined
      },
      UI: {
        showMsg: async () => undefined
      }
    };

    await repairCurrentBlock(api);

    expect(writes).toHaveLength(2);
    expect(writes[0]).toBe(repairedTable);
    expect(writes[1]).toBe(repairedTable);
    expect(block.content).toBe(repairedTable);
  });
});
