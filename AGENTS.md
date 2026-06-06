# AGENTS.md

## App Flight Context

This Logseq plugin was planned with App Flight.

Read these documents before coding:

- `BRIEF.md`
- `iterations/v1-launch/PRD.md`
- `UX.md`
- `DESIGN.md`
- `ARCHITECTURE.md`
- `iterations/v1-launch/CONTENT.md`

## Product Boundary

Logseq-MD V0.1 is a local Logseq Markdown repair plugin.

It must:

- Repair current block by manual command.
- Repair selected blocks by manual command.
- Preserve Markdown semantics: table remains table, heading remains heading, code block remains code block.
- Protect fenced code blocks.
- Keep user content local.
- Avoid network requests, telemetry, AI calls, and paste-event interception.
- Use safe write behavior so failed writes preserve original content.

It must not:

- Automatically listen to clipboard or paste events in V0.1.
- Convert tables into Logseq outline blocks by default.
- Convert headings into Logseq parent/child blocks by default.
- Build a full Markdown renderer.
- Add unrelated features or broad refactors.

## Build Rules

- Keep the MVP small.
- Implement one complete user flow before adding secondary features.
- Prefer the architecture in `ARCHITECTURE.md`.
- Do not add dependencies unless they clearly reduce risk or complexity.
- Keep Markdown repair logic in `src/core`.
- Keep Logseq read/write code in `src/logseq`.
- Keep panel and diagnostic code in `src/ui`.
- Run available validation commands before reporting completion.

## Phase Rules

- For work with 5 or more steps, create or update `iterations/v1-launch/.plan/plan.md`.
- Complete one phase at a time.
- After each phase, report changed files, validation, and remaining risks.
- Do not commit unless the user explicitly asks.

## Reporting Rules

After changes, summarize:

- Changed files.
- Validation commands and results.
- Remaining risks or manual checks.

Use plain language for non-programmer users.
