from __future__ import annotations

from functools import lru_cache
from typing import Any

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

from .data_loader import (
    DEFAULT_EXCLUDED_COLUMNS,
    DEFAULT_RANDOM_STATE,
    DEFAULT_TEST_SIZE,
    TARGET_COLUMN,
    load_dataset,
)


DEFAULT_CONFIG: dict[str, Any] = {
    "targetColumn": TARGET_COLUMN,
    "excludedColumns": DEFAULT_EXCLUDED_COLUMNS,
    "testSize": DEFAULT_TEST_SIZE,
    "randomState": DEFAULT_RANDOM_STATE,
    "models": ["Random Forest", "XGBoost"],
    "randomForest": {
        "n_estimators": 50,
        "max_depth": None,
        "min_samples_split": 2,
        "min_samples_leaf": 2,
    },
    "xgboost": {
        "n_estimators": 80,
        "max_depth": 4,
        "learning_rate": 0.05,
        "subsample": 0.9,
        "colsample_bytree": 0.9,
    },
    "includeCategoricalFeatures": True,
    "includeBatteryStatus": False,
}


def _clamp_int(value: Any, default: int, minimum: int, maximum: int) -> int:
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        return default
    return max(minimum, min(maximum, parsed))


def _clamp_float(value: Any, default: float, minimum: float, maximum: float) -> float:
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        return default
    return max(minimum, min(maximum, parsed))


def validate_config(config: dict[str, Any] | None) -> tuple[dict[str, Any], list[dict[str, str]]]:
    incoming = config or {}
    warnings: list[dict[str, str]] = []
    df = load_dataset()
    columns = set(df.columns)

    target_column = str(incoming.get("targetColumn") or DEFAULT_CONFIG["targetColumn"])
    if target_column not in columns:
        raise ValueError(f"Unknown targetColumn: {target_column}")

    excluded = incoming.get("excludedColumns", DEFAULT_CONFIG["excludedColumns"])
    if not isinstance(excluded, list):
        excluded = DEFAULT_CONFIG["excludedColumns"]
    excluded_columns = [str(column) for column in excluded if str(column) in columns and str(column) != target_column]

    include_battery_status = bool(incoming.get("includeBatteryStatus", False))
    if include_battery_status:
        excluded_columns = [column for column in excluded_columns if column != "Battery_Status"]
        warnings.append({
            "code": "DATA_LEAKAGE_RISK",
            "message": "Including Battery_Status may cause data leakage and produce unrealistic model performance.",
        })
    elif "Battery_Status" in columns and "Battery_Status" not in excluded_columns:
        excluded_columns.append("Battery_Status")

    if "Vehicle_ID" in columns and "Vehicle_ID" not in excluded_columns:
        excluded_columns.append("Vehicle_ID")

    selected = incoming.get("models") or incoming.get("selectedModel") or DEFAULT_CONFIG["models"]
    if isinstance(selected, str):
        if selected.lower() == "both":
            models = ["Random Forest", "XGBoost"]
        else:
            models = [selected]
    elif isinstance(selected, list):
        models = [str(model) for model in selected]
    else:
        models = list(DEFAULT_CONFIG["models"])

    normalized_models = []
    for model in models:
        lowered = model.lower()
        if "forest" in lowered:
            normalized_models.append("Random Forest")
        elif "xg" in lowered:
            normalized_models.append("XGBoost")
    if not normalized_models:
        normalized_models = ["Random Forest"]

    rf_in = incoming.get("randomForest") or {}
    xgb_in = incoming.get("xgboost") or {}

    validated = {
        "targetColumn": target_column,
        "excludedColumns": excluded_columns,
        "testSize": _clamp_float(incoming.get("testSize"), DEFAULT_TEST_SIZE, 0.1, 0.4),
        "randomState": _clamp_int(incoming.get("randomState"), DEFAULT_RANDOM_STATE, 0, 999999),
        "models": list(dict.fromkeys(normalized_models)),
        "randomForest": {
            "n_estimators": _clamp_int(rf_in.get("n_estimators"), 50, 10, 200),
            "max_depth": None if rf_in.get("max_depth") in (None, "", 0, "0") else _clamp_int(rf_in.get("max_depth"), 8, 1, 30),
            "min_samples_split": _clamp_int(rf_in.get("min_samples_split"), 2, 2, 20),
            "min_samples_leaf": _clamp_int(rf_in.get("min_samples_leaf"), 2, 1, 20),
        },
        "xgboost": {
            "n_estimators": _clamp_int(xgb_in.get("n_estimators"), 80, 10, 200),
            "max_depth": _clamp_int(xgb_in.get("max_depth"), 4, 1, 10),
            "learning_rate": _clamp_float(xgb_in.get("learning_rate"), 0.05, 0.001, 0.5),
            "subsample": _clamp_float(xgb_in.get("subsample"), 0.9, 0.5, 1.0),
            "colsample_bytree": _clamp_float(xgb_in.get("colsample_bytree"), 0.9, 0.5, 1.0),
        },
        "includeCategoricalFeatures": bool(incoming.get("includeCategoricalFeatures", True)),
        "includeBatteryStatus": include_battery_status,
    }
    return validated, warnings


def _build_preprocessor(numeric_features: list[str], categorical_features: list[str]) -> ColumnTransformer:
    transformers: list[tuple[str, Pipeline, list[str]]] = [
        ("num", Pipeline(steps=[("imputer", SimpleImputer(strategy="median"))]), numeric_features)
    ]
    if categorical_features:
        transformers.append(
            (
                "cat",
                Pipeline(steps=[
                    ("imputer", SimpleImputer(strategy="most_frequent")),
                    ("onehot", OneHotEncoder(handle_unknown="ignore")),
                ]),
                categorical_features,
            )
        )
    return ColumnTransformer(transformers=transformers)


def _feature_names(preprocessor: ColumnTransformer, numeric_features: list[str], categorical_features: list[str]) -> list[str]:
    names = list(numeric_features)
    if categorical_features:
        encoder = preprocessor.named_transformers_["cat"].named_steps["onehot"]
        names.extend(list(encoder.get_feature_names_out(categorical_features)))
    return names


def _metrics(y_true, preds) -> dict[str, float]:
    return {
        "MAE": float(mean_absolute_error(y_true, preds)),
        "RMSE": float(np.sqrt(mean_squared_error(y_true, preds))),
        "R2": float(r2_score(y_true, preds)),
    }


def train_models(config: dict[str, Any] | None = None) -> dict[str, Any]:
    validated, warnings = validate_config(config)
    df = load_dataset()

    target_column = validated["targetColumn"]
    feature_columns = [
        column for column in df.columns
        if column != target_column and column not in validated["excludedColumns"]
    ]
    X = df[feature_columns].copy()
    y = df[target_column].copy()

    if not validated["includeCategoricalFeatures"]:
        X = X.select_dtypes(include=["number"]).copy()
        feature_columns = list(X.columns)

    if not feature_columns:
        raise ValueError("No feature columns remain after applying the configuration.")

    numeric_features = X.select_dtypes(include=["number"]).columns.tolist()
    categorical_features = X.select_dtypes(exclude=["number"]).columns.tolist()

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=validated["testSize"],
        random_state=validated["randomState"],
    )

    model_specs: dict[str, Any] = {}
    if "Random Forest" in validated["models"]:
        rf = validated["randomForest"]
        model_specs["Random Forest"] = RandomForestRegressor(
            n_estimators=rf["n_estimators"],
            max_depth=rf["max_depth"],
            min_samples_split=rf["min_samples_split"],
            min_samples_leaf=rf["min_samples_leaf"],
            random_state=validated["randomState"],
            n_jobs=1,
        )

    if "XGBoost" in validated["models"]:
        try:
            from xgboost import XGBRegressor
            xgb = validated["xgboost"]
            model_specs["XGBoost"] = XGBRegressor(
                n_estimators=xgb["n_estimators"],
                max_depth=xgb["max_depth"],
                learning_rate=xgb["learning_rate"],
                subsample=xgb["subsample"],
                colsample_bytree=xgb["colsample_bytree"],
                objective="reg:squarederror",
                random_state=validated["randomState"],
                n_jobs=1,
                tree_method="hist",
            )
        except Exception as exc:
            warnings.append({"code": "XGBOOST_UNAVAILABLE", "message": f"XGBoost could not be loaded: {exc}"})

    results = []
    prediction_series: dict[str, list[dict[str, float]]] = {}
    feature_importance: dict[str, list[dict[str, float]]] = {}

    for model_name, model in model_specs.items():
        try:
            preprocessor = _build_preprocessor(numeric_features, categorical_features)
            pipeline = Pipeline(steps=[("preprocess", preprocessor), ("model", model)])
            pipeline.fit(X_train, y_train)
            preds = pipeline.predict(X_test)
            result = {"model": model_name, **_metrics(y_test, preds)}
            results.append(result)

            comparison = pd.DataFrame({
                "actual": y_test.to_numpy(),
                "predicted": preds,
            }).head(500)
            prediction_series[model_name] = [
                {"actual": float(row.actual), "predicted": float(row.predicted)}
                for row in comparison.itertuples(index=False)
            ]

            importances = getattr(pipeline.named_steps["model"], "feature_importances_", None)
            if importances is not None:
                names = _feature_names(pipeline.named_steps["preprocess"], numeric_features, categorical_features)
                rows = sorted(
                    [
                        {"feature": name, "importance": float(importance)}
                        for name, importance in zip(names, importances)
                    ],
                    key=lambda item: item["importance"],
                    reverse=True,
                )
                feature_importance[model_name] = rows[:20]
        except Exception as exc:
            warnings.append({"code": "MODEL_TRAINING_FAILED", "message": f"{model_name} failed: {exc}"})

    if not results:
        raise ValueError("No models completed successfully.")

    results = sorted(results, key=lambda row: row["R2"], reverse=True)
    return {
        "config": validated,
        "warnings": warnings,
        "dataset": {
            "rowCount": int(df.shape[0]),
            "columnCount": int(df.shape[1]),
            "targetColumn": target_column,
            "featureColumns": feature_columns,
            "numericFeatures": numeric_features,
            "categoricalFeatures": categorical_features,
        },
        "metrics": results,
        "actualVsPredicted": prediction_series,
        "featureImportance": feature_importance,
    }


@lru_cache(maxsize=1)
def default_model_results() -> dict[str, Any]:
    return train_models(DEFAULT_CONFIG)
