export interface TableNormalizeResult {
  text: string;
  tableCount: number;
}

interface ParsedRow {
  cells: string[];
}

interface VerticalTableCandidate {
  rows: ParsedRow[];
  endIndex: number;
}

function isBlankLine(line: string): boolean {
  return line.trim() === "";
}

function isStandalonePipeLine(line: string): boolean {
  return line.trim() === "|";
}

function splitUnescapedPipes(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let escaped = false;

  for (const char of line) {
    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      current += char;
      escaped = true;
      continue;
    }

    if (char === "|") {
      cells.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells;
}

function parsePipeRow(line: string): ParsedRow | null {
  if (!line.includes("|")) return null;

  const startsWithPipe = line.trimStart().startsWith("|");
  const endsWithPipe = line.trimEnd().endsWith("|");
  const cells = splitUnescapedPipes(line);

  if (startsWithPipe) cells.shift();
  if (endsWithPipe) cells.pop();

  const trimmedCells = cells.map((cell) => cell.trim());
  if (trimmedCells.length < 2) return null;

  return { cells: trimmedCells };
}

function isSeparatorCell(cell: string): boolean {
  return /^:?-{3,}:?$/.test(cell.trim());
}

function isSeparatorRow(row: ParsedRow | null): boolean {
  return Boolean(row && row.cells.length >= 2 && row.cells.every(isSeparatorCell));
}

function isSeparatorPipeRowText(text: string): boolean {
  return isSeparatorRow(parsePipeRow(text));
}

function normalizeSeparatorCell(cell: string): string {
  const trimmed = cell.trim();
  const left = trimmed.startsWith(":");
  const right = trimmed.endsWith(":");

  if (left && right) return ":---:";
  if (left) return ":---";
  if (right) return "---:";
  return "---";
}

function normalizeContentCell(cell: string): string {
  return cell.replace(/<br\s*\/?>/gi, " ").trim();
}

function padCells(cells: string[], count: number, fill: string): string[] {
  const next = [...cells];
  while (next.length < count) next.push(fill);
  return next.slice(0, count);
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(" | ")} |`;
}

function isTableStart(lines: string[], index: number): boolean {
  const header = parsePipeRow(lines[index]);
  const separator = parsePipeRow(lines[index + 1] ?? "");
  return Boolean(header && isSeparatorRow(separator));
}

function collectTableRows(lines: string[], startIndex: number): { rows: ParsedRow[]; endIndex: number } {
  const rows: ParsedRow[] = [];
  let index = startIndex;

  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === "") break;

    const row = parsePipeRow(line);
    if (!row) break;

    rows.push(row);
    index += 1;
  }

  return { rows, endIndex: index };
}

function normalizeTable(rows: ParsedRow[]): string[] {
  const recoveredRows = recoverCollapsedVerticalTableRows(rows);
  if (recoveredRows) {
    return normalizeVerticalTable(recoveredRows);
  }

  const maxColumns = rows.reduce((max, row) => Math.max(max, row.cells.length), 0);
  const header = padCells(rows[0].cells.map(normalizeContentCell), maxColumns, "");
  const separator = padCells(rows[1].cells.map(normalizeSeparatorCell), maxColumns, "---");
  const body = rows.slice(2).map((row) => padCells(row.cells.map(normalizeContentCell), maxColumns, ""));

  return [formatRow(header), formatRow(separator), ...body.map(formatRow)];
}

function findEmbeddedSeparatorStart(cells: string[]): number {
  return cells.findIndex((cell) => isSeparatorCell(cell));
}

function recoverCollapsedVerticalTableRows(rows: ParsedRow[]): ParsedRow[] | null {
  if (rows.length < 2) return null;

  const firstCells = rows[0].cells.map(normalizeContentCell);
  const separatorStart = findEmbeddedSeparatorStart(firstCells);
  if (separatorStart <= 0) return null;

  const header = firstCells.slice(0, separatorStart).filter((cell) => cell !== "");
  if (header.length < 2) return null;

  let dataStart = separatorStart;
  while (dataStart < firstCells.length && (firstCells[dataStart] === "" || isSeparatorCell(firstCells[dataStart]))) {
    dataStart += 1;
  }

  const firstData = firstCells.slice(dataStart).filter((cell) => cell !== "");
  const recoveredRows: ParsedRow[] = [{ cells: header }];
  if (firstData.length >= 2) {
    recoveredRows.push({ cells: firstData.slice(0, header.length) });
  }

  for (const row of rows.slice(2)) {
    const cells = row.cells.map(normalizeContentCell).filter((cell) => cell !== "");
    if (cells.length >= 2) {
      recoveredRows.push({ cells: cells.slice(0, header.length) });
    }
  }

  return recoveredRows.length >= 2 ? recoveredRows : null;
}

function normalizeVerticalTable(rows: ParsedRow[]): string[] {
  const maxColumns = rows.reduce((max, row) => Math.max(max, row.cells.length), 0);
  const header = padCells(rows[0].cells.map(normalizeContentCell), maxColumns, "");
  const separator = Array.from({ length: maxColumns }, () => "---");
  const body = rows.slice(1).map((row) => padCells(row.cells.map(normalizeContentCell), maxColumns, ""));

  return [formatRow(header), formatRow(separator), ...body.map(formatRow)];
}

function nextMeaningfulLineIndex(lines: string[], index: number): number {
  let nextIndex = index;
  while (nextIndex < lines.length && isBlankLine(lines[nextIndex])) {
    nextIndex += 1;
  }
  return nextIndex;
}

function readVerticalCell(lines: string[], index: number): { cell: string | null; endIndex: number } {
  const parts: string[] = [];
  let nextIndex = index;

  while (nextIndex < lines.length && !isStandalonePipeLine(lines[nextIndex])) {
    const line = lines[nextIndex].trim();
    if (line !== "") parts.push(line);
    nextIndex += 1;
  }

  return {
    cell: parts.length > 0 ? parts.join(" ") : null,
    endIndex: nextIndex
  };
}

function consumeVerticalSeparatorRun(lines: string[], contentIndex: number): number {
  let index = contentIndex;
  let lastPipeIndex = contentIndex;

  while (index < lines.length) {
    const cellResult = readVerticalCell(lines, index);
    if (!cellResult.cell || !isSeparatorCell(cellResult.cell)) break;

    lastPipeIndex = cellResult.endIndex;
    const nextIndex = nextMeaningfulLineIndex(lines, lastPipeIndex + 1);
    if (nextIndex >= lines.length || !hasClosingPipeForVerticalCell(lines, nextIndex)) break;
    if (isStandalonePipeLine(lines[nextIndex])) {
      index = nextMeaningfulLineIndex(lines, nextIndex + 1);
    } else {
      index = nextIndex;
    }
  }

  return lastPipeIndex;
}

function hasClosingPipeForVerticalCell(lines: string[], index: number): boolean {
  let nextIndex = index;

  while (nextIndex < lines.length) {
    if (isStandalonePipeLine(lines[nextIndex])) return true;

    nextIndex += 1;
  }

  return false;
}

function parseVerticalRow(lines: string[], startIndex: number): { row: ParsedRow; endIndex: number } | null {
  if (!isStandalonePipeLine(lines[startIndex])) return null;

  const cells: string[] = [];
  let index = startIndex + 1;

  while (index < lines.length) {
    index = nextMeaningfulLineIndex(lines, index);

    if (index >= lines.length) {
      return cells.length >= 2 ? { row: { cells }, endIndex: index } : null;
    }

    if (isStandalonePipeLine(lines[index])) {
      const nextIndex = nextMeaningfulLineIndex(lines, index + 1);
      if (nextIndex >= lines.length || isStandalonePipeLine(lines[nextIndex])) {
        return cells.length >= 2 ? { row: { cells }, endIndex: index + 1 } : null;
      }

      if (!hasClosingPipeForVerticalCell(lines, nextIndex)) {
        return cells.length >= 2 ? { row: { cells }, endIndex: index + 1 } : null;
      }

      index += 1;
      continue;
    }

    const cellResult = readVerticalCell(lines, index);
    if (cellResult.cell) {
      if (isSeparatorPipeRowText(cellResult.cell) && cells.length >= 2) {
        return {
          row: { cells },
          endIndex: cellResult.endIndex
        };
      }

      if (isSeparatorCell(cellResult.cell) && cells.length >= 2) {
        return {
          row: { cells },
          endIndex: consumeVerticalSeparatorRun(lines, index)
        };
      }

      cells.push(cellResult.cell);
    }
    index = cellResult.endIndex;
  }

  return cells.length >= 2 ? { row: { cells }, endIndex: index } : null;
}

function collectVerticalTable(lines: string[], startIndex: number): VerticalTableCandidate | null {
  const rows: ParsedRow[] = [];
  let index = startIndex;

  while (index < lines.length) {
    index = nextMeaningfulLineIndex(lines, index);
    if (index >= lines.length || !isStandalonePipeLine(lines[index])) break;

    const parsed = parseVerticalRow(lines, index);
    if (!parsed) break;

    if (!isSeparatorRow(parsed.row)) {
      rows.push(parsed.row);
    }
    index = parsed.endIndex;
  }

  if (rows.length < 2) return null;

  const maxColumns = rows.reduce((max, row) => Math.max(max, row.cells.length), 0);
  const rowsWithEnoughCells = rows.filter((row) => row.cells.length >= 2).length;
  if (maxColumns < 2 || rowsWithEnoughCells < 2) return null;

  return {
    rows,
    endIndex: index
  };
}

export function normalizeMarkdownTables(text: string): TableNormalizeResult {
  const lines = text.split("\n");
  const output: string[] = [];
  let index = 0;
  let tableCount = 0;

  while (index < lines.length) {
    if (isStandalonePipeLine(lines[index])) {
      const verticalTable = collectVerticalTable(lines, index);
      if (verticalTable) {
        output.push(...normalizeVerticalTable(verticalTable.rows));
        tableCount += 1;
        index = verticalTable.endIndex;
        continue;
      }
    }

    if (index < lines.length - 1 && isTableStart(lines, index)) {
      const { rows, endIndex } = collectTableRows(lines, index);

      if (rows.length >= 2 && isSeparatorRow(rows[1])) {
        output.push(...normalizeTable(rows));
        tableCount += 1;
        index = endIndex;
        continue;
      }
    }

    output.push(lines[index]);
    index += 1;
  }

  return {
    text: output.join("\n"),
    tableCount
  };
}
