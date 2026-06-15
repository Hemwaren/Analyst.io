import type { ChartSpec, DataLensResult } from "@/lib/types";
import type { AgentDefinition, AgentInput } from "./core/agent-types";
import { joinSections, section } from "./core/prompt-builder";

const CHART_TYPES = ["bar", "line", "area", "pie"];
const AGGREGATES = ["sum", "avg", "count", "min", "max"];

function describeDataset(input: AgentInput): string {
  const profile = input.profile as
    | {
        fileName?: string;
        rowCount?: number;
        columnCount?: number;
        missingCells?: number;
        columns?: { name: string; type: string; missing: number; unique: number; sample: string[] }[];
      }
    | undefined;
  if (!profile) return "";

  const columns = (profile.columns ?? [])
    .map(
      (column) =>
        `- ${column.name} (${column.type}, ${column.missing} missing, ${column.unique} unique, sample: ${column.sample
          .slice(0, 3)
          .join(", ")})`
    )
    .join("\n");

  return `Dataset profile:
File: ${profile.fileName ?? "uploaded file"}
Rows: ${profile.rowCount ?? "unknown"}
Columns: ${profile.columnCount ?? "unknown"}
Missing cells: ${profile.missingCells ?? 0}
Column details:
${columns}`;
}

export const datalensAgent: AgentDefinition = {
  id: "datalens",
  name: "DataLens Agent",
  role: "Data analyst who interprets business datasets and answers natural language questions with grounded insights and chart recommendations.",
  goal: "Answer the analyst's question using only the provided dataset evidence and recommend one chart specification the client can render over the full dataset.",
  documentType: "datalens",
  estimatedTime: "under 1 min",
  temperature: 0.3,
  maxOutputTokens: 2500,
  inputSchema: [
    {
      name: "question",
      label: "Question",
      type: "textarea",
      required: true,
      minLength: 5,
      maxLength: 2000,
      rows: 2,
      placeholder: "Which region generates the most revenue, and is it growing month over month?",
    },
    {
      name: "profile",
      label: "Dataset Profile",
      type: "json",
      required: true,
    },
    {
      name: "sampleRows",
      label: "Sample Rows",
      type: "json",
      required: true,
    },
  ],
  systemInstructions: (input) =>
    joinSections(
      `You receive a dataset profile and a sample of rows. The sample may be a subset, so phrase findings carefully: aggregate values you compute from the sample are indicative, and the chart you specify will be computed over the full dataset by the application.`,
      describeDataset(input),
      `Respond with a single JSON object of this exact shape:
{
  "insight": "Markdown analysis answering the question. Use ## headings, short paragraphs, and bullets. Reference concrete columns and values. Include a 'Key Findings' section and a 'Suggested Next Steps' section.",
  "chart": {
    "type": "one of ${CHART_TYPES.join(", ")}",
    "title": "chart title",
    "xKey": "column name to group by, must exist in the dataset",
    "yKey": "numeric column to aggregate, must exist in the dataset, or the same as xKey when aggregate is count",
    "aggregate": "one of ${AGGREGATES.join(", ")}",
    "topN": 12,
    "sort": "desc"
  }
}
Set "chart" to null only when no sensible chart exists for the question.
Use "count" aggregation for categorical questions. Only reference column names that exist in the profile.`
    ),
  userPrompt: (input) =>
    joinSections(
      section("Question", input.question),
      section(
        "Sample rows (JSON)",
        Array.isArray(input.sampleRows) ? JSON.stringify(input.sampleRows).slice(0, 24000) : input.sampleRows
      )
    ),
  outputSpec: {
    format: "json",
    requiredKeys: ["insight"],
    minLength: 200,
  },
  qualityChecklist: [
    {
      id: "valid-chart",
      description: "The chart specification should use valid type, aggregate, and existing columns.",
      severity: "error",
      test: (output, input) => {
        try {
          const parsed = JSON.parse(output) as DataLensResult;
          if (!parsed.chart) return true;
          const chart = parsed.chart as ChartSpec;
          if (!CHART_TYPES.includes(chart.type)) return false;
          if (!AGGREGATES.includes(chart.aggregate)) return false;
          const profile = input.profile as { columns?: { name: string }[] } | undefined;
          const names = (profile?.columns ?? []).map((column) => column.name);
          if (names.length === 0) return true;
          return names.includes(chart.xKey) && names.includes(chart.yKey);
        } catch {
          return false;
        }
      },
    },
    {
      id: "insight-structure",
      description: "The insight should include a Key Findings section.",
      severity: "warning",
      test: (output) => /key findings/i.test(output),
    },
  ],
  formatOutput: (normalized) => {
    const parsed = JSON.parse(normalized) as DataLensResult;
    return {
      insight: String(parsed.insight ?? ""),
      chart: parsed.chart ?? null,
    } satisfies DataLensResult;
  },
};
