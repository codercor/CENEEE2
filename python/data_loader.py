from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = PROJECT_ROOT / "data" / "ev_battery_degradation_v1.csv"
TARGET_COLUMN = "SoH_Percent"
DEFAULT_EXCLUDED_COLUMNS = ["Vehicle_ID", "Battery_Status"]
DEFAULT_RANDOM_STATE = 42
DEFAULT_TEST_SIZE = 0.2


@lru_cache(maxsize=1)
def load_dataset() -> pd.DataFrame:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")
    return pd.read_csv(DATA_PATH)


def dataset_columns() -> list[str]:
    return list(load_dataset().columns)
