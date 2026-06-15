"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartSpec } from "@/lib/types";
import type { ChartPoint } from "@/lib/datalens/aggregate";

const PALETTE = ["#6D28D9", "#7C3AED", "#A78BFA", "#C4B5FD", "#4C1D95", "#8B5CF6", "#DDD6FE", "#5B21B6"];

interface ChartRendererProps {
  spec: ChartSpec;
  data: ChartPoint[];
}

// Renders the DataLens chart specification with Recharts.
export default function ChartRenderer({ spec, data }: ChartRendererProps) {
  if (data.length === 0) {
    return (
      <p className="rounded-card border border-line bg-softer px-4 py-6 text-center text-xs text-muted">
        The chart specification produced no data points. Try a different question.
      </p>
    );
  }

  const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid #E5E7EB",
    boxShadow: "0 4px 16px rgba(124,58,237,0.14)",
    fontSize: 12,
    fontFamily: "inherit",
  };

  const axisProps = {
    tick: { fontSize: 11, fill: "#6B7280" },
    axisLine: { stroke: "#E5E7EB" },
    tickLine: false as const,
  };

  return (
    <div className="rounded-card-lg border border-line bg-surface p-4 shadow-purple-sm">
      {spec.title ? <h3 className="mb-3 text-xs font-bold text-ink">{spec.title}</h3> : null}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {spec.type === "bar" ? (
            <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
              <XAxis dataKey="name" {...axisProps} interval={0} angle={data.length > 6 ? -28 : 0} height={data.length > 6 ? 70 : 30} textAnchor={data.length > 6 ? "end" : "middle"} />
              <YAxis {...axisProps} width={52} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F5F3FF" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {data.map((_, index) => (
                  <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          ) : spec.type === "line" ? (
            <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
              <XAxis dataKey="name" {...axisProps} />
              <YAxis {...axisProps} width={52} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6D28D9"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#7C3AED" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          ) : spec.type === "area" ? (
            <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
              <XAxis dataKey="name" {...axisProps} />
              <YAxis {...axisProps} width={52} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="value" stroke="#6D28D9" strokeWidth={2.5} fill="url(#areaFill)" />
            </AreaChart>
          ) : (
            <PieChart>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={88}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-[10.5px] text-muted">
        {spec.aggregate === "count" ? "Count of rows" : `${spec.aggregate} of ${spec.yKey}`} grouped by {spec.xKey},
        computed over the full dataset in your browser.
      </p>
    </div>
  );
}
