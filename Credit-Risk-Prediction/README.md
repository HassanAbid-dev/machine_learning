# Credit Risk Prediction System

An end-to-end Machine Learning project that predicts the likelihood of a borrower defaulting on a loan using **XGBoost** and **FastAPI**.

## Overview

Credit risk prediction helps financial institutions assess whether a borrower is likely to repay a loan or default.

This project uses historical loan application data to train a classification model that predicts loan default risk based on customer financial information, employment details, and loan characteristics.

The trained model is integrated with a FastAPI backend to provide real-time predictions through a REST API.

## Features

- Data cleaning and preprocessing
- Exploratory Data Analysis (EDA)
- Feature engineering
- Handling numerical and categorical features
- XGBoost classification
- Hyperparameter tuning using RandomizedSearchCV
- Model evaluation using Accuracy, Precision, Recall, and F1-score
- Probability-based default prediction
- FastAPI REST API
- Interactive API documentation using Swagger UI
- Responsive React dashboard for submitting loan applications
- Live API and model health indicators
- Backend-powered risk predictions with probability and threshold results

## Tech Stack

| Category            | Technologies                       |
| ------------------- | ---------------------------------- |
| Programming         | Python                             |
| Data Processing     | Pandas, NumPy                      |
| Machine Learning    | Scikit-learn, XGBoost              |
| Model Serialization | Joblib                             |
| Backend             | FastAPI                            |
| API Server          | Uvicorn                            |
| API Testing         | Swagger UI                         |
| Frontend            | React, Vite, Tailwind CSS, Axios, Lucide React |
| Deployment          | Planned: Render                    |

## Dataset

The project uses a loan application dataset containing borrower information and loan details.

Important features include:

- `person_age`
- `person_income`
- `person_home_ownership`
- `person_emp_length`
- `loan_intent`
- `loan_grade`
- `loan_amnt`
- `loan_int_rate`
- `loan_percent_income`
- `cb_person_default_on_file`
- `cb_person_cred_hist_length`

**Target variable:** `loan_status`

- `0` = Non-default
- `1` = Default

## Machine Learning Workflow

1. Load and inspect the dataset.
2. Clean missing and invalid values.
3. Perform exploratory data analysis.
4. Separate features and target variable.
5. Preprocess numerical and categorical features.
6. Train classification models.
7. Tune XGBoost hyperparameters using RandomizedSearchCV.
8. Evaluate model performance.
9. Save the trained model and prediction threshold.
10. Integrate the model with FastAPI.

## Model Performance

The tuned XGBoost model using a 0.5 classification threshold achieved the following results:

| Metric    |  Score |
| --------- | -----: |
| Accuracy  | 92.52% |
| Precision | 84.13% |
| Recall    | 81.10% |
| F1-score  | 82.59% |

These results are based on the project's evaluation dataset.

## Project Structure

```text
Credit-Risk-Prediction/
│
├── app/
│   ├── __init__.py
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── models/
│   └── credit_risk_model.pkl
│
├── notebooks/
│   └── Credit_risk_15(2).ipynb
│
├── requirements.txt
├── README.md
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Credit-Risk-Prediction
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the FastAPI server

```bash
uvicorn app.main:app --reload
```

### 5. Open API documentation

Visit:

```text
http://127.0.0.1:8000/docs
```

Use the `/predict` endpoint to submit customer information and receive a loan default prediction.

### 6. Run the React frontend

Install Node.js and npm if they are not already available. Keep the FastAPI server running in one terminal. In a second terminal, from the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend uses `VITE_API_URL` from `frontend/.env` to connect to the backend at `http://127.0.0.1:8000`. Change that value if your API runs at another URL. The FastAPI app allows the local Vite origins through CORS.

The `.env` file is local configuration and is excluded from version control. `frontend/.env.example` contains the default API URL for local development. The browser sends application data to the FastAPI `/predict` endpoint; prediction values are not calculated or mocked in the frontend.

## API Endpoints

| Method | Endpoint   | Description               |
| ------ | ---------- | ------------------------- |
| GET    | `/`        | Welcome message           |
| GET    | `/health`  | API health check          |
| POST   | `/predict` | Predict loan default risk |

## Sample Prediction Input

```json
{
  "person_age": 25,
  "person_income": 50000,
  "person_home_ownership": "RENT",
  "person_emp_length": 2,
  "loan_intent": "EDUCATION",
  "loan_grade": "B",
  "loan_amnt": 10000,
  "loan_int_rate": 11.5,
  "loan_percent_income": 0.2,
  "cb_person_default_on_file": "N",
  "cb_person_cred_hist_length": 3
}
```

## Future Improvements

- Dockerize the application.
- Deploy the backend and frontend.
- Improve prediction explainability.
- Add more comprehensive API testing.

## Disclaimer

This project is developed for educational and portfolio purposes. Predictions should not be treated as the sole basis for real-world lending decisions.

## Author

**Hassan Abid**

GitHub: https://github.com/HassanAbid-dev

Portfolio: https://hassanabid.me
