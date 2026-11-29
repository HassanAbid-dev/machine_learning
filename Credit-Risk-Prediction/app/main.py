
from pathlib import Path

import joblib
import pandas as pd

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ==========================================
# 1. Load saved ML model
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "credit_risk_model.pkl"

saved_artifact = joblib.load(MODEL_PATH)

model = saved_artifact["model"]
threshold = float(saved_artifact["threshold"])


# ==========================================
# 2. Create FastAPI application
# ==========================================

app = FastAPI(
    title="Credit Risk Prediction API",
    description="An API for predicting loan default risk",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# 3. Define input schema
# ==========================================

class CustomerData(BaseModel):

    person_age: int = Field(gt=0)

    person_income: float = Field(gt=0)

    person_home_ownership: str

    person_emp_length: float | None = Field(default=None, ge=0)

    loan_intent: str

    loan_grade: str

    loan_amnt: float = Field(gt=0)

    loan_int_rate: float | None = Field(default=None, ge=0)

    loan_percent_income: float = Field(ge=0)

    cb_person_default_on_file: str

    cb_person_cred_hist_length: float = Field(ge=0)


# ==========================================
# 4. Home endpoint
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to Credit Risk Prediction API",
        "status": "Running"
    }


# ==========================================
# 5. Health check endpoint
# ==========================================

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# ==========================================
# 6. Prediction endpoint
# ==========================================

@app.post("/predict")
def predict_default(customer: CustomerData):

    # Convert incoming data into DataFrame
    input_data = pd.DataFrame([customer.model_dump()])

    # Predict default probability
    default_probability = float(
        model.predict_proba(input_data)[0][1]
    )

    # Apply saved threshold
    prediction = int(default_probability >= threshold)

    return {
        "prediction": prediction,

        "prediction_label": (
            "Likely to Default"
            if prediction == 1
            else "Likely Not to Default"
        ),

        "default_probability": round(default_probability, 4),

        "threshold": round(threshold, 4)
    }
