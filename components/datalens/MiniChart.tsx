"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

const PALETTE = ["#6D28D9", "#7C3AED", "#A78BFA", "#C4B5FD", "#4C1D95", "#8B5CF6", "#DDD6FE", "#5B21B6"];

export interface MiniChartPoint {
  name: string;
  value: number;
}

interface MiniChartProps {
  spec: ChartSpec;
  data: MiniChartPoint[];
}

// A chart that fills the full height of its container, for dashboard grid cells.
export default function MiniChart({ spec, data }: MiniChartProps) {
  if (data.length === 0) {
    return <p className="flex h-full items-center justify-center text-[11px] text-muted">No data</p>;
  }

  const axisProps = {
    tick: { fontSize: 10, fill: "#6B7280" },
    axisLine: { stroke: "#E5E7EB" },
    tickLine: false as const,
  };
  const tooltipStyle = {
    borderRadius: 8,
    border: "1px solid #E5E7EB",
    fontSize: 11,
    fontFamily: "inherit",
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      {spec.type === "bar" ? (
        <BarChart data={data} margin={{ top: 4, right: 6, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
          <XAxis dataKey="name" {...axisProps} interval={0} angle={data.length > 6 ? -25 : 0} height={data.length > 6 ? 48 : 22} textAnchor={data.length > 6 ? "end" : "middle"} />
          <YAxis {...axisProps} width={42} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F5F3FF" }} />
          <Bar dataKey="value" radius={[5, 5, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
            ))}
          </Bar>
        </BarChart>
      ) : spec.type === "line" ? (
        <LineChart data={data} margin={{ top: 4, right: 6, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
          <XAxis dataKey="name" {...axisProps} />
          <YAxis {...axisProps} width={42} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="value" stroke="#6D28D9" strokeWidth={2.2} dot={{ r: 2.5, fill: "#7C3AED" }} activeDot={{ r: 4 }} />
        </LineChart>
      ) : spec.type === "area" ? (
        <AreaChart data={data} margin={{ top: 4, right: 6, bottom: 4, left: 0 }}>
          <defs>
            <linearGradient id="miniAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" vertical={false} />
          <XAxis dataKey="name" {...axisProps} />
          <YAxis {...axisProps} width={42} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area type="monotone" dataKey="value" stroke="#6D28D9" strokeWidth={2.2} fill="url(#miniAreaFill)" />
        </AreaChart>
      ) : (
        <PieChart>
          <Tooltip contentStyle={tooltipStyle} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="45%" outerRadius="78%" paddingAngle={2} strokeWidth={0}>
            {data.map((_, index) => (
              <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
            ))}
          </Pie>
        </PieChart>
      )}
    </ResponsiveContainer>
  );
}
