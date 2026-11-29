import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function fetchHealth() {
  const { data } = await api.get("/health");
  return data;
}

export async function predictCreditRisk(application) {
  const { data } = await api.post("/predict", application);

  if (
    (data?.prediction !== 0 && data?.prediction !== 1) ||
    typeof data?.prediction_label !== "string" ||
    !Number.isFinite(data?.default_probability) ||
    !Number.isFinite(data?.threshold)
  ) {
    throw new Error("The API returned an unexpected prediction response.");
  }

  return data;
}

export function getApiErrorMessage(error) {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg)
      .filter(Boolean)
      .join(" ");
  }
  if (error?.code === "ECONNABORTED") {
    return "The API took too long to respond. Please try again.";
  }
  if (error?.request && !error?.response) {
    return "Could not reach the API. Check that FastAPI is running at the configured URL.";
  }
  return error?.message || "Something went wrong while contacting the API.";
}
