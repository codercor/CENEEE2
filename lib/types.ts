export type MetricRow = {
  model: string;
  MAE: number;
  RMSE: number;
  R2: number;
};

export type WarningMessage = {
  code: string;
  message: string;
};

export type DatasetSummary = {
  datasetName: string;
  rowCount: number;
  columnCount: number;
  columns: string[];
  dataTypes: Record<string, string>;
  missingValues: Record<string, number>;
  duplicateRowCount: number;
  numericalSummary: Record<string, Record<string, number | null>>;
  categoricalDistributions: Record<string, Array<{ value: string; count: number }>>;
  targetSummary: {
    column: string;
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  };
};

export type DatasetPreview = {
  page: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
};

export type ModelConfig = {
  targetColumn: string;
  excludedColumns: string[];
  testSize: number;
  randomState: number;
  models: string[];
  randomForest: {
    n_estimators: number;
    max_depth: number | null;
    min_samples_split: number;
    min_samples_leaf: number;
  };
  xgboost: {
    n_estimators: number;
    max_depth: number;
    learning_rate: number;
    subsample: number;
    colsample_bytree: number;
  };
  includeCategoricalFeatures: boolean;
  includeBatteryStatus: boolean;
};

export type ModelResults = {
  config: ModelConfig;
  warnings: WarningMessage[];
  dataset: {
    rowCount: number;
    columnCount: number;
    targetColumn: string;
    featureColumns: string[];
    numericFeatures: string[];
    categoricalFeatures: string[];
  };
  metrics: MetricRow[];
  actualVsPredicted: Record<string, Array<{ actual: number; predicted: number }>>;
  featureImportance: Record<string, Array<{ feature: string; importance: number }>>;
};

export type EdaResponse = {
  correlationHeatmap: {
    columns: string[];
    data: Array<{ x: string; y: string; value: number }>;
  };
  sohDistribution: Array<{ binStart: number; binEnd: number; label: string; count: number }>;
  scatter: {
    totalChargingCycles: Array<{ x: number; y: number }>;
    avgTemperature: Array<{ x: number; y: number }>;
    internalResistance: Array<{ x: number; y: number }>;
  };
  averages: {
    byBatteryType: Array<{ name: string; value: number }>;
    byDrivingStyle: Array<{ name: string; value: number }>;
  };
  distributions: {
    batteryType: Array<{ name: string; value: number }>;
    drivingStyle: Array<{ name: string; value: number }>;
  };
};

export type ApiError = {
  error: string;
  details?: unknown;
};
