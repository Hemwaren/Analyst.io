"use client";

import { useMemo, useState } from "react";
import { BarChart3, FileX2, LayoutDashboard, RefreshCw, Save, Search, Sparkles } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import FileUpload from "@/components/datalens/FileUpload";
import DatasetPreview from "@/components/datalens/DatasetPreview";
import ChartRenderer from "@/components/datalens/ChartRenderer";
import DashboardBuilder from "@/components/datalens/DashboardBuilder";
import MarkdownRenderer from "@/components/agents/MarkdownRenderer";
import SaveToWorkspaceDialog from "@/components/agents/SaveToWorkspaceDialog";
import { useToast } from "@/components/ui/toast";
import { parseDatasetFile, type DataRow } from "@/lib/datalens/parse";
import { profileDataset } from "@/lib/datalens/profiler";
import { aggregateForChart, type ChartPoint } from "@/lib/datalens/aggregate";
import { recommendCharts } from "@/lib/datalens/recommend";
import { cn } from "@/lib/utils/cn";
import type { ChartSpec, DataLensResult, DatasetProfile } from "@/lib/types";

const SAMPLE_ROWS_FOR_AGENT = 60;

export default function DataLensPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<DataRow[]>([]);
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [tab, setTab] = useState<"explore" | "dashboard">("explore");
  const [question, setQuestion] = useState("");
  const [analysing, setAnalysing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [insight, setInsight] = useState<string | null>(null);
  const [chartSpec, setChartSpec] = useState<ChartSpec | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [saveOpen, setSaveOpen] = useState(false);
  const [dashSaveOpen, setDashSaveOpen] = useState(false);
  const [dashContent, setDashContent] = useState("");

  // Deterministic chart suggestions and their computed data, derived the moment
  // a dataset is profiled.
  const suggestions = useMemo(() => (profile ? recommendCharts(profile) : []), [profile]);
  const suggestionCharts = useMemo(
    () => suggestions.map((suggestion) => ({ ...suggestion, data: aggregateForChart(rows, suggestion.spec) })),
    [suggestions, rows]
  );

  const handleFile = async (file: File) => {
    setParsing(true);
    setParseError(null);
    setInsight(null);
    setChartSpec(null);
    setChartData([]);
    try {
      const parsed = await parseDatasetFile(file);
      if (parsed.rows.length === 0) {
        setParseError("The file parsed but contains no data rows.");
        setRows([]);
        setProfile(null);
        return;
      }
      const datasetProfile = profileDataset(file.name, parsed.rows, parsed.columns);
      setRows(parsed.rows);
      setProfile(datasetProfile);
      setTab("explore");
      toast({
        title: "Dataset ready",
        description: `${datasetProfile.rowCount.toLocaleString()} rows and ${datasetProfile.columnCount} columns profiled.`,
        variant: "success",
      });
    } catch (error) {
      setParseError(error instanceof Error ? error.message : "Could not parse the file.");
      setRows([]);
      setProfile(null);
    } finally {
      setParsing(false);
    }
  };

  const handleAnalyse = async () => {
    if (!profile || rows.length === 0) return;
    if (question.trim().length < 5) {
      toast({ title: "Ask a fuller question", description: "Describe what you want to learn from the data.", variant: "error" });
      return;
    }

    setAnalysing(true);
    setAnalysisError(null);
    setInsight(null);
    setChartSpec(null);
    setChartData([]);

    try {
      const response = await fetch("/api/agents/datalens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: {
            question: question.trim(),
            profile,
            sampleRows: rows.slice(0, SAMPLE_ROWS_FOR_AGENT),
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setAnalysisError(data.error ?? "Analysis failed. Please try again.");
        return;
      }
      const result = (data.formatted ?? JSON.parse(data.output)) as DataLensResult;
      setInsight(result.insight);
      if (result.chart) {
        const spec = result.chart as ChartSpec;
        const points = aggregateForChart(rows, spec);
        setChartSpec(spec);
        setChartData(points);
      }
    } catch {
      setAnalysisError("Could not reach the DataLens Agent. Check your connection and try again.");
    } finally {
      setAnalysing(false);
    }
  };

  const resetDataset = () => {
    setRows([]);
    setProfile(null);
    setQuestion("");
    setInsight(null);
    setChartSpec(null);
    setChartData([]);
    setParseError(null);
    setAnalysisError(null);
    setTab("explore");
  };

  const buildReportMarkdown = (): string => {
    if (!profile || !insight) return "";
    const chartSection = chartSpec
      ? `\n\n## Chart Specification\n\n- Type: ${chartSpec.type}\n- Grouped by: ${chartSpec.xKey}\n- Measure: ${
          chartSpec.aggregate === "count" ? "count of rows" : `${chartSpec.aggregate} of ${chartSpec.yKey}`
        }\n\n| ${chartSpec.xKey} | Value |\n| --- | --- |\n${chartData
          .map((point) => `| ${point.name} | ${point.value} |`)
          .join("\n")}`
      : "";
    return `# DataLens Insight Report\n\n**Dataset:** ${profile.fileName} (${profile.rowCount.toLocaleString()} rows, ${
      profile.columnCount
    } columns)\n\n**Question:** ${question.trim()}\n\n${insight}${chartSection}`;
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "DataLens" }]} />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-ink">DataLens</h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
              Upload a dataset to see an instant profile and recommended visuals, ask questions in plain
              English, and drag charts into a BI dashboard mockup.
            </p>
          </div>
          {profile ? (
            <GlassButton size="sm" onClick={resetDataset}>
              <RefreshCw size={13} />
              New dataset
            </GlassButton>
          ) : null}
        </div>
      </div>

      {!profile ? (
        <div className="mx-auto max-w-2xl">
          <FileUpload onFile={handleFile} busy={parsing} />
          {parseError ? (
            <div className="mt-4">
              <ErrorState title="Could not read the file" message={parseError} />
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <DatasetPreview profile={profile} rows={rows} />

          {/* Tabs */}
          <div className="glass inline-flex rounded-[10px] p-0.5 shadow-purple-sm">
            {([
              { value: "explore", label: "Explore", icon: Search },
              { value: "dashboard", label: "Dashboard Builder", icon: LayoutDashboard },
            ] as const).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-xs font-bold transition",
                  tab === item.value ? "gradient-primary text-white shadow-purple-sm" : "text-muted hover:text-ink"
                )}
              >
                <item.icon size={13} />
                {item.label}
              </button>
            ))}
          </div>

          {tab === "explore" ? (
            <div className="space-y-6">
              {/* Ask your data */}
              <div className="rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm">
                <h2 className="text-sm font-bold text-ink">Ask your data</h2>
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                  <div className="glass flex h-11 flex-1 items-center gap-2.5 rounded-[10px] px-3.5 shadow-purple-sm focus-within:ring-2 focus-within:ring-soft">
                    <Sparkles size={15} className="shrink-0 text-primary" />
                    <input
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") handleAnalyse();
                      }}
                      placeholder="Which category drives the most revenue, and how is it trending?"
                      className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
                    />
                  </div>
                  <GradientButton onClick={handleAnalyse} loading={analysing} className="sm:w-auto">
                    <BarChart3 size={15} />
                    {analysing ? "Analysing" : "Analyse"}
                  </GradientButton>
                </div>
                <p className="mt-2 text-[10.5px] text-muted">
                  The agent receives the dataset profile and the first {SAMPLE_ROWS_FOR_AGENT} rows. Charts are
                  computed locally over all {profile.rowCount.toLocaleString()} rows.
                </p>
              </div>

              {analysing ? (
                <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
                  <LoadingState
                    title="The DataLens Agent is analysing"
                    messages={[
                      "Reading the dataset profile",
                      "Interpreting your question",
                      "Drafting grounded findings",
                      "Designing the chart specification",
                    ]}
                  />
                </div>
              ) : analysisError ? (
                <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
                  <ErrorState message={analysisError} onRetry={handleAnalyse} />
                </div>
              ) : insight ? (
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
                    <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                      <h2 className="text-sm font-bold text-ink">Insight</h2>
                      <GradientButton size="sm" onClick={() => setSaveOpen(true)}>
                        <Save size={13} />
                        Save report
                      </GradientButton>
                    </div>
                    <div className="px-5 py-4">
                      <MarkdownRenderer content={insight} />
                    </div>
                  </div>
                  <div>
                    {chartSpec ? (
                      <ChartRenderer spec={chartSpec} data={chartData} />
                    ) : (
                      <div className="rounded-card-lg border border-line bg-surface shadow-purple-sm">
                        <EmptyState
                          icon={FileX2}
                          title="No chart for this question"
                          description="The agent judged that this question is best answered in writing. Ask a comparative or trend question to get a chart."
                          compact
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Recommended visuals */}
              {suggestionCharts.length > 0 ? (
                <div>
                  <h2 className="mb-3 text-sm font-bold text-ink">Recommended visuals</h2>
                  <div className="grid gap-5 lg:grid-cols-2">
                    {suggestionCharts.map((suggestion) => (
                      <ChartRenderer key={suggestion.id} spec={suggestion.spec} data={suggestion.data} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <DashboardBuilder
              profile={profile}
              rows={rows}
              onSave={(content) => {
                setDashContent(content);
                setDashSaveOpen(true);
              }}
            />
          )}
        </>
      )}

      <SaveToWorkspaceDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        content={buildReportMarkdown()}
        documentType="datalens"
        agentType="datalens"
        defaultTitle={profile ? `Data Insight: ${profile.fileName.replace(/\.[^.]+$/, "")}` : "Data Insight"}
      />

      <SaveToWorkspaceDialog
        open={dashSaveOpen}
        onClose={() => setDashSaveOpen(false)}
        content={dashContent}
        documentType="datalens"
        agentType="datalens"
        defaultTitle={profile ? `${profile.fileName.replace(/\.[^.]+$/, "")} Dashboard` : "Dashboard"}
      />
    </div>
  );
}
