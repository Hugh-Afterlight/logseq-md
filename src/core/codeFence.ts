export type MarkdownSegment =
  | { type: "text"; text: string }
  | { type: "code"; text: string };

export interface CodeFencePartition {
  ok: boolean;
  segments: MarkdownSegment[];
  protectedCount: number;
  error?: string;
}

interface OpenFence {
  marker: "`" | "~";
  length: number;
}

const openingFencePattern = /^(\s*)(`{3,}|~{3,})/;

function getOpeningFence(line: string): OpenFence | null {
  const match = line.match(openingFencePattern);
  if (!match) return null;

  const markerText = match[2];
  return {
    marker: markerText[0] as "`" | "~",
    length: markerText.length
  };
}

function isClosingFence(line: string, fence: OpenFence): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith(fence.marker.repeat(fence.length))) return false;

  const markerCount = trimmed.match(new RegExp(`^\\${fence.marker}+`))?.[0].length ?? 0;
  return markerCount >= fence.length;
}

export function partitionCodeFences(input: string): CodeFencePartition {
  const lines = input.split("\n");
  const segments: MarkdownSegment[] = [];
  let textBuffer: string[] = [];
  let codeBuffer: string[] = [];
  let openFence: OpenFence | null = null;
  let protectedCount = 0;

  const flushText = () => {
    if (textBuffer.length === 0) return;
    segments.push({ type: "text", text: textBuffer.join("\n") });
    textBuffer = [];
  };

  for (const line of lines) {
    if (!openFence) {
      const openingFence = getOpeningFence(line);
      if (openingFence) {
        flushText();
        openFence = openingFence;
        codeBuffer = [line];
        protectedCount += 1;
        continue;
      }

      textBuffer.push(line);
      continue;
    }

    codeBuffer.push(line);
    if (isClosingFence(line, openFence)) {
      segments.push({ type: "code", text: codeBuffer.join("\n") });
      codeBuffer = [];
      openFence = null;
    }
  }

  if (openFence) {
    return {
      ok: false,
      segments: [],
      protectedCount,
      error: "unclosed-code-fence"
    };
  }

  flushText();

  return {
    ok: true,
    segments,
    protectedCount
  };
}
