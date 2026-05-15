"use client";

import { InlineNotification, SkeletonText } from "@carbon/react";
import { useEffect, useState } from "react";

import { Panel } from "@/components/cards/Panel";
import { DatasetTable } from "@/components/dataset/DatasetTable";
import { getDatasetSummary } from "@/lib/api-client";
import { formatInteger, formatNumber } from "@/lib/formatters";
import type { DatasetSummary } from "@/lib/types";

export default function DatasetPage() {
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDatasetSummary().then(setSummary).catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Dataset Explorer</h1>
        <p>Browse paginated dataset rows from the server. The browser never loads the full CSV file.</p>
      </div>

      <InlineNotification kind="info" lowContrast title="Server-side preview" subtitle="Search, sorting, and pagination are applied through /api/dataset/preview." />
      {error ? <InlineNotification kind="error" lowContrast title="Dataset summary failed" subtitle={error} /> : null}

      <div className="dashboard-grid">
        <Panel title="Dataset Rows" description="Paginated API-backed table." className="span-12">
          <DatasetTable />
        </Panel>

        <Panel title="Column List and Data Types" className="span-6">
          {!summary ? <SkeletonText paragraph lineCount={8} /> : (
            <table className="cds--data-table">
              <thead><tr><th>Column</th><th>Type</th><th>Missing</th></tr></thead>
              <tbody>
                {summary.columns.map((column) => (
                  <tr key={column}>
                    <td>{column}</td>
                    <td>{summary.dataTypes[column]}</td>
                    <td>{formatInteger(summary.missingValues[column])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Numerical Summary" description="Server-computed descriptive statistics." className="span-6">
          {!summary ? <SkeletonText paragraph lineCount={8} /> : (
            <table className="cds--data-table">
              <thead><tr><th>Column</th><th>Mean</th><th>Std</th><th>Min</th><th>Max</th></tr></thead>
              <tbody>
                {Object.entries(summary.numericalSummary).map(([column, stats]) => (
                  <tr key={column}>
                    <td>{column}</td>
                    <td>{formatNumber(stats.mean, 2)}</td>
                    <td>{formatNumber(stats.std, 2)}</td>
                    <td>{formatNumber(stats.min, 2)}</td>
                    <td>{formatNumber(stats.max, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Categorical Summaries" description="Top values for categorical fields." className="span-12">
          {!summary ? <SkeletonText paragraph lineCount={4} /> : (
            <div className="dashboard-grid">
              {Object.entries(summary.categoricalDistributions).map(([column, rows]) => (
                <section className="panel span-4" key={column}>
                  <div className="panel__body">
                    <h3 style={{ marginTop: 0 }}>{column}</h3>
                    {rows.map((row) => (
                      <p key={`${column}-${row.value}`} style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>{row.value}</span>
                        <strong>{formatInteger(row.count)}</strong>
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
