# EV Battery SoH Dashboard

Production-ready web application for a final engineering project about Electric Vehicle Battery Degradation and State of Health prediction.

The frontend is a Next.js App Router + TypeScript dashboard. The backend uses Vercel Python Functions for dataset loading, preprocessing, model training, metrics, feature importance, and EDA aggregation.

## Architecture

- Frontend: Next.js App Router, TypeScript, IBM Carbon-inspired UI.
- Backend: Vercel Python Functions under `api/`.
- ML/data processing: server-side Python only.
- Dataset: `data/ev_battery_degradation_v1.csv`.
- The dataset must not be placed under `public/`.
- The browser never loads the raw CSV or computes ML metrics.
- The production CSV is intentionally ignored by Git so a public GitHub repository does not expose the raw dataset. Place the dataset at `data/ev_battery_degradation_v1.csv` before running backend APIs or deploying from a fresh clone.

## Install

```bash
npm install
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run Locally

For the Next.js UI only:

```bash
npm run dev
```

For the Next.js UI with the same Python backend code during local development:

```bash
python -m python.local_api_server
LOCAL_PYTHON_API_URL=http://127.0.0.1:5328 npm run dev
```

For Vercel Python API functions and the UI together, you can also try:

```bash
npx vercel dev
```

Some Vercel CLI versions return 404 for root Python functions in mixed Next.js/Python projects during local development even when production deployment works. The `LOCAL_PYTHON_API_URL` rewrite is provided for reliable local verification.

## Build

```bash
npm run build
```

## Notebook Walkthrough

An English step-by-step notebook is available at `notebooks/ev_battery_soh_walkthrough.ipynb`. It explains the dataset, preprocessing decisions, EDA aggregation, model training flow, metrics, feature importance, and API-to-UI architecture.

## Deploy to Vercel

```bash
npx vercel
npx vercel --prod
```

Vercel will install Node dependencies and Python dependencies from `requirements.txt`. `.python-version` pins Python to `3.12` for deployment stability.

## API Endpoints

- `GET /api/dataset/summary`
- `GET /api/dataset/preview?page=1&pageSize=25&search=&sortBy=&sortDirection=asc`
- `GET /api/eda`
- `POST /api/model/train`
- `GET /api/model/default`

## Default Methodology

- Target variable: `SoH_Percent`
- Excluded columns: `Vehicle_ID`, `Battery_Status`
- Train/test split: 80% training, 20% testing
- random_state: `42`
- Categorical encoding: one-hot encoding
- Numeric preprocessing: median imputation pipeline
- Models: Random Forest Regressor and XGBoost Regressor
- Metrics: MAE, RMSE, and R²

`Battery_Status` is excluded because it may be derived from `SoH_Percent` and can create data leakage.

## XGBoost Troubleshooting on Vercel

XGBoost stays server-side. Do not run XGBoost in the browser because that would move machine learning and dataset processing into the frontend, which violates the project architecture.

The deployment uses the CPU-only `xgboost-cpu` package on Linux/Vercel to avoid the larger GPU/NCCL dependency chain from the standard `xgboost` package. If XGBoost is still unavailable in the serverless runtime, `/api/model/train` returns a structured warning and still runs Random Forest. The app does not fake XGBoost metrics.

If the Python bundle becomes too large, keep `vercel.json` exclusions enabled and avoid adding notebooks, outputs, or development data to Python function bundles.
