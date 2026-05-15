"use client";

import { InlineNotification, SkeletonText, Tag } from "@carbon/react";
import { useEffect, useState } from "react";

import { MetricCard } from "@/components/cards/MetricCard";
import { Panel } from "@/components/cards/Panel";
import { BarSeriesChart, Heatmap, HistogramChart, ScatterSeriesChart } from "@/components/charts/ChartComponents";
import { getDatasetSummary, getDefaultModelResults, getEda } from "@/lib/api-client";
import { formatInteger, formatNumber } from "@/lib/formatters";
import type { DatasetSummary, EdaResponse, ModelResults } from "@/lib/types";

export default function OverviewPage() {
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [results, setResults] = useState<ModelResults | null>(null);
  const [eda, setEda] = useState<EdaResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDatasetSummary(), getDefaultModelResults(), getEda()])
      .then(([datasetSummary, modelResults, edaData]) => {
        setSummary(datasetSummary);
        setResults(modelResults);
        setEda(edaData);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const best = results?.metrics[0];

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Electric Vehicle Battery State of Health Prediction</h1>
        <p>
          A production-ready engineering dashboard that keeps dataset processing and machine learning on the server while the browser renders API results as presentation-ready analytics.
        </p>
      </div>

      <InlineNotification
        kind="info"
        lowContrast
        title="Methodology note"
        subtitle="Battery_Status is excluded by default because it may be derived from SoH_Percent and can cause data leakage."
      />

      {error ? <InlineNotification kind="error" lowContrast title="Backend request failed" subtitle={error} /> : null}

      {!summary || !results || !eda ? (
        <Panel title="Loading dashboard" className="span-12">
          <SkeletonText paragraph lineCount={6} />
        </Panel>
      ) : (
        <div className="dashboard-grid">
          <MetricCard label="Dataset" value="EV Battery CSV" meta={summary.datasetName} />
          <MetricCard label="Rows" value={summary.rowCount} meta="Loaded by Python API" digits={0} />
          <MetricCard label="Columns" value={summary.columnCount} meta="Original dataset shape" digits={0} />
          <MetricCard label="Target Variable" value={summary.targetSummary.column} meta="Supervised regression target" />

          <MetricCard label="Best MAE" value={best?.MAE} meta={best?.model} digits={4} />
          <MetricCard label="Best RMSE" value={best?.RMSE} meta={best?.model} digits={4} />
          <MetricCard label="Best R²" value={best?.R2} meta={best?.model} digits={4} />
          <MetricCard label="Duplicate Rows" value={summary.duplicateRowCount} meta="Detected server-side" digits={0} />

          <Panel title="Project Method" description="The default methodology mirrors the final report assumptions." className="span-6">
            <div className="button-row" style={{ marginBottom: "1rem" }}>
              <Tag type="blue">Target: SoH_Percent</Tag>
              <Tag type="purple">Regression</Tag>
              <Tag type="teal">80 / 20 split</Tag>
              <Tag type="gray">random_state 42</Tag>
            </div>
            <p>
              The default backend run trains Random Forest and XGBoost models after excluding <strong>Vehicle_ID</strong> and <strong>Battery_Status</strong>. Numerical and categorical preprocessing happens inside the Python pipeline.
            </p>
          </Panel>

          <Panel title="SoH_Percent" description="State of Health percentage is the model target." className="span-6">
            <p>
              SoH_Percent represents the health condition of an EV battery as a percentage. In this dataset the target ranges from {formatNumber(summary.targetSummary.min, 2)} to {formatNumber(summary.targetSummary.max, 2)}, with an average of {formatNumber(summary.targetSummary.mean, 2)}.
            </p>
            <p style={{ color: "#525252" }}>
              Lower prediction error means the model is estimating battery health more accurately from operational features.
            </p>
          </Panel>

          <Panel title="Models" description="Model cards summarize the estimators available in the backend." className="span-12">
            <div className="dashboard-grid">
              {results.metrics.map((metric) => (
                <section className="panel span-6" key={metric.model}>
                  <div className="panel__body">
                    <h3 style={{ marginTop: 0 }}>{metric.model}</h3>
                    <p style={{ color: "#525252" }}>
                      MAE {formatNumber(metric.MAE, 4)} · RMSE {formatNumber(metric.RMSE, 4)} · R² {formatNumber(metric.R2, 4)}
                    </p>
                    <p>
                      Metrics are returned from `/api/model/default`; no browser-side machine learning or CSV processing is used.
                    </p>
                  </div>
                </section>
              ))}
            </div>
          </Panel>

          <Panel
            title="Exploratory Data Analysis"
            description="All chart data below is aggregated by `/api/eda`; the frontend only renders returned JSON."
            className="span-12"
          >
            <p>
              This section combines the core EDA views with the overview so presentation flow stays on one dashboard page.
            </p>
          </Panel>

          <Panel title="Correlation Heatmap" description="Numeric feature relationships." className="span-12">
            <Heatmap columns={eda.correlationHeatmap.columns} data={eda.correlationHeatmap.data} />
          </Panel>
          <Panel title="SoH_Percent Distribution" className="span-6">
            <HistogramChart data={eda.sohDistribution} />
          </Panel>
          <Panel title="Battery Type Distribution" className="span-6">
            <BarSeriesChart data={eda.distributions.batteryType} />
          </Panel>
          <Panel title="SoH vs Total Charging Cycles" className="span-6">
            <ScatterSeriesChart data={eda.scatter.totalChargingCycles} xLabel="Total_Charging_Cycles" />
          </Panel>
          <Panel title="SoH vs Average Temperature" className="span-6">
            <ScatterSeriesChart data={eda.scatter.avgTemperature} xLabel="Avg_Temperature_C" />
          </Panel>
          <Panel title="SoH vs Internal Resistance" className="span-6">
            <ScatterSeriesChart data={eda.scatter.internalResistance} xLabel="Internal_Resistance_Ohm" />
          </Panel>
          <Panel title="Average SoH by Battery Type" className="span-6">
            <BarSeriesChart data={eda.averages.byBatteryType} color="#198038" />
          </Panel>
          <Panel title="Average SoH by Driving Style" className="span-6">
            <BarSeriesChart data={eda.averages.byDrivingStyle} color="#198038" />
          </Panel>
          <Panel title="Driving Style Distribution" className="span-6">
            <BarSeriesChart data={eda.distributions.drivingStyle} color="#4589ff" />
          </Panel>
        </div>
      )}
    </div>
  );
}
