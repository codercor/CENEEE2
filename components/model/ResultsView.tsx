"use client";

import { InlineNotification, Select, SelectItem } from "@carbon/react";
import { useMemo, useState } from "react";

import { Panel } from "@/components/cards/Panel";
import { ActualPredictedChart, BarSeriesChart, MetricsLineChart } from "@/components/charts/ChartComponents";
import { formatNumber } from "@/lib/formatters";
import type { ModelResults } from "@/lib/types";

export function ResultsView({ results }: { results: ModelResults }) {
  const modelNames = results.metrics.map((metric) => metric.model);
  const [selectedModel, setSelectedModel] = useState(modelNames[0] ?? "");
  const selectedPredictionData = results.actualVsPredicted[selectedModel] ?? [];
  const selectedImportance = useMemo(
    () => (results.featureImportance[selectedModel] ?? []).slice(0, 12).map((item) => ({ name: item.feature, value: item.importance })),
    [results.featureImportance, selectedModel]
  );

  return (
    <div className="page-stack">
      {results.warnings.map((warning) => (
        <InlineNotification
          key={`${warning.code}-${warning.message}`}
          kind={warning.code === "DATA_LEAKAGE_RISK" ? "error" : "warning"}
          lowContrast
          title={warning.code}
          subtitle={warning.message}
        />
      ))}

      <div className="dashboard-grid">
        <Panel title="Model Comparison" description="Metrics are calculated by the Python backend after training." className="span-6">
          <div style={{ overflowX: "auto" }}>
            <table className="cds--data-table cds--data-table--lg">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>R²</th>
                </tr>
              </thead>
              <tbody>
                {results.metrics.map((row) => (
                  <tr key={row.model}>
                    <td>{row.model}</td>
                    <td>{formatNumber(row.MAE, 4)}</td>
                    <td>{formatNumber(row.RMSE, 4)}</td>
                    <td>{formatNumber(row.R2, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Metric Shape" description="A compact comparison of the returned model metrics." className="span-6">
          <MetricsLineChart data={results.metrics} />
        </Panel>

        <Panel title="Actual vs Predicted" description="Sampled test-set predictions returned by the backend." className="span-6">
          <Select id="prediction-model" labelText="Model" value={selectedModel} onChange={(event) => setSelectedModel(event.target.value)}>
            {modelNames.map((name) => (
              <SelectItem key={name} value={name} text={name} />
            ))}
          </Select>
          <ActualPredictedChart data={selectedPredictionData} />
        </Panel>

        <Panel title="Top Feature Importance" description="Top features from the selected model, when the estimator supports importance scores." className="span-6">
          <BarSeriesChart data={selectedImportance} xKey="name" yKey="value" color="#0f62fe" />
        </Panel>

        <Panel title="Run Configuration" description="The exact configuration returned by the server for this run." className="span-12">
          <pre className="code-block">{JSON.stringify(results.config, null, 2)}</pre>
        </Panel>
      </div>
    </div>
  );
}
