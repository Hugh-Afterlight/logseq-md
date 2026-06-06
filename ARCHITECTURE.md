# ARCHITECTURE.md

## Recommended Stack

- Logseq plugin API with `@logseq/libs`
- TypeScript
- Vite
- Vitest

## Why This Stack

`@logseq/libs` 是 Logseq 插件开发的官方 API 包，用来注册命令、读取 block、写回 block 和显示提示。

TypeScript 用来减少 API 调用和修复规则中的低级错误。Vite 用来生成 Logseq 可以加载的浏览器插件包。Vitest 用来测试 Markdown 修复核心逻辑。

这些依赖都属于小型、常见、稳定的前端插件开发工具，不引入后端、数据库、AI 服务或遥测系统。

## App Structure

```txt
.
├── BRIEF.md
├── PRD.md
├── UX.md
├── DESIGN.md
├── ARCHITECTURE.md
├── AGENTS.md
├── iterations/
│   └── v1-launch/
│       ├── PRD.md
│       ├── CONTENT.md
│       └── .plan/
│           ├── plan.md
│           └── phases/
├── src/
│   ├── main.ts
│   ├── style.css
│   ├── core/
│   │   ├── codeFence.ts
│   │   ├── repairMarkdown.ts
│   │   └── table.ts
│   ├── logseq/
│   │   └── commands.ts
│   └── ui/
│       ├── diagnostics.ts
│       ├── state.ts
│       └── statusPanel.ts
├── tests/
│   └── repairMarkdown.test.ts
├── package.json
├── manifest.json
├── index.html
├── tsconfig.json
└── vite.config.ts
```

## Data Model

V0.1 不保存用户笔记内容。

运行时只保存最近一次命令的轻量状态：

- 插件版本
- 插件状态
- 最近一次命令名称
- 输入 blocks 数量
- 输入字符数
- 修复类型和数量
- 结果状态
- warning 列表
- error 文案
- 时间戳

## Storage Strategy

V0.1 不做持久化存储。状态面板显示的是当前插件运行期间的最近一次结果。

## Native Capabilities And Permissions

不需要系统权限。

Logseq 权限边界：

- 读取当前 block。
- 读取用户选中的 blocks。
- 更新当前 block。
- 插入新 block。
- 删除被替换的旧 blocks。
- 显示 toast。

## Backend And Services

没有后端服务。

不联网，不调用 OpenAI、Claude 或其他远程 API，不上传用户内容，不做 telemetry。

## Environment Variables

V0.1 不需要环境变量。

## Validation Commands

```bash
npm install
npm test
npm run typecheck
npm run build
```

手动验证：

1. 在 Logseq 开发者模式中加载项目目录。
2. 粘贴一段 Markdown 表格。
3. 执行 `Logseq-MD: Repair current block`。
4. 选中多行表格 blocks，执行 `Logseq-MD: Repair selected blocks`。
5. 打开状态面板并复制诊断信息。

## Risks

- Logseq 对标准 Markdown 表格的原生渲染能力可能因版本不同而有差异。V0.1 只修复 Markdown 源格式，不做自定义渲染器。
- Logseq selected blocks API 在不同版本中可能返回顺序差异。V0.1 假设返回顺序接近视觉顺序。
- 插入新 block 成功但删除旧 blocks 失败时，会出现新旧内容同时存在。V0.1 按 PRD 选择保留内容并显示 warning。
- 未闭合代码块会阻止修复，这是为了避免误伤用户内容。
