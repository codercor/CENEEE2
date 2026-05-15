import { InlineNotification } from "@carbon/react";

import { Panel } from "@/components/cards/Panel";

const steps = [
  ["Load dataset", "The Python backend reads data/ev_battery_degradation_v1.csv from the server filesystem."],
  ["Check missing values", "Missing values are counted and numeric/categorical imputers are configured for robust model input."],
  ["Check duplicates", "Duplicate rows are counted to explain dataset quality before modeling."],
  ["Exclude identifier and leakage columns", "Vehicle_ID and Battery_Status are removed by default."],
  ["Separate target variable", "SoH_Percent is separated from input features as the regression target."],
  ["Encode categorical variables", "Car_Model, Battery_Type, and Driving_Style are transformed with one-hot encoding."],
  ["Split train/test", "The default split is 80% training and 20% testing with random_state 42."],
  ["Train and evaluate models", "Random Forest and XGBoost are trained on the server and evaluated with MAE, RMSE, and R²."]
];

export default function PreprocessingPage() {
  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Preprocessing Pipeline</h1>
        <p>A clear view of the server-side pipeline used before model training.</p>
      </div>
      <InlineNotification kind="warning" lowContrast title="Data leakage control" subtitle="Battery_Status is excluded because it may reveal information derived from the target variable." />
      <div className="dashboard-grid">
        <Panel title="Pipeline Flow" className="span-8">
          <div className="pipeline">
            {steps.map(([title, body], index) => (
              <div className="pipeline__step" key={title}>
                <div className="pipeline__number">{index + 1}</div>
                <div>
                  <h3 style={{ margin: 0 }}>{title}</h3>
                  <p style={{ marginBottom: 0, color: "#525252" }}>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Concept Explanations" className="span-4">
          <h3>Preprocessing</h3>
          <p>Preprocessing converts raw dataset columns into a reliable matrix that machine learning models can use.</p>
          <h3>One-hot encoding</h3>
          <p>One-hot encoding turns categories into numeric indicator columns, such as Battery_Type_LFP and Battery_Type_NMC.</p>
          <h3>Train/test split</h3>
          <p>The model learns from training data and is evaluated on test data it did not see during training.</p>
          <h3>Data leakage</h3>
          <p>Data leakage happens when a model receives information that would not be available during a real prediction.</p>
        </Panel>
      </div>
    </div>
  );
}
