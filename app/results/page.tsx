"use client";

import { InlineNotification, SkeletonText } from "@carbon/react";
import { useEffect, useState } from "react";

import { Panel } from "@/components/cards/Panel";
import { ResultsView } from "@/components/model/ResultsView";
import { getDefaultModelResults } from "@/lib/api-client";
import { loadLatestResults } from "@/lib/model-store";
import type { ModelResults } from "@/lib/types";

export default function ResultsPage() {
  const [results, setResults] = useState<ModelResults | null>(null);
  const [source, setSource] = useState("default methodology");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = loadLatestResults();
    if (stored) {
      setResults(stored);
      setSource("latest Model Lab run");
      return;
    }
    getDefaultModelResults().then(setResults).catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Model Results</h1>
        <p>Comparison of server-calculated metrics, actual vs predicted samples, feature importance, and run configuration.</p>
      </div>
      <InlineNotification kind="info" lowContrast title="Result source" subtitle={`Showing ${source}.`} />
      {error ? <InlineNotification kind="error" lowContrast title="Results request failed" subtitle={error} /> : null}
      {!results ? (
        <Panel title="Loading model results"><SkeletonText paragraph lineCount={8} /></Panel>
      ) : (
        <ResultsView results={results} />
      )}
    </div>
  );
}
