import { partitionCodeFences } from "./codeFence";
import { normalizeMarkdownTables } from "./table";

export type RepairStatus = "success" | "warning" | "error" | "unchanged";

export interface RepairReport {
  tableCount: number;
  headingCount: number;
  blankLineCount: number;
  codeFenceCount: number;
  repairs: string[];
  warnings: string[];
}

export interface RepairResult {
  input: string;
  output: string;
  changed: boolean;
  status: RepairStatus;
  report: RepairReport;
  error?: string;
}

function createReport(): RepairReport {
  return {
    tableCount: 0,
    headingCount: 0,
    blankLineCount: 0,
    codeFenceCount: 0,
    repairs: [],
    warnings: []
  };
}

function normalizeHeadings(text: string): { text: string; count: number } {
  let count = 0;
  const lines = text.split("\n").map((line) => {
    const next = line.replace(/^(\s{0,3})(#{1,6})(?!#)([^\s#].+)$/, (_match, indent, hashes, title) => {
      count += 1;
      return `${indent}${hashes} ${String(title).trimStart()}`;
    });
    return next;
  });

  return { text: lines.join("\n"), count };
}

function cleanBlankLines(text: string): { text: string; count: number } {
  const lines = text.split("\n");
  const output: string[] = [];
  let blankRun = 0;
  let count = 0;

  for (const line of lines) {
    const withoutTrailing = line.replace(/[ \t]+$/g, "");
    if (withoutTrailing !== line) count += 1;

    if (withoutTrailing.trim() === "") {
      blankRun += 1;
      if (blankRun <= 2) {
        output.push("");
      } else {
        count += 1;
      }
      continue;
    }

    blankRun = 0;
    output.push(withoutTrailing);
  }

  return { text: output.join("\n"), count };
}

function addRepair(report: RepairReport, repairName: string): void {
  if (!report.repairs.includes(repairName)) {
    report.repairs.push(repairName);
  }
}

export function repairMarkdown(input: string): RepairResult {
  const report = createReport();
  const partition = partitionCodeFences(input);

  if (!partition.ok) {
    report.codeFenceCount = partition.protectedCount;
    report.warnings.push("unclosed-code-fence");

    return {
      input,
      output: input,
      changed: false,
      status: "error",
      report,
      error: partition.error
    };
  }

  report.codeFenceCount = partition.protectedCount;
  if (partition.protectedCount > 0) addRepair(report, "codeFenceProtect");

  const repairedSegments = partition.segments.map((segment) => {
    if (segment.type === "code") return segment.text;

    const tableResult = normalizeMarkdownTables(segment.text);
    if (tableResult.tableCount > 0) {
      report.tableCount += tableResult.tableCount;
      addRepair(report, "tableNormalize");
    }

    const headingResult = normalizeHeadings(tableResult.text);
    if (headingResult.count > 0) {
      report.headingCount += headingResult.count;
      addRepair(report, "headingNormalize");
    }

    const blankResult = cleanBlankLines(headingResult.text);
    if (blankResult.count > 0) {
      report.blankLineCount += blankResult.count;
      addRepair(report, "blankLineClean");
    }

    return blankResult.text;
  });

  const output = repairedSegments.join("\n");
  const changed = output !== input;

  return {
    input,
    output,
    changed,
    status: changed ? "success" : "unchanged",
    report
  };
}
