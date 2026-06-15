import type { ColumnProfile, ColumnType, DatasetProfile } from "@/lib/types";
import type { DataRow } from "./parse";

function isMissing(value: string): boolean {
  if (value === "") return true;
  const lowered = value.toLowerCase();
  return lowered === "null" || lowered === "na" || lowered === "n/a" || lowered === "none";
}

function toNumber(value: string): number | null {
  const cleaned = value.replace(/[,$%\s]/g, "");
  if (cleaned === "" || cleaned === "-") return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function looksLikeDate(value: string): boolean {
  if (/^\d{4}-\d{2}(-\d{2})?/.test(value)) return true;
  if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(value)) return true;
  if (/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-]/i.test(value)) return true;
  return false;
}

function inferColumnType(values: string[]): ColumnType {
  const nonMissing = values.filter((value) => !isMissing(value));
  if (nonMissing.length === 0) return "text";

  const booleanCount = nonMissing.filter((value) =>
    ["true", "false", "yes", "no", "y", "n"].includes(value.toLowerCase())
  ).length;
  if (booleanCount / nonMissing.length > 0.9) return "boolean";

  const numberCount = nonMissing.filter((value) => toNumber(value) !== null).length;
  if (numberCount / nonMissing.length > 0.85) return "number";

  const dateCount = nonMissing.filter(looksLikeDate).length;
  if (dateCount / nonMissing.length > 0.8) return "date";

  return "text";
}

// Builds a structural profile of the dataset: row and column counts, missing
// values, inferred types, and per-column statistics.
export function profileDataset(fileName: string, rows: DataRow[], columns: string[]): DatasetProfile {
  let missingCells = 0;
  const columnProfiles: ColumnProfile[] = columns.map((columnName) => {
    const values = rows.map((row) => row[columnName] ?? "");
    const missing = values.filter(isMissing).length;
    missingCells += missing;

    const nonMissing = values.filter((value) => !isMissing(value));
    const uniqueValues = new Set(nonMissing);
    const type = inferColumnType(values);

    const profile: ColumnProfile = {
      name: columnName,
      type,
      missing,
      unique: uniqueValues.size,
      sample: Array.from(uniqueValues).slice(0, 5),
    };

    if (type === "number") {
      const numbers = nonMissing
        .map(toNumber)
        .filter((value): value is number => value !== null);
      if (numbers.length > 0) {
        profile.min = Math.min(...numbers);
        profile.max = Math.max(...numbers);
        profile.mean = Number(
          (numbers.reduce((sum, value) => sum + value, 0) / numbers.length).toFixed(2)
        );
      }
    }

    return profile;
  });

  return {
    fileName,
    rowCount: rows.length,
    columnCount: columns.length,
    missingCells,
    columns: columnProfiles,
  };
}

export { toNumber, isMissing };
