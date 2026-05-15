import type { ModelResults } from "./types";

const KEY = "ev-battery-latest-model-results";

export function saveLatestResults(results: ModelResults) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(KEY, JSON.stringify(results));
  window.dispatchEvent(new CustomEvent("model-results-updated"));
}

export function loadLatestResults(): ModelResults | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ModelResults;
  } catch {
    return null;
  }
}
