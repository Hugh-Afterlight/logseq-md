import { describe, expect, it } from "vitest";
import { repairMarkdown } from "../src/core/repairMarkdown";

describe("repairMarkdown", () => {
  it("normalizes a Markdown table without changing it into an outline", () => {
    const input = [
      "类型 | 例子 | 适合工具",
      "--- | --- | ---",
      "服务器状态 | 用户列表、订单列表 | TanStack Query",
      "客户端状态 | 弹窗、tab、表单输入 | Zustand"
    ].join("\n");

    const result = repairMarkdown(input);

    expect(result.status).toBe("success");
    expect(result.output).toBe(
      [
        "| 类型 | 例子 | 适合工具 |",
        "| --- | --- | --- |",
        "| 服务器状态 | 用户列表、订单列表 | TanStack Query |",
        "| 客户端状态 | 弹窗、tab、表单输入 | Zustand |"
      ].join("\n")
    );
  });

  it("pads uneven table rows with empty cells", () => {
    const input = ["| A | B | C |", "| --- | --- | --- |", "| 1 | 2 |", "| 3 | 4 | 5 |"].join("\n");

    const result = repairMarkdown(input);

    expect(result.output).toContain("| 1 | 2 |  |");
  });

  it("preserves table alignment markers", () => {
    const input = ["A | B | C", ":--- | ---: | :---:", "1 | 2 | 3"].join("\n");

    const result = repairMarkdown(input);

    expect(result.output.split("\n")[1]).toBe("| :--- | ---: | :---: |");
  });

  it("protects fenced code blocks from table and heading repair", () => {
    const input = [
      "```ts",
      'const text = "| A | B |";',
      "##NoChangeInsideCode",
      "```",
      "",
      "##NeedsSpace"
    ].join("\n");

    const result = repairMarkdown(input);

    expect(result.output).toContain("##NoChangeInsideCode");
    expect(result.output).toContain("## NeedsSpace");
  });

  it("returns an error and keeps original text for unclosed code fences", () => {
    const input = ["```ts", 'const text = "| A | B |";'].join("\n");

    const result = repairMarkdown(input);

    expect(result.status).toBe("error");
    expect(result.output).toBe(input);
    expect(result.report.warnings).toContain("unclosed-code-fence");
  });

  it("fixes heading spacing outside code fences", () => {
    const result = repairMarkdown("##TanStack Query\n\n###简单说");

    expect(result.output).toBe("## TanStack Query\n\n### 简单说");
    expect(result.report.headingCount).toBe(2);
  });

  it("compresses more than two blank lines outside code fences", () => {
    const input = ["第一段", "", "", "", "第二段"].join("\n");

    const result = repairMarkdown(input);

    expect(result.output).toBe(["第一段", "", "", "第二段"].join("\n"));
  });

  it("does not change plain pipe text without a separator row", () => {
    const input = "这是一行普通文字：A | B | C";

    const result = repairMarkdown(input);

    expect(result.status).toBe("unchanged");
    expect(result.output).toBe(input);
  });

  it("rebuilds a ChatGPT table that Logseq pasted as vertical pipe fragments", () => {
    const input = [
      "简单说：",
      "",
      "|",
      "类型",
      "|",
      "例子",
      "|",
      "适合工具",
      "|",
      "",
      "|",
      "服务器状态",
      "|",
      "用户列表、订单列表、文章详情、接口返回数据",
      "|",
      "TanStack Query",
      "|",
      "",
      "|",
      "客户端状态",
      "|",
      "弹窗是否打开、当前选中的 tab、表单输入、主题色",
      "|",
      "Zustand / Redux / useState",
      "|",
      "",
      "所以它不是完全替代 Redux/Zustand。"
    ].join("\n");

    const result = repairMarkdown(input);

    expect(result.status).toBe("success");
    expect(result.report.tableCount).toBe(1);
    expect(result.output).toBe(
      [
        "简单说：",
        "",
        "| 类型 | 例子 | 适合工具 |",
        "| --- | --- | --- |",
        "| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
        "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |",
        "所以它不是完全替代 Redux/Zustand。"
      ].join("\n")
    );
  });

  it("does not treat vertical separator fragments as extra table columns", () => {
    const input = [
      "|",
      "**类型**",
      "|",
      "**例子**",
      "|",
      "**适合工具**",
      "|",
      "---",
      "|",
      "---",
      "|",
      "---",
      "|",
      "",
      "|",
      "服务器状态",
      "|",
      "用户列表、订单列表、文章详情、接口返回数据",
      "|",
      "TanStack Query",
      "|",
      "",
      "|",
      "客户端状态",
      "|",
      "弹窗是否打开、当前选中的 tab、表单输入、主题色",
      "|",
      "Zustand / Redux / useState",
      "|",
      "所以它不是完全替代 Redux/Zustand。"
    ].join("\n");

    const result = repairMarkdown(input);

    expect(result.status).toBe("success");
    expect(result.report.tableCount).toBe(1);
    expect(result.output).toBe(
      [
        "| **类型** | **例子** | **适合工具** |",
        "| --- | --- | --- |",
        "| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
        "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |",
        "所以它不是完全替代 Redux/Zustand。"
      ].join("\n")
    );
  });

  it("rebuilds an original Logseq vertical paste with a full separator row", () => {
    const input = [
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

    const result = repairMarkdown(input);

    expect(result.status).toBe("success");
    expect(result.report.tableCount).toBe(1);
    expect(result.output).toBe(
      [
        "| **类型** | **例子** | **适合工具** |",
        "| --- | --- | --- |",
        "| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
        "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |"
      ].join("\n")
    );
  });

  it("recovers a table already collapsed into one malformed Logseq line", () => {
    const input = [
      "| **类型** | **例子** | **适合工具** | | ---- | ---- | ---- | ---- | ---- | | 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
      "| --- | --- | --- | --- | --- | --- | --- |",
      "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |  |  |  |  |",
      "所以它不是完全替代 Redux/Zustand，而是把“服务器数据”这一大块从传统状态管理里拆出来，专门处理。"
    ].join("\n");

    const result = repairMarkdown(input);

    expect(result.status).toBe("success");
    expect(result.report.tableCount).toBe(1);
    expect(result.output).toBe(
      [
        "| **类型** | **例子** | **适合工具** |",
        "| --- | --- | --- |",
        "| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |",
        "| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |",
        "所以它不是完全替代 Redux/Zustand，而是把“服务器数据”这一大块从传统状态管理里拆出来，专门处理。"
      ].join("\n")
    );
  });
});
