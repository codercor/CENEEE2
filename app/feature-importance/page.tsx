"use client";

import { InlineNotification, Select, SelectItem, SkeletonText } from "@carbon/react";
import { useEffect, useMemo, useState } from "react";

import { Panel } from "@/components/cards/Panel";
import { BarSeriesChart } from "@/components/charts/ChartComponents";
import { getDefaultModelResults } from "@/lib/api-client";
import { loadLatestResults } from "@/lib/model-store";
import type { ModelResults } from "@/lib/types";

export default function FeatureImportancePage() {
  const [results, setResults] = useState<ModelResults | null>(null);
  const [selectedModel, setSelectedModel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = loadLatestResults();
    if (stored) {
      setResults(stored);
      setSelectedModel(Object.keys(stored.featureImportance)[0] ?? "");
      return;
    }
    getDefaultModelResults()
      .then((data) => {
        setResults(data);
        setSelectedModel(Object.keys(data.featureImportance)[0] ?? "");
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const modelNames = Object.keys(results?.featureImportance ?? {});
  const importance = useMemo(
    () => (results?.featureImportance[selectedModel] ?? []).slice(0, 20).map((item) => ({ name: item.feature, value: item.importance })),
    [results, selectedModel]
  );

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Feature Importance</h1>
        <p>Feature importance explains which model inputs contributed most to prediction decisions.</p>
      </div>
      {error ? <InlineNotification kind="error" lowContrast title="Feature importance request failed" subtitle={error} /> : null}
      {!results ? (
        <Panel title="Loading feature importance"><SkeletonText paragraph lineCount={8} /></Panel>
      ) : (
        <div className="dashboard-grid">
          <Panel title="Top Features" description="Values are returned from model estimators that support feature_importances_." className="span-8">
            <Select id="importance-model" labelText="Model" value={selectedModel} onChange={(event) => setSelectedModel(event.target.value)}>
              {modelNames.map((name) => (
                <SelectItem key={name} value={name} text={name} />
              ))}
            </Select>
            <BarSeriesChart data={importance} color="#0f62fe" />
          </Panel>
          <Panel title="How to Explain This" className="span-4">
            <p>
              Feature importance is a model-specific estimate of how much each input variable helped reduce prediction error.
            </p>
            <p>
              In this project, internal resistance and total charging cycles are expected to be important because they are directly related to battery aging.
            </p>
            <p>
              Importance does not prove causation. It is a useful explanation tool for the trained model on this dataset.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}
