"use client";

import { Button, Select, SelectItem, TextInput } from "@carbon/react";
import { ChevronDown, ChevronUp } from "@carbon/icons-react";
import { useEffect, useMemo, useState } from "react";

import { getDatasetPreview } from "@/lib/api-client";
import { formatInteger } from "@/lib/formatters";
import type { DatasetPreview } from "@/lib/types";

export function DatasetTable() {
  const [preview, setPreview] = useState<DatasetPreview | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getDatasetPreview({ page, pageSize, search, sortBy, sortDirection })
      .then((data) => {
        if (active) {
          setPreview(data);
          setError("");
        }
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, pageSize, search, sortBy, sortDirection]);

  const columns = useMemo(() => preview?.columns ?? [], [preview]);

  function toggleSort(column: string) {
    if (sortBy === column) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
  }

  return (
    <div className="page-stack">
      <div className="form-grid">
        <TextInput
          id="dataset-search"
          labelText="Search"
          placeholder="Search any displayed field"
          value={search}
          onChange={(event) => {
            setPage(1);
            setSearch(event.target.value);
          }}
        />
        <Select id="page-size" labelText="Rows per page" value={String(pageSize)} onChange={(event) => {
          setPage(1);
          setPageSize(Number(event.target.value));
        }}>
          {[10, 25, 50, 100].map((size) => (
            <SelectItem key={size} value={String(size)} text={String(size)} />
          ))}
        </Select>
      </div>

      {error ? <div className="cds--inline-notification cds--inline-notification--error"><div className="cds--inline-notification__details">{error}</div></div> : null}
      {loading ? <div className="panel__body">Loading paginated rows from the backend...</div> : null}

      <div style={{ overflowX: "auto" }}>
        <table className="cds--data-table cds--data-table--lg">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>
                  <button type="button" className="cds--btn cds--btn--ghost cds--btn--sm" onClick={() => toggleSort(column)}>
                    {column}
                    {sortBy === column ? sortDirection === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} /> : null}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(preview?.rows ?? []).map((row, index) => (
              <tr key={`${page}-${index}`}>
                {columns.map((column) => (
                  <td key={column}>{String(row[column] ?? "")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="button-row">
        <Button kind="secondary" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Previous</Button>
        <span>
          Page {preview?.page ?? page} of {preview?.totalPages ?? 1} · {formatInteger(preview?.totalRows ?? 0)} filtered rows
        </span>
        <Button kind="secondary" size="sm" disabled={!preview || page >= preview.totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</Button>
      </div>
    </div>
  );
}
