import type { ChartSpec, DatasetProfile } from "@/lib/types";

export interface ChartSuggestion {
  id: string;
  title: string;
  spec: ChartSpec;
}

function sid(): string {
  return `sugg_${Math.random().toString(36).slice(2, 9)}`;
}

// Derives a set of sensible chart suggestions purely from the dataset profile,
// so users see useful visuals the moment a file is cleaned and loaded. No model
// call is needed for these.
export function recommendCharts(profile: DatasetProfile): ChartSuggestion[] {
  const columns = profile.columns ?? [];
  const numeric = columns.filter((column) => column.type === "number");
  const categorical = columns.filter(
    (column) => (column.type === "text" || column.type === "boolean") && column.unique >= 2 && column.unique <= 40
  );
  const dates = columns.filter((column) => column.type === "date");
  const out: ChartSuggestion[] = [];

  if (numeric.length > 0) {
    for (const cat of categorical.slice(0, 2)) {
      out.push({
        id: sid(),
        title: `${numeric[0].name} by ${cat.name}`,
        spec: { type: "bar", title: `${numeric[0].name} by ${cat.name}`, xKey: cat.name, yKey: numeric[0].name, aggregate: "sum", topN: 12, sort: "desc" },
      });
    }
  }

  for (const cat of categorical.filter((column) => column.unique <= 8).slice(0, 2)) {
    out.push({
      id: sid(),
      title: `Share by ${cat.name}`,
      spec: { type: "pie", title: `Share by ${cat.name}`, xKey: cat.name, yKey: cat.name, aggregate: "count", topN: 8, sort: "desc" },
    });
  }

  if (dates.length > 0 && numeric.length > 0) {
    out.push({
      id: sid(),
      title: `${numeric[0].name} over ${dates[0].name}`,
      spec: { type: "line", title: `${numeric[0].name} over ${dates[0].name}`, xKey: dates[0].name, yKey: numeric[0].name, aggregate: "sum", topN: 30, sort: "x" },
    });
  }

  if (numeric.length > 1 && categorical.length > 0) {
    out.push({
      id: sid(),
      title: `Average ${numeric[1].name} by ${categorical[0].name}`,
      spec: { type: "bar", title: `Average ${numeric[1].name} by ${categorical[0].name}`, xKey: categorical[0].name, yKey: numeric[1].name, aggregate: "avg", topN: 12, sort: "desc" },
    });
  }

  if (out.length === 0) {
    const x = categorical[0] ?? columns[0];
    if (x) {
      out.push({
        id: sid(),
        title: `Count by ${x.name}`,
        spec: { type: "bar", title: `Count by ${x.name}`, xKey: x.name, yKey: x.name, aggregate: "count", topN: 12, sort: "desc" },
      });
    }
  }

  return out.slice(0, 6);
}
