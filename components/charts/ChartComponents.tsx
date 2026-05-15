"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { formatNumber } from "@/lib/formatters";

export function BarSeriesChart({
  data,
  xKey = "name",
  yKey = "value",
  color = "#0f62fe"
}: {
  data: Array<Record<string, string | number>>;
  xKey?: string;
  yKey?: string;
  color?: string;
}) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 40 }}>
          <CartesianGrid stroke="#e0e0e0" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey={yKey} fill={color} radius={0} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HistogramChart({
  data
}: {
  data: Array<{ label: string; count: number }>;
}) {
  return <BarSeriesChart data={data} xKey="label" yKey="count" color="#4589ff" />;
}

export function ScatterSeriesChart({
  data,
  xLabel,
  yLabel = "SoH_Percent"
}: {
  data: Array<{ x: number; y: number }>;
  xLabel: string;
  yLabel?: string;
}) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 35, left: 10 }}>
          <CartesianGrid stroke="#e0e0e0" />
          <XAxis type="number" dataKey="x" name={xLabel} tick={{ fontSize: 11 }} label={{ value: xLabel, position: "bottom", fontSize: 12 }} />
          <YAxis type="number" dataKey="y" name={yLabel} tick={{ fontSize: 11 }} label={{ value: yLabel, angle: -90, position: "insideLeft", fontSize: 12 }} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(value) => formatNumber(Number(value), 3)} />
          <Scatter data={data} fill="#0f62fe" fillOpacity={0.5} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActualPredictedChart({
  data
}: {
  data: Array<{ actual: number; predicted: number }>;
}) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={340}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 35, left: 10 }}>
          <CartesianGrid stroke="#e0e0e0" />
          <XAxis type="number" dataKey="actual" name="Actual SoH" tick={{ fontSize: 11 }} label={{ value: "Actual SoH_Percent", position: "bottom", fontSize: 12 }} />
          <YAxis type="number" dataKey="predicted" name="Predicted SoH" tick={{ fontSize: 11 }} label={{ value: "Predicted SoH_Percent", angle: -90, position: "insideLeft", fontSize: 12 }} />
          <Tooltip formatter={(value) => formatNumber(Number(value), 3)} />
          <Scatter data={data} fill="#0f62fe" fillOpacity={0.5} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MetricsLineChart({ data }: { data: Array<{ model: string; MAE: number; RMSE: number; R2: number }> }) {
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
          <CartesianGrid stroke="#e0e0e0" vertical={false} />
          <XAxis dataKey="model" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={(value) => formatNumber(Number(value), 4)} />
          <Legend />
          <Line type="monotone" dataKey="MAE" stroke="#0f62fe" strokeWidth={2} />
          <Line type="monotone" dataKey="RMSE" stroke="#4589ff" strokeWidth={2} />
          <Line type="monotone" dataKey="R2" stroke="#198038" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Heatmap({
  columns,
  data
}: {
  columns: string[];
  data: Array<{ x: string; y: string; value: number }>;
}) {
  const byKey = new Map(data.map((item) => [`${item.y}:${item.x}`, item.value]));
  const colorFor = (value: number) => {
    const alpha = Math.min(1, Math.max(0.08, Math.abs(value)));
    return value >= 0 ? `rgba(15, 98, 254, ${alpha})` : `rgba(218, 30, 40, ${alpha})`;
  };

  return (
    <div className="heatmap" role="table" aria-label="Correlation heatmap">
      <div className="heatmap__row" style={{ gridTemplateColumns: `8rem repeat(${columns.length}, minmax(4rem, 1fr))` }}>
        <div className="heatmap__cell" />
        {columns.map((column) => (
          <div key={column} className="heatmap__cell" style={{ fontWeight: 600 }}>
            {column.replaceAll("_", " ")}
          </div>
        ))}
      </div>
      {columns.map((row) => (
        <div key={row} className="heatmap__row" style={{ gridTemplateColumns: `8rem repeat(${columns.length}, minmax(4rem, 1fr))` }}>
          <div className="heatmap__cell" style={{ justifyContent: "start", fontWeight: 600 }}>
            {row.replaceAll("_", " ")}
          </div>
          {columns.map((column) => {
            const value = byKey.get(`${row}:${column}`) ?? 0;
            return (
              <div key={`${row}-${column}`} className="heatmap__cell" style={{ background: colorFor(value), color: Math.abs(value) > 0.55 ? "#ffffff" : "#161616" }}>
                {formatNumber(value, 2)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
