# plan.md

## Iteration

v1-launch

## Goal

Create a local-testable Logseq-MD V0.1 plugin that repairs pasted Markdown source formatting through explicit manual commands.

## Phases

- [x] Phase 1 - App Flight documents and scope lock
- [x] Phase 2 - Plugin scaffold and build setup
- [x] Phase 3 - Markdown repair core with tests
- [x] Phase 4 - Logseq command integration, panel repair buttons, and status panel
- [x] Phase 5 - Local validation and handoff notes

## Validation

- `npm test`
- `npm run typecheck`
- `npm run build`
- Manual Logseq developer-mode loading remains required for final in-app verification.

## Risks

- Logseq table rendering depends on the user's Logseq version.
- Selected block ordering depends on Logseq API behavior.
- V0.1 intentionally avoids clipboard listeners and automatic paste handling.
