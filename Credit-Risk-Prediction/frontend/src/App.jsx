import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Cloud,
  Database,
  FileCheck2,
  Gauge,
  HeartPulse,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { fetchHealth, getApiErrorMessage, predictCreditRisk } from "./api/client";
import LoanApplicationForm from "./components/LoanApplicationForm";
import PredictionPanel from "./components/PredictionPanel";
import StatusBadge from "./components/StatusBadge";

const checkIntervalMs = 30000;

function Sidebar({ apiStatus, modelLoaded }) {
  return (
    <aside className="hidden w-[250px] shrink-0 flex-col border-r border-line/80 bg-ink-950/80 px-5 py-6 lg:flex">
      <a href="#overview" className="flex items-center gap-3 rounded-xl">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-ink-950 shadow-glow">
          <Shield aria-hidden="true" className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">
            Credit Risk
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">ANALYZER</p>
        </div>
      </a>

      <div className="mt-10">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Workspace
        </p>
        <nav className="mt-3 space-y-1" aria-label="Main navigation">
          <a href="#overview" className="sidebar-link sidebar-link-active">
            <ChartNoAxesCombined aria-hidden="true" className="h-4 w-4" />
            Overview
          </a>
          <a href="#assessment" className="sidebar-link">
            <ClipboardList aria-hidden="true" className="h-4 w-4" />
            New assessment
          </a>
          <a href="#system-status" className="sidebar-link">
            <Activity aria-hidden="true" className="h-4 w-4" />
            System status
          </a>
        </nav>
      </div>

      <div className="mt-auto rounded-2xl border border-line bg-ink-900/80 p-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint/10 text-mint">
            <HeartPulse aria-hidden="true" className="h-4 w-4" />
          </span>
          <p className="text-xs font-medium text-slate-200">Live system check</p>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="text-slate-500">API</span>
          <span
            className={`flex items-center gap-1.5 ${apiStatus === "online" ? "text-emerald-300" : apiStatus === "offline" ? "text-rose-300" : "text-slate-400"}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${apiStatus === "online" ? "bg-emerald-300" : apiStatus === "offline" ? "bg-rose-300" : "bg-slate-500"}`} />
            {apiStatus === "online"
              ? "Connected"
              : apiStatus === "offline"
                ? "Unavailable"
                : "Checking"}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-slate-500">Model</span>
          <span className="text-slate-300">
            {modelLoaded === true
              ? "Loaded"
              : modelLoaded === false
                ? "Not loaded"
                : "Unknown"}
          </span>
        </div>
      </div>
      <p className="mt-4 px-1 text-[10px] text-slate-600">
        Credit risk decision support
      </p>
    </aside>
  );
}

function SystemStatus({ apiStatus, modelLoaded, connectionError }) {
  const apiOnline = apiStatus === "online";
  const modelReady = modelLoaded === true;

  return (
    <section id="system-status" className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Infrastructure</p>
          <h2 className="mt-1 text-lg font-semibold text-white">System status</h2>
        </div>
        <span className="text-xs text-slate-500">Auto-checks every 30 seconds</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-ink-900 p-4">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${apiOnline ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>
            <Cloud aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">FastAPI connection</p>
            <p className={`mt-1 text-sm font-medium ${apiOnline ? "text-emerald-200" : "text-rose-200"}`}>
              {apiOnline ? "Connected" : apiStatus === "checking" ? "Checking connection…" : "Not connected"}
            </p>
            {!apiOnline && connectionError && (
              <p className="mt-1 break-words text-xs text-slate-500">{connectionError}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-ink-900 p-4">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${modelReady ? "bg-mint/10 text-mint" : "bg-amber-300/10 text-amber-200"}`}>
            <Database aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500">Prediction model</p>
            <p className={`mt-1 text-sm font-medium ${modelReady ? "text-mint" : "text-amber-100"}`}>
              {modelLoaded === true
                ? "Loaded and ready"
                : modelLoaded === false
                  ? "Not loaded"
                  : "Status unavailable"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [health, setHealth] = useState({
    apiStatus: "checking",
    modelLoaded: null,
    error: "",
  });
  const [result, setResult] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkBackend = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealth({
        apiStatus: "online",
        modelLoaded: data?.model_loaded === true,
        error: data?.model_loaded === false ? "The API is reachable, but its model is not loaded." : "",
      });
    } catch (error) {
      setHealth({
        apiStatus: "offline",
        modelLoaded: null,
        error: getApiErrorMessage(error),
      });
    }
  }, []);

  useEffect(() => {
    checkBackend();
    const intervalId = window.setInterval(checkBackend, checkIntervalMs);
    return () => window.clearInterval(intervalId);
  }, [checkBackend]);

  async function handlePredict(application) {
    setIsSubmitting(true);
    setPredictionError("");
    setResult(null);
    try {
      const response = await predictCreditRisk(application);
      setResult(response);
    } catch (error) {
      setPredictionError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setResult(null);
    setPredictionError("");
  }

  const apiReady =
    health.apiStatus === "online" && health.modelLoaded === true;

  return (
    <div className="min-h-screen bg-ink-950 text-slate-100">
      <div className="app-backdrop" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-screen max-w-[1680px]">
        <Sidebar
          apiStatus={health.apiStatus}
          modelLoaded={health.modelLoaded}
        />

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-line/70 bg-ink-950/85 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
              <div className="flex items-center gap-3 lg:hidden">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint text-ink-950">
                  <Shield aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-white">
                  Credit Risk Analyzer
                </span>
              </div>
              <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
                <span>Workspace</span>
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="text-slate-300">Overview</span>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge
                  status={health.apiStatus === "online" ? "online" : health.apiStatus === "offline" ? "offline" : "checking"}
                  label={
                    health.apiStatus === "online"
                      ? "API connected"
                      : health.apiStatus === "offline"
                        ? "API unavailable"
                        : "Checking API"
                  }
                />
                <span className="hidden h-8 w-8 place-items-center rounded-full border border-line bg-ink-850 text-xs font-semibold text-slate-300 sm:grid">
                  CR
                </span>
              </div>
            </div>
            <nav className="mx-auto mt-3 flex max-w-[1320px] gap-2 overflow-x-auto lg:hidden" aria-label="Mobile navigation">
              <a href="#overview" className="mobile-nav-link">Overview</a>
              <a href="#assessment" className="mobile-nav-link">New assessment</a>
              <a href="#system-status" className="mobile-nav-link">System status</a>
            </nav>
          </header>

          <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10">
            <section id="overview" className="scroll-mt-32">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-mint/15 bg-mint/[0.06] px-3 py-1.5 text-xs font-medium text-mint">
                    <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                    Credit intelligence workspace
                  </div>
                  <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    Credit Risk Analyzer
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                    Assess loan applications with a clear, model-generated view
                    of default risk. Each result is returned by your connected
                    XGBoost API.
                  </p>
                </div>
                <a href="#assessment" className="primary-link w-fit">
                  Start an assessment
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="overview-card">
                  <span className="overview-icon text-mint">
                    <Gauge aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Model status</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {health.modelLoaded === true
                        ? "Ready for assessment"
                        : health.modelLoaded === false
                          ? "Model not loaded"
                          : "Checking model"}
                    </p>
                  </div>
                  {health.modelLoaded === true && (
                    <BadgeCheck aria-hidden="true" className="ml-auto h-4 w-4 text-mint" />
                  )}
                </div>
                <div className="overview-card">
                  <span className="overview-icon text-sky-300">
                    <Activity aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">API connection</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {health.apiStatus === "online"
                        ? "Connected"
                        : health.apiStatus === "offline"
                          ? "Connection unavailable"
                          : "Checking connection"}
                    </p>
                  </div>
                  <span className={`ml-auto h-2 w-2 rounded-full ${health.apiStatus === "online" ? "bg-emerald-300" : health.apiStatus === "offline" ? "bg-rose-300" : "animate-pulse bg-slate-500"}`} />
                </div>
                <div className="overview-card">
                  <span className="overview-icon text-violet-300">
                    <FileCheck2 aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Assessment data</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      Entered for each request
                    </p>
                  </div>
                  <CircleHelp aria-hidden="true" className="ml-auto h-4 w-4 text-slate-600" />
                </div>
              </div>
            </section>

            <SystemStatus
              apiStatus={health.apiStatus}
              modelLoaded={health.modelLoaded}
              connectionError={health.error}
            />

            <section id="assessment" className="scroll-mt-24">
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="section-eyebrow">Application intake</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">
                    New risk assessment
                  </h2>
                </div>
                <span className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-mint/80" />
                  Secure API request
                </span>
              </div>

              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.8fr)]">
                <div className="rounded-2xl border border-line bg-ink-900 p-5 shadow-xl shadow-black/10 sm:p-7">
                  <div className="mb-7 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Applicant details
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-slate-500">
                        Fields marked by the form are required for an accurate
                        assessment.
                      </p>
                    </div>
                    <span className="hidden h-9 w-9 items-center justify-center rounded-xl border border-line bg-ink-850 text-slate-400 sm:flex">
                      <ClipboardList aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </div>
                  <LoanApplicationForm
                    onPredict={handlePredict}
                    onReset={handleReset}
                    isSubmitting={isSubmitting}
                    apiReady={apiReady}
                  />
                </div>

                <div className="space-y-4 xl:sticky xl:top-32">
                  <PredictionPanel
                    result={result}
                    error={predictionError}
                    isSubmitting={isSubmitting}
                  />
                  <div className="rounded-2xl border border-line/80 bg-ink-900/50 p-4">
                    <div className="flex gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-800 text-slate-400">
                        <CircleHelp aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-slate-300">
                          About this assessment
                        </p>
                        <p className="mt-1.5 text-xs leading-5 text-slate-500">
                          The score is a prediction from the configured model,
                          not a guarantee of future repayment or a substitute
                          for independent review.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <footer className="flex flex-col gap-2 border-t border-line/70 pt-5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <p>Credit Risk Analyzer · Decision support for review workflows</p>
              <p>Predictions are provided by the connected backend model.</p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
