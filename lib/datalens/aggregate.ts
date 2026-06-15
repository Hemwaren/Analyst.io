import type { ChartSpec } from "@/lib/types";
import type { DataRow } from "./parse";
import { isMissing, toNumber } from "./profiler";

export interface ChartPoint {
  name: string;
  value: number;
}

// Executes a DataLens chart specification over the full dataset in the
// browser. The agent decides what to chart; this engine computes it.
export function aggregateForChart(rows: DataRow[], spec: ChartSpec): ChartPoint[] {
  const groups = new Map<string, number[]>();

  for (const row of rows) {
    const rawKey = row[spec.xKey];
    if (rawKey === undefined || isMissing(rawKey)) continue;
    const key = String(rawKey);

    let numeric: number | null = 1;
    if (spec.aggregate !== "count") {
      numeric = toNumber(row[spec.yKey] ?? "");
      if (numeric === null) continue;
    }

    const bucket = groups.get(key);
    if (bucket) bucket.push(numeric);
    else groups.set(key, [numeric]);
  }

  let points: ChartPoint[] = Array.from(groups.entries()).map(([name, values]) => {
    let value = 0;
    switch (spec.aggregate) {
      case "count":
        value = values.length;
        break;
      case "sum":
        value = values.reduce((sum, item) => sum + item, 0);
        break;
      case "avg":
        value = values.length ? values.reduce((sum, item) => sum + item, 0) / values.length : 0;
        break;
      case "min":
        value = Math.min(...values);
        break;
      case "max":
        value = Math.max(...values);
        break;
    }
    return { name, value: Number(value.toFixed(2)) };
  });

  const sort = spec.sort ?? "desc";
  if (sort === "x") {
    points.sort((a, b) => {
      const aNum = Number(a.name);
      const bNum = Number(b.name);
      if (Number.isFinite(aNum) && Number.isFinite(bNum)) return aNum - bNum;
      return a.name.localeCompare(b.name);
    });
  } else {
    points.sort((a, b) => (sort === "asc" ? a.value - b.value : b.value - a.value));
  }

  const topN = spec.topN && spec.topN > 0 ? Math.min(spec.topN, 30) : 12;
  if (points.length > topN) {
    points = points.slice(0, topN);
  }

  return points;
}
