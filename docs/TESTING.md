# Logseq-MD Testing Guide

## Quick Manual Test

1. Paste a ChatGPT or Claude answer that contains a Markdown table.
2. Open the Logseq-MD panel.
3. Put the cursor inside the pasted block or select the pasted blocks.
4. Click `一键修复`.
5. Confirm the table, headings, paragraphs, and code blocks still mean the same thing.

## Cases To Try

- Standard Markdown table.
- Table pasted as vertical fragments.
- Table surrounded by normal paragraphs.
- Heading without a space, such as `##Title`.
- Fenced code block containing `|` characters.
- Long AI answer with multiple sections.

## Expected Result

- Tables are readable.
- Code blocks are unchanged.
- Headings keep their Markdown heading meaning.
- No content is uploaded or sent to a remote service.
- Diagnostics can be copied when something fails.

## Report A Problem

Open a GitHub issue and include:

- Logseq version.
- Operating system.
- Source of pasted content, for example ChatGPT, Claude, web page, GitHub, or Notion.
- What you expected.
- What happened.
- The copied Logseq-MD diagnostics.

Do not include private note content unless you are comfortable sharing it publicly.
