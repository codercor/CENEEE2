import { formatNumber } from "@/lib/formatters";

export function MetricCard({
  label,
  value,
  meta,
  digits = 3
}: {
  label: string;
  value: number | string | null | undefined;
  meta?: string;
  digits?: number;
}) {
  const rendered = typeof value === "number" ? formatNumber(value, digits) : value ?? "n/a";

  return (
    <section className="panel metric-card">
      <div className="metric-card__label">{label}</div>
      <div>
        <div className="metric-card__value">{rendered}</div>
        {meta ? <div className="metric-card__meta">{meta}</div> : null}
      </div>
    </section>
  );
}
