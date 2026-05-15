from __future__ import annotations

from typing import Any

import numpy as np

from .data_loader import TARGET_COLUMN, load_dataset


def _sample_scatter(df, x_column: str, max_points: int = 650) -> list[dict[str, float]]:
    sample = df[[x_column, TARGET_COLUMN]].dropna()
    if len(sample) > max_points:
        sample = sample.sample(n=max_points, random_state=42)
    return [
        {"x": float(row[x_column]), "y": float(row[TARGET_COLUMN])}
        for _, row in sample.iterrows()
    ]


def _histogram(values, bins: int = 24) -> list[dict[str, float]]:
    counts, edges = np.histogram(values.dropna(), bins=bins)
    return [
        {
            "binStart": float(edges[i]),
            "binEnd": float(edges[i + 1]),
            "label": f"{edges[i]:.1f}-{edges[i + 1]:.1f}",
            "count": int(counts[i]),
        }
        for i in range(len(counts))
    ]


def generate_eda() -> dict[str, Any]:
    df = load_dataset()
    numeric = df.select_dtypes(include=["number"])
    corr = numeric.corr(numeric_only=True).round(4)
    heatmap = [
        {"x": x, "y": y, "value": float(corr.loc[y, x])}
        for y in corr.index
        for x in corr.columns
    ]

    def grouped_average(column: str) -> list[dict[str, Any]]:
        grouped = df.groupby(column)[TARGET_COLUMN].mean().sort_values(ascending=False)
        return [{"name": str(name), "value": float(value)} for name, value in grouped.items()]

    def distribution(column: str) -> list[dict[str, Any]]:
        return [
            {"name": str(name), "value": int(value)}
            for name, value in df[column].value_counts().items()
        ]

    return {
        "correlationHeatmap": {
            "columns": list(corr.columns),
            "data": heatmap,
        },
        "sohDistribution": _histogram(df[TARGET_COLUMN]),
        "scatter": {
            "totalChargingCycles": _sample_scatter(df, "Total_Charging_Cycles"),
            "avgTemperature": _sample_scatter(df, "Avg_Temperature_C"),
            "internalResistance": _sample_scatter(df, "Internal_Resistance_Ohm"),
        },
        "averages": {
            "byBatteryType": grouped_average("Battery_Type"),
            "byDrivingStyle": grouped_average("Driving_Style"),
        },
        "distributions": {
            "batteryType": distribution("Battery_Type"),
            "drivingStyle": distribution("Driving_Style"),
        },
    }
