"use client";

import { Button, Checkbox, InlineLoading, InlineNotification, NumberInput, Select, SelectItem, Toggle } from "@carbon/react";
import { useState } from "react";

import { Panel } from "@/components/cards/Panel";
import { ResultsView } from "@/components/model/ResultsView";
import { saveLatestResults } from "@/lib/model-store";
import { trainModel } from "@/lib/api-client";
import type { ModelConfig, ModelResults } from "@/lib/types";

const allColumns = [
  "Vehicle_ID",
  "Car_Model",
  "Battery_Type",
  "Battery_Capacity_kWh",
  "Vehicle_Age_Months",
  "Total_Charging_Cycles",
  "Avg_Temperature_C",
  "Fast_Charge_Ratio",
  "Avg_Discharge_Rate_C",
  "Driving_Style",
  "Internal_Resistance_Ohm",
  "Battery_Status"
];

const defaultConfig: ModelConfig = {
  targetColumn: "SoH_Percent",
  excludedColumns: ["Vehicle_ID", "Battery_Status"],
  testSize: 0.2,
  randomState: 42,
  models: ["Random Forest", "XGBoost"],
  randomForest: {
    n_estimators: 50,
    max_depth: null,
    min_samples_split: 2,
    min_samples_leaf: 2
  },
  xgboost: {
    n_estimators: 80,
    max_depth: 4,
    learning_rate: 0.05,
    subsample: 0.9,
    colsample_bytree: 0.9
  },
  includeCategoricalFeatures: true,
  includeBatteryStatus: false
};

export default function ModelLabPage() {
  const [config, setConfig] = useState<ModelConfig>(defaultConfig);
  const [results, setResults] = useState<ModelResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function setModelSelection(selection: string) {
    const models = selection === "Both" ? ["Random Forest", "XGBoost"] : [selection];
    setConfig((current) => ({ ...current, models }));
  }

  function toggleExcluded(column: string, checked: boolean) {
    setConfig((current) => ({
      ...current,
      excludedColumns: checked
        ? Array.from(new Set([...current.excludedColumns, column]))
        : current.excludedColumns.filter((item) => item !== column),
      includeBatteryStatus: column === "Battery_Status" && !checked ? true : current.includeBatteryStatus
    }));
  }

  function setBatteryStatus(enabled: boolean) {
    setConfig((current) => ({
      ...current,
      includeBatteryStatus: enabled,
      excludedColumns: enabled
        ? current.excludedColumns.filter((column) => column !== "Battery_Status")
        : Array.from(new Set([...current.excludedColumns, "Battery_Status"]))
    }));
  }

  async function runTraining() {
    setLoading(true);
    setError("");
    try {
      const response = await trainModel(config);
      setResults(response);
      saveLatestResults(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Training failed.");
    } finally {
      setLoading(false);
    }
  }

  const selectedLabel = config.models.length > 1 ? "Both" : config.models[0];

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Model Lab</h1>
        <p>Configure and run server-side model training. The browser sends configuration only; Python returns metrics and chart-ready results.</p>
      </div>

      <InlineNotification
        kind="info"
        lowContrast
        title="XGBoost runs server-side only"
        subtitle="Browser-side XGBoost is intentionally disabled because it would move machine learning and dataset processing into the client. The Vercel backend attempts CPU-only XGBoost and falls back to Random Forest with a structured warning if the package is unavailable."
      />

      {config.includeBatteryStatus ? (
        <InlineNotification
          kind="error"
          lowContrast
          title="Data leakage risk"
          subtitle="Including Battery_Status may cause data leakage and produce unrealistic model performance."
        />
      ) : null}
      {error ? <InlineNotification kind="error" lowContrast title="Training failed" subtitle={error} /> : null}

      <div className="dashboard-grid">
        <Panel title="Training Configuration" description="Defaults match the final report methodology." className="span-6">
          <div className="form-grid">
            <NumberInput id="test-size" label="Test size" min={0.1} max={0.4} step={0.05} value={config.testSize} onChange={(_, state) => setConfig((current) => ({ ...current, testSize: Number(state.value) }))} />
            <NumberInput id="random-state" label="Random state" min={0} max={999999} step={1} value={config.randomState} onChange={(_, state) => setConfig((current) => ({ ...current, randomState: Number(state.value) }))} />
            <Select id="model-select" labelText="Selected model" value={selectedLabel} onChange={(event) => setModelSelection(event.target.value)}>
              <SelectItem value="Both" text="Both" />
              <SelectItem value="Random Forest" text="Random Forest" />
              <SelectItem value="XGBoost" text="XGBoost" />
            </Select>
            <Toggle id="categorical-toggle" labelText="Include categorical features" toggled={config.includeCategoricalFeatures} onToggle={(checked) => setConfig((current) => ({ ...current, includeCategoricalFeatures: checked }))} />
            <Toggle id="battery-status-toggle" labelText="Include Battery_Status" toggled={config.includeBatteryStatus} onToggle={setBatteryStatus} />
          </div>
          <h3>Excluded Columns</h3>
          <div className="form-grid">
            {allColumns.map((column) => (
              <Checkbox
                key={column}
                id={`exclude-${column}`}
                labelText={column}
                checked={config.excludedColumns.includes(column)}
                onChange={(_, state) => toggleExcluded(column, Boolean(state.checked))}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Hyperparameters" className="span-6">
          <h3>Random Forest</h3>
          <div className="form-grid">
            <NumberInput id="rf-n" label="n_estimators" min={10} max={200} value={config.randomForest.n_estimators} onChange={(_, state) => setConfig((current) => ({ ...current, randomForest: { ...current.randomForest, n_estimators: Number(state.value) } }))} />
            <NumberInput id="rf-depth" label="max_depth (0 means None)" min={0} max={30} value={config.randomForest.max_depth ?? 0} onChange={(_, state) => setConfig((current) => ({ ...current, randomForest: { ...current.randomForest, max_depth: Number(state.value) === 0 ? null : Number(state.value) } }))} />
            <NumberInput id="rf-split" label="min_samples_split" min={2} max={20} value={config.randomForest.min_samples_split} onChange={(_, state) => setConfig((current) => ({ ...current, randomForest: { ...current.randomForest, min_samples_split: Number(state.value) } }))} />
            <NumberInput id="rf-leaf" label="min_samples_leaf" min={1} max={20} value={config.randomForest.min_samples_leaf} onChange={(_, state) => setConfig((current) => ({ ...current, randomForest: { ...current.randomForest, min_samples_leaf: Number(state.value) } }))} />
          </div>
          <h3>XGBoost</h3>
          <div className="form-grid">
            <NumberInput id="xgb-n" label="n_estimators" min={10} max={200} value={config.xgboost.n_estimators} onChange={(_, state) => setConfig((current) => ({ ...current, xgboost: { ...current.xgboost, n_estimators: Number(state.value) } }))} />
            <NumberInput id="xgb-depth" label="max_depth" min={1} max={10} value={config.xgboost.max_depth} onChange={(_, state) => setConfig((current) => ({ ...current, xgboost: { ...current.xgboost, max_depth: Number(state.value) } }))} />
            <NumberInput id="xgb-lr" label="learning_rate" min={0.001} max={0.5} step={0.01} value={config.xgboost.learning_rate} onChange={(_, state) => setConfig((current) => ({ ...current, xgboost: { ...current.xgboost, learning_rate: Number(state.value) } }))} />
            <NumberInput id="xgb-subsample" label="subsample" min={0.5} max={1} step={0.05} value={config.xgboost.subsample} onChange={(_, state) => setConfig((current) => ({ ...current, xgboost: { ...current.xgboost, subsample: Number(state.value) } }))} />
          </div>
          <div className="button-row" style={{ marginTop: "1rem" }}>
            <Button onClick={runTraining} disabled={loading}>{loading ? "Running server-side training..." : "Run Training"}</Button>
            {loading ? <InlineLoading description="Python backend is training models" /> : null}
          </div>
        </Panel>
      </div>

      {results ? <ResultsView results={results} /> : null}
    </div>
  );
}
