# Logseq-MD PRD

## 文档信息

| 项目 | 内容 |
|---|---|
| 产品名称 | Logseq-MD |
| 文档类型 | Product Requirements Document |
| 版本 | v0.1 MVP |
| 目标读者 | Codex、开发者、测试者、产品维护者 |
| 目标 | 指导完成第一个可本地安装和测试的 Logseq Markdown 显示修复插件 |

## 1. 项目背景

Logseq-MD 是一个 Logseq 插件，用来解决外部 Markdown 内容粘贴进 Logseq 后排版混乱、表格不成表格、标题不成标题、代码块被误判等问题。

用户常见来源包括 ChatGPT、Claude、网页、GitHub、Notion 等。这些内容经常包含 Markdown 表格、标题、代码块、多余空行、富文本转换痕迹。V0.1 的目标不是把 Markdown 转换成 Logseq 大纲，而是尽量修复 Markdown 源格式，让它在 Logseq 中按照 Markdown 原本应该呈现的方式显示。

## 2. 产品目标

### 2.1 MVP 产品目标

| 目标 | 说明 |
|---|---|
| 明确产品定位 | Logseq-MD 是一个 Logseq Markdown 显示修复插件 |
| 保留 Markdown 语义 | 表格仍是表格，标题仍是标题，代码块仍是代码块 |
| 完成核心修复 | 支持 Markdown 表格格式修复、标题格式修复、空行清理 |
| 保护内容安全 | 代码块不会被表格或标题规则误伤 |
| 提供手动命令 | 用户可修复当前 block 或选中 blocks |
| 提供结果反馈 | 修复完成或失败后显示明确提示 |
| 安全替换写入 | 默认覆盖原内容，但写入失败时必须保留原内容 |
| 提供诊断能力 | 出错时能复制诊断信息，方便反馈 |
| 控制范围 | 不做 AI 改写，不做复杂 UI，不做完整 Markdown 渲染器 |

### 2.2 MVP 工程目标

| 目标 | 说明 |
|---|---|
| 插件可运行 | 可在 Logseq 开发者模式中本地加载 |
| 架构清晰 | Markdown 修复核心逻辑与 Logseq API 读写逻辑分离 |
| 可测试 | Markdown 修复函数必须有单元测试 |
| 可扩展 | 后续可新增 HTML 表格、Notion、GitHub 等修复器 |
| 可诊断 | 运行状态、错误信息、最近一次修复报告可查看 |

## 3. 非目标

| 非目标 | 说明 |
|---|---|
| 不默认把表格转成 Logseq 大纲 | V0.1 要保留“表格就是表格”的显示目标 |
| 不默认把标题转成 Logseq 层级 | V0.1 要保留 Markdown 标题语义 |
| 不做完整 Markdown 预览器 | 插件不负责复刻 Typora、Obsidian、GitHub 的全部渲染效果 |
| 不做渲染层 hack | MVP 不通过 DOM MutationObserver 强行改 Logseq 显示层 |
| 不做 AI 自动重写 | MVP 不调用 OpenAI、Claude 或其他远程模型 |
| 不自动监听粘贴 | 已确认 V0.1 先做手动命令，避免误改用户内容 |
| 不支持所有 Markdown 语法 | MVP 只覆盖高频痛点 |
| 不做复杂设置页 | MVP 主窗口只提供状态和诊断 |
| 不做全页自动清洗 | V0.1 只处理当前 block 或选中 blocks |

## 4. 用户角色

| 用户 | 需求 | 产品重点 |
|---|---|---|
| 作者本人 | 长期稳定使用，后续可继续扩展 | 可靠、清晰、可维护 |
| 外部测试者 | 能安装、使用、反馈问题 | 诊断、提示、可复现样例 |
| 重度 Logseq 用户 | 经常粘贴外部 Markdown 内容 | 快速修复显示问题，减少手动调整 |

## 5. 核心使用场景

### 5.1 场景 A：首次打开插件

**触发条件：** 用户安装并启用插件后，点击插件图标打开主窗口。

**用户问题：**

- 插件是否正常运行？
- 当前版本是多少？
- 如果不能用，问题是什么？
- 如何把问题反馈给开发者？

**系统行为：**

- 显示插件名称、版本、运行状态。
- 显示最近一次修复结果。
- 显示最近一次错误。
- 提供“重新检测”和“复制诊断信息”按钮。

### 5.2 场景 B：修复当前 block

**触发条件：** 用户将光标放在一个 block 中，执行命令 `Logseq-MD: Repair current block`。

**系统行为：**

1. 用户手动执行命令后，插件读取当前 block 内容。
2. 插件保护 fenced code block。
3. 插件检测 Markdown 表格、标题、多余空行。
4. 插件修复 Markdown 源格式。
5. 插件不把表格转换成大纲，不把标题转换成子 block。
6. 插件默认用修复结果覆盖当前 block。
7. 如果写入失败，保留原 block 并提示错误。
8. 显示 3 秒结果提示。

**成功提示：**

`Logseq-MD：已修复当前 block。`

**无可修复内容提示：**

`Logseq-MD：未发现需要修复的 Markdown 格式。`

### 5.3 场景 C：修复选中 blocks

**触发条件：** 用户选中多个 blocks，执行命令 `Logseq-MD: Repair selected blocks`。

**典型用途：** Markdown 表格被 Logseq 粘贴拆成多个 block 后，用户选中这些连续 blocks，执行修复命令。

**系统行为：**

1. 读取被选中的 blocks。
2. 如果选中 blocks 数量超过 50 个，不执行，显示提示。
3. 检查选中 blocks 是否有内容。
4. 将选中 blocks 按视觉顺序合并为一个连续 Markdown 片段。
5. 执行 Markdown 修复 pipeline。
6. 生成一个修复后的 Markdown block。
7. 默认用该 block 覆盖原选中 blocks。
8. 实现上必须先在第一个选中 block 的位置插入修复后的 block。
9. 只有插入成功后，才允许删除原选中 blocks。
10. 如果插入失败，不删除原选中 blocks。
11. 如果插入成功但删除失败，新旧内容都保留，并显示 warning。

**失败保护：** 如果插入新 block 失败，不删除原 blocks。

### 5.4 场景 D：修复 Markdown 表格

**输入示例：**

```md
| 类型 | 例子 | 适合工具 |
|---|---|---|
| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |
| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |
```

**输出示例：**

```md
| 类型 | 例子 | 适合工具 |
|---|---|---|
| 服务器状态 | 用户列表、订单列表、文章详情、接口返回数据 | TanStack Query |
| 客户端状态 | 弹窗是否打开、当前选中的 tab、表单输入、主题色 | Zustand / Redux / useState |
```

**说明：** 输出仍然是 Markdown 表格。插件可以规范空格、补齐缺失的边界竖线、整理分隔行，但不能把它改成父子大纲。

### 5.5 场景 E：修复被拆散的 Markdown 表格

**用户在 Logseq 中看到的选中 blocks 可能类似：**

```txt
| 类型 | 例子 | 适合工具 |
|---|---|---|
| 服务器状态 | 用户列表、订单列表 | TanStack Query |
| 客户端状态 | 弹窗、tab、表单输入 | Zustand |
```

**修复后写入一个连续 Markdown block：**

```md
| 类型 | 例子 | 适合工具 |
|---|---|---|
| 服务器状态 | 用户列表、订单列表 | TanStack Query |
| 客户端状态 | 弹窗、tab、表单输入 | Zustand |
```

**用户感知：** 表格仍然是表格，并且更有机会被 Logseq 按表格渲染。

### 5.6 场景 F：保护代码块

**输入示例：**

````md
```ts
const text = "| 类型 | 例子 |";
```
````

**期望结果：**

代码块内容保持原样，不被表格修复器处理。

### 5.7 场景 G：修复标题格式

**输入示例：**

```md
##TanStack Query

###简单说

TanStack Query 是 server-state library。
```

**输出示例：**

```md
## TanStack Query

### 简单说

TanStack Query 是 server-state library。
```

**说明：** 标题仍然是 Markdown 标题，不转换成 Logseq 父子层级。

## 6. 功能需求

### 6.1 F1 插件初始化

| 项 | 要求 |
|---|---|
| 插件启动 | Logseq 启动插件时注册命令和主窗口 |
| 状态 | 初始化成功后状态为 available |
| 错误处理 | 初始化失败时记录错误并显示诊断 |
| 隐私 | 初始化时不联网，不读取不必要内容 |

### 6.2 F2 命令注册

MVP 至少注册以下命令：

| 命令名 | 触发位置 | 行为 |
|---|---|---|
| `Logseq-MD: Repair current block` | Slash command | 修复当前 block 的 Markdown 显示问题 |
| `Logseq-MD: Repair selected blocks` | Slash command | 修复选中 blocks，适合表格被拆散的情况 |
| `Logseq-MD: Repair Markdown table` | Slash command | 专门修复 Markdown 表格源码，不转大纲 |
| `Logseq-MD: Open status panel` | Toolbar 或命令 | 打开状态和诊断窗口 |

V0.1 不注册自动 paste 监听器。

### 6.3 F3 Markdown 表格检测

**必须识别：**

```md
| A | B |
|---|---|
| 1 | 2 |
```

```md
A | B
--- | ---
1 | 2
```

```md
| A | B |
| :--- | ---: |
| 1 | 2 |
```

**必须忽略：**

- fenced code block 内部的表格样文本。
- 未包含 header 行和 separator 行的普通文本。
- 只有一行且没有 separator 的管道符文本。

**可不支持：**

- 嵌套表格。
- 跨行单元格。
- HTML 表格。
- 单元格内未转义的复杂竖线。
- GitHub Flavored Markdown 的全部边界情况。

### 6.4 F4 Markdown 表格修复

修复规则：

| 规则 | 说明 |
|---|---|
| 表格语义 | 输出仍然是 Markdown 表格 |
| 行合并 | 对选中 blocks 中连续表格行进行合并 |
| 竖线 | 尽量补齐行首和行尾竖线 |
| 空格 | 规范为 `| A | B |` 形式 |
| 分隔行 | 保留左对齐、右对齐、居中对齐标记，例如 `:---`、`---:`、`:---:` |
| 列数 | 表头、分隔行、数据行列数不一致时，尽量补齐空单元格 |
| 空单元格 | 保留为空单元格，不删除整列 |
| 单元格内容 | trim 首尾空白，但不拆分逗号、顿号、斜杠等内容 |
| `<br>` | V0.1 可转换为空格，不做多行单元格 |
| 解析失败 | 不改原文，提示“未能安全识别 Markdown 表格” |

### 6.5 F5 Markdown 标题修复

修复规则：

| 规则 | 说明 |
|---|---|
| 标题语义 | 输出仍然是 Markdown 标题 |
| 空格修复 | `##标题` 修复为 `## 标题` |
| 层级保留 | 不改变 `#` 数量，不把 `##` 降级或升级 |
| 最大层级 | 支持 `#` 到 `######` |
| 代码块保护 | code fence 内部的 `#` 不处理 |
| 空标题 | 例如 `##` 单独一行，不处理或提示 warning |

### 6.6 F6 多余空行清理

清理规则：

| 规则 | 说明 |
|---|---|
| 保守清理 | 不破坏 Markdown 段落结构 |
| 行尾空白 | 删除行尾多余空格，代码块内除外 |
| 连续空行 | 超过 2 个连续空行时压缩为 2 个 |
| 表格内部 | 表格连续行之间不允许插入空行 |
| 代码块内部 | 不修改代码块内部空行 |

### 6.7 F7 代码块保护

支持 fenced code block：

````md
```ts
const a = 1
```
````

以及：

````md
~~~js
const a = 1
~~~
````

规则：

| 规则 | 说明 |
|---|---|
| 完整代码块 | 必须保护，不参与表格和标题修复 |
| 语言标记 | 保留，例如 `ts`、`js`、`python` |
| 未闭合代码块 | 整段不执行修复，提示用户代码块未闭合 |
| inline code | V0.1 尽量保留，不做复杂解析 |

### 6.8 F8 安全替换写入

默认 outputMode 为 `replace`。

当前 block 写入规则：

1. 读取原 block 内容。
2. 生成修复结果。
3. 如果修复结果与原内容相同，不写入，只提示无变化。
4. 使用安全写入方式更新当前 block。
5. 如果写入失败，原内容必须仍然存在。
6. 显示结果提示。

选中 blocks 写入规则：

1. 读取所有选中 blocks。
2. 如果数量超过 50 个，不执行。
3. 合并为连续 Markdown 片段。
4. 生成修复结果。
5. 在第一个选中 block 之前或之后插入修复结果，具体位置以最接近原视觉位置为准。
6. 插入成功后再删除原选中 blocks。
7. 插入失败时不删除原内容。
8. 删除失败时新旧内容都保留，并显示 warning。

### 6.9 F9 状态面板

状态面板必须包含：

| 区域 | 内容 |
|---|---|
| 插件状态 | 可用、警告、错误、未运行 |
| 版本信息 | 插件版本，例如 `0.1.0` |
| 最近一次命令 | 命令名称 |
| 最近一次结果 | success、warning、error、unchanged |
| 修复报告 | 表格修复数量、标题修复数量、空行清理数量、代码块保护数量 |
| 错误信息 | 最近一次错误 |
| 诊断按钮 | 复制诊断信息 |

### 6.10 F10 诊断信息

诊断信息不应包含用户原文内容。

诊断信息包含：

```txt
Plugin: Logseq-MD
Version: 0.1.0
Command: Repair selected blocks
Input blocks: 5
Input chars: 842
Repairs: tableNormalize, headingNormalize, blankLineClean, codeFenceProtect
Result: success
Warnings: none
Error: none
Time: 2026-06-06T00:00:00+08:00
```

## 7. 数据与隐私要求

| 要求 | 说明 |
|---|---|
| 本地运行 | 所有修复逻辑在本地执行 |
| 不联网 | 不调用任何远程 API |
| 不上传 | 不上传用户笔记内容 |
| 不 telemetry | 不收集使用统计 |
| 诊断不含原文 | 诊断信息只包含数量、状态、错误码，不包含用户内容 |

## 8. 验收标准

### 8.1 MVP 核心验收

给定一段从 ChatGPT 复制来的 Markdown 表格，用户粘贴到 Logseq 后，如果显示异常，用户选中相关 blocks，执行 `Repair selected blocks`，插件能把它修复成一个标准 Markdown 表格 block，并尽量让 Logseq 显示为表格。

同时必须满足：

- 不把表格转换成 Logseq 大纲。
- 不把标题转换成 Logseq 父子层级。
- 不破坏代码块。
- 写入失败时原内容仍然存在。
- 无可修复内容时不修改内容。
- 超过 50 个选中 blocks 时不执行。

### 8.2 测试用例

| 编号 | 用例 | 预期 |
|---|---|---|
| T1 | 标准 Markdown 表格 | 输出仍是标准 Markdown 表格 |
| T2 | 表格行被拆成多个 blocks | 选中后合并为一个连续 Markdown 表格 block |
| T3 | 表格分隔行缺少边界竖线 | 补齐为标准形式 |
| T4 | 表格列数不一致 | 尽量补齐空单元格或提示 warning |
| T5 | 代码块内包含 `| A | B |` | 不转换、不修复 |
| T6 | 未闭合代码块 | 不修改，提示错误 |
| T7 | `##标题` | 修复为 `## 标题` |
| T8 | 标题在代码块中 | 不处理 |
| T9 | 多余空行超过 2 个 | 压缩为最多 2 个 |
| T10 | 当前 block 为空 | 不修改，提示当前 block 没有内容 |
| T11 | 选中 blocks 超过 50 个 | 不执行，提示一次最多 50 个 |
| T12 | 写入失败 | 原内容保留，显示错误 |
| T13 | 插入成功但删除失败 | 新旧内容都保留，显示 warning |
| T14 | 无可修复内容 | 不写入，提示未发现需要修复的 Markdown |

## 9. 版本规划

### 9.1 V0.1 本地测试版

范围：

- 手动命令触发。
- 当前 block 修复。
- 选中 blocks 修复。
- Markdown 表格修复。
- Markdown 标题基础修复。
- 多余空行保守清理。
- 代码块保护。
- 状态面板和诊断信息。
- 安全替换写入。

### 9.2 V0.2 可评估能力

- 粘贴后自动检测但不自动改写。
- HTML 表格转 Markdown 表格。
- Notion 富文本适配。
- GitHub callout 修复。
- 修复前后预览。
- 插入到下方模式。
- 可选命令：转换为 Logseq 大纲。
- 如果 Logseq 原生表格渲染不足，评估自定义表格 renderer。

### 9.3 V1.0 方向

- 插件市场上架。
- 中英文 README。
- 稳定的设置页。
- 更多来源适配。
- 更完整的 Markdown 显示修复规则。

## 10. 开发交付物

Codex 需要交付：

| 文件或目录 | 要求 |
|---|---|
| `package.json` | 包含 build、dev、test 脚本 |
| `manifest.json` | Logseq 插件 manifest |
| `src/main.ts` | 插件入口 |
| `src/core/*` | Markdown 修复纯函数 |
| `src/logseq/*` | Logseq 读写适配层 |
| `src/ui/*` | 状态面板和通知 |
| `tests/*` | Vitest 单元测试 |
| `README.md` | 本地安装、使用、测试说明 |
| `CHANGELOG.md` | 记录 v0.1.0 |
| `LICENSE` | 建议 MIT |

