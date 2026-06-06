# Logseq Marketplace Preparation

This project is prepared for a future Logseq Marketplace submission.

## Current Status

- Public GitHub repository: `Hugh-Afterlight/logseq-md`.
- Root `manifest.json`: present.
- Bilingual README: present.
- README image: present.
- Local validation commands: present.
- GitHub release zip workflow: present.

## Marketplace Checklist

- Test the plugin from a release zip.
- Create a GitHub release, for example `v0.1.0`.
- Confirm the release contains a zip asset other than GitHub's default source zip.
- Confirm README clearly explains what the plugin does and how to use it.
- Confirm README contains at least one image or GIF.
- Fork `logseq/marketplace`.
- Add a package directory under `packages`.
- Add a marketplace `manifest.json` that points to this repository.
- Open a PR to `logseq/marketplace`.

## Suggested Marketplace Manifest

```json
{
  "title": "Logseq-MD",
  "description": "Repair Markdown pasted from AI tools, web pages, GitHub, Notion, and other sources.",
  "author": "Hugh",
  "repo": "Hugh-Afterlight/logseq-md",
  "icon": "",
  "theme": false,
  "web": false,
  "effect": false
}
```
