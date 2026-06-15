import Papa from "papaparse";

export type DataRow = Record<string, string>;

export interface ParsedDataset {
  rows: DataRow[];
  columns: string[];
}

// Parses a CSV file in the browser using PapaParse.
export function parseCsvFile(file: File): Promise<ParsedDataset> {
  return new Promise((resolve, reject) => {
    Papa.parse<DataRow>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        const columns = (results.meta.fields ?? []).filter(Boolean);
        if (columns.length === 0) {
          reject(new Error("No columns detected. Check that the file has a header row."));
          return;
        }
        const rows = results.data.map((row) => {
          const normalized: DataRow = {};
          for (const column of columns) {
            const value = row[column];
            normalized[column] = value === undefined || value === null ? "" : String(value).trim();
          }
          return normalized;
        });
        resolve({ rows, columns });
      },
      error: (error) => reject(new Error(error.message)),
    });
  });
}

// Parses the first sheet of an Excel file using SheetJS.
export async function parseExcelFile(file: File): Promise<ParsedDataset> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error("The workbook contains no sheets.");

  const sheet = workbook.Sheets[firstSheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  if (json.length === 0) throw new Error("The first sheet is empty.");

  const columns = Object.keys(json[0]).map((column) => column.trim());
  const rows = json.map((row) => {
    const normalized: DataRow = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[key.trim()] = value === undefined || value === null ? "" : String(value).trim();
    }
    return normalized;
  });

  return { rows, columns };
}

export async function parseDatasetFile(file: File): Promise<ParsedDataset> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv") || name.endsWith(".tsv") || name.endsWith(".txt")) {
    return parseCsvFile(file);
  }
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
    return parseExcelFile(file);
  }
  throw new Error("Unsupported file type. Upload a CSV or Excel file.");
}
