import type { DatasetPreview, DatasetSummary, EdaResponse, ModelConfig, ModelResults } from "./types";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error ?? `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return payload as T;
}

export function getDatasetSummary() {
  return requestJson<DatasetSummary>("/api/dataset/summary");
}

export function getDatasetPreview(params: {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}) {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    search: params.search ?? "",
    sortBy: params.sortBy ?? "",
    sortDirection: params.sortDirection ?? "asc"
  });
  return requestJson<DatasetPreview>(`/api/dataset/preview?${searchParams.toString()}`);
}

export function getEda() {
  return requestJson<EdaResponse>("/api/eda");
}

export function getDefaultModelResults() {
  return requestJson<ModelResults>("/api/model/default");
}

export function trainModel(config: ModelConfig) {
  return requestJson<ModelResults>("/api/model/train", {
    method: "POST",
    body: JSON.stringify(config)
  });
}
