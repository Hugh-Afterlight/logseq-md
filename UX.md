# UX.md

## Navigation Model

Logseq-MD V0.1 使用单一状态面板加手动命令的模式。

- 主入口是 Logseq 工具栏按钮，用来打开状态面板。
- 核心操作通过 Logseq slash command 触发。
- 不做独立多页面应用，不做复杂设置页。
- 不自动监听粘贴，也不接管 paste event。

## Screen Map

### 状态面板

用于回答“插件现在能不能用、刚才修复结果是什么、出错时怎么反馈”。

面板包含：

- 插件名称和版本。
- 一键修复按钮。
- 修复当前 block 按钮。
- 修复选中 blocks 按钮。
- 当前运行状态。
- 最近一次命令。
- 最近一次修复结果。
- 最近一次修复报告。
- 最近一次错误。
- 重新检测按钮。
- 复制诊断信息按钮。

### Logseq Slash Commands

V0.1 通过命令完成核心使用流：

- `Logseq-MD: Repair current block`
- `Logseq-MD: Repair selected blocks`
- `Logseq-MD: Repair Markdown table`
- `Logseq-MD: Open status panel`

## Primary Flow

1. 用户从 ChatGPT、Claude、网页、GitHub 或 Notion 复制 Markdown 内容。
2. 用户把内容粘贴到 Logseq。
3. 如果显示异常，用户把光标放在当前 block，或选中连续 blocks。
4. 用户打开 Logseq-MD 面板点击“一键修复”，或执行对应的 Logseq-MD 命令。
5. 插件读取内容并在本地运行修复规则。
6. 插件保护代码块，修复表格、标题和多余空行。
7. 插件安全写回修复结果。
8. 插件显示 3 秒结果提示。
9. 出错时，用户可以打开状态面板复制诊断信息。

## Screen Details

### 状态面板元素

- 标题：Logseq-MD
- 版本：0.1.0
- 主要按钮：一键修复
- 次要按钮：修复当前 block、修复选中 blocks
- 状态：可用、警告、错误、未运行
- 最近一次命令：显示命令名称或“暂无”
- 最近一次结果：success、warning、error、unchanged 或“暂无”
- 修复报告：表格、标题、空行、代码块保护数量
- 错误信息：没有错误时显示“暂无错误”
- 操作按钮：重新检测、复制诊断信息、关闭

### 命令反馈

- 成功：`Logseq-MD：已修复当前 block。`
- 选中 blocks 成功：`Logseq-MD：已修复选中 blocks。`
- 无变化：`Logseq-MD：未发现需要修复的 Markdown 格式。`
- 空内容：`Logseq-MD：当前 block 没有内容。`
- 超过上限：`Logseq-MD：一次最多处理 50 个 blocks。`
- 未闭合代码块：`Logseq-MD：发现未闭合代码块，未修改原内容。`
- 写入失败：`Logseq-MD：写入失败，原内容已保留。`
- 删除旧 blocks 失败：`Logseq-MD：已插入修复内容，但旧 blocks 未能全部删除。`

## States

### Empty States

- 状态面板首次打开时，最近一次命令、最近一次结果和错误信息显示为空状态文案。
- 当前 block 为空时不执行写入。
- 没有选中 blocks 时提示用户选择内容或改用当前 block 命令。

### Loading States

V0.1 的修复逻辑很轻，不做长 loading。命令执行时只在必要时显示短提示。

### Error States

- 读取当前 block 失败。
- 没有可处理内容。
- 选中 blocks 超过 50 个。
- 代码块未闭合。
- 新 block 插入失败。
- 原 block 更新失败。
- 旧 blocks 删除失败。

所有错误都必须保留原内容，并更新诊断状态。

### Success States

- 当前 block 写入成功。
- 选中 blocks 合并并写入成功。
- 未发现可修复内容时不写入，并提示无变化。

## Permissions

V0.1 不需要系统权限，不访问摄像头、麦克风、照片、位置、通知，也不联网。

插件只读取用户主动选择或当前光标所在的 Logseq block。

## Accessibility Notes

- 状态面板按钮使用清晰文本。
- 状态不只依赖颜色，也显示文字。
- 提示文案尽量短，避免技术术语。
- 诊断信息不包含用户笔记原文，方便安全复制反馈。
