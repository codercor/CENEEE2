from __future__ import annotations

from typing import Any

import pandas as pd

from .data_loader import TARGET_COLUMN, load_dataset


def summarize_dataset() -> dict[str, Any]:
    df = load_dataset()
    numeric_df = df.select_dtypes(include=["number"])
    categorical_df = df.select_dtypes(exclude=["number"])

    numerical_summary = {
        column: {
            key: float(value) if pd.notna(value) else None
            for key, value in stats.items()
        }
        for column, stats in numeric_df.describe().T.to_dict("index").items()
    }

    categorical_distributions = {
        column: [
            {"value": str(value), "count": int(count)}
            for value, count in df[column].value_counts(dropna=False).head(12).items()
        ]
        for column in categorical_df.columns
    }

    target = df[TARGET_COLUMN]
    return {
        "datasetName": "ev_battery_degradation_v1.csv",
        "rowCount": int(df.shape[0]),
        "columnCount": int(df.shape[1]),
        "columns": list(df.columns),
        "dataTypes": {column: str(dtype) for column, dtype in df.dtypes.items()},
        "missingValues": {column: int(value) for column, value in df.isna().sum().items()},
        "duplicateRowCount": int(df.duplicated().sum()),
        "numericalSummary": numerical_summary,
        "categoricalDistributions": categorical_distributions,
        "targetSummary": {
            "column": TARGET_COLUMN,
            "min": float(target.min()),
            "max": float(target.max()),
            "mean": float(target.mean()),
            "median": float(target.median()),
            "std": float(target.std()),
        },
    }


def preview_dataset(
    page: int = 1,
    page_size: int = 25,
    search: str = "",
    sort_by: str = "",
    sort_direction: str = "asc",
) -> dict[str, Any]:
    df = load_dataset()
    filtered = df

    if search:
        needle = search.lower()
        mask = pd.Series(False, index=df.index)
        for column in df.columns:
            mask = mask | df[column].astype(str).str.lower().str.contains(needle, na=False)
        filtered = df[mask]

    if sort_by in filtered.columns:
        filtered = filtered.sort_values(
            by=sort_by,
            ascending=sort_direction.lower() != "desc",
            kind="mergesort",
        )

    page = max(1, int(page or 1))
    page_size = min(100, max(5, int(page_size or 25)))
    start = (page - 1) * page_size
    end = start + page_size
    rows = filtered.iloc[start:end].to_dict("records")

    return {
        "page": page,
        "pageSize": page_size,
        "totalRows": int(len(filtered)),
        "totalPages": int((len(filtered) + page_size - 1) // page_size),
        "columns": list(df.columns),
        "rows": rows,
    }
