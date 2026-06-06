# CONTENT.md

## App Copy

- 插件名称：Logseq-MD
- 版本：0.1.0
- 状态标题：插件状态
- 最近一次命令：最近一次命令
- 最近一次结果：最近一次结果
- 修复报告：修复报告
- 最近一次错误：最近一次错误
- 诊断信息：诊断信息

## Buttons And Actions

- 重新检测
- 复制诊断信息
- 关闭
- 一键修复
- 修复当前 block
- 修复选中 blocks

Slash commands:

- `Logseq-MD: Repair current block`
- `Logseq-MD: Repair selected blocks`
- `Logseq-MD: Repair Markdown table`
- `Logseq-MD: Open status panel`

## Empty States

- 最近一次命令：暂无
- 最近一次结果：暂无
- 最近一次错误：暂无错误
- 修复报告：暂无修复记录

## Error Messages

- `Logseq-MD：当前 block 没有内容。`
- `Logseq-MD：没有选中 blocks。`
- `Logseq-MD：一次最多处理 50 个 blocks。`
- `Logseq-MD：发现未闭合代码块，未修改原内容。`
- `Logseq-MD：写入失败，原内容已保留。`
- `Logseq-MD：已插入修复内容，但旧 blocks 未能全部删除。`
- `Logseq-MD：未能复制诊断信息。`

## Success Messages

- `Logseq-MD：已修复当前 block。`
- `Logseq-MD：已修复选中 blocks。`
- `Logseq-MD：已修复 Markdown 表格。`
- `Logseq-MD：未发现需要修复的 Markdown 格式。`
- `Logseq-MD：诊断信息已复制。`

## Sample Data

Markdown 表格：

```md
类型 | 例子 | 适合工具
--- | --- | ---
服务器状态 | 用户列表、订单列表 | TanStack Query
客户端状态 | 弹窗、tab、表单输入 | Zustand
```

标题：

```md
##TanStack Query

###简单说
```

代码块保护：

````md
```ts
const text = "| 类型 | 例子 |";
```
````

## AI-Generated Content Requests

V0.1 不需要 AI 生成内容。
