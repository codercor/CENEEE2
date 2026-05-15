import type { MetricRow, ModelResults } from "./types";

export function formatNumber(value: number | null | undefined, digits = 3): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

export function formatInteger(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
  return new Intl.NumberFormat("en-US").format(value);
}

export function metricLabel(key: keyof MetricRow): string {
  if (key === "MAE") return "MAE";
  if (key === "RMSE") return "RMSE";
  if (key === "R2") return "R²";
  return key;
}

export function resultsToCsv(results: ModelResults): string {
  const header = "model,MAE,RMSE,R2";
  const rows = results.metrics.map((row) => `${row.model},${row.MAE},${row.RMSE},${row.R2}`);
  return [header, ...rows].join("\n");
}

export function downloadText(filename: string, text: string, type = "text/plain") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
