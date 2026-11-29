import {
  ArrowDownRight,
  ArrowUpRight,
  CircleAlert,
  Gauge,
  ShieldCheck,
} from "lucide-react";

function formatPercent(value) {
  return `${(value * 100).toFixed(2)}%`;
}

export default function PredictionPanel({ result, error, isSubmitting }) {
  if (isSubmitting) {
    return (
      <div className="rounded-2xl border border-line bg-ink-900 p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint/10 text-mint">
            <Gauge aria-hidden="true" className="h-5 w-5 animate-pulse" />
          </span>
          <div>
            <h2 className="font-semibold text-white">Analyzing application</h2>
            <p className="mt-1 text-xs text-slate-400">
              Waiting for the risk model response…
            </p>
          </div>
        </div>
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-mint" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] p-5"
        role="alert"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-400/10 text-rose-300">
            <CircleAlert aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold text-rose-100">
              Prediction could not be completed
            </h2>
            <p className="mt-2 text-sm leading-6 text-rose-100/70">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line bg-ink-900">
        <div className="border-b border-line px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Prediction result
          </p>
        </div>
        <div className="relative px-6 py-9 text-center">
          <div className="pointer-events-none absolute inset-x-8 top-10 h-24 rounded-full bg-mint/[0.06] blur-3xl" />
          <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-line bg-ink-850 text-slate-400">
            <Gauge aria-hidden="true" className="h-6 w-6" />
          </div>
          <h2 className="relative mt-5 font-semibold text-white">
            Your result will appear here
          </h2>
          <p className="relative mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-400">
            Complete the application details and run an assessment to see the
            model’s response.
          </p>
          <div className="relative mt-7 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-mint/70" />
            Results come directly from your API
          </div>
        </div>
      </div>
    );
  }

  const isHighRisk = result.prediction === 1;
  const probability = Math.min(Math.max(result.default_probability, 0), 1);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-900">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Prediction result
        </p>
        <span className="rounded-full border border-mint/20 bg-mint/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-mint">
          API response
        </span>
      </div>

      <div
        className={`p-5 ${isHighRisk ? "bg-rose-400/[0.04]" : "bg-emerald-400/[0.035]"}`}
      >
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${isHighRisk ? "border-rose-400/20 bg-rose-400/[0.06]" : "border-emerald-400/20 bg-emerald-400/[0.05]"}`}
        >
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${isHighRisk ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300"}`}
          >
            {isHighRisk ? (
              <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
            ) : (
              <ArrowDownRight aria-hidden="true" className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <p
              className={`text-xs font-medium ${isHighRisk ? "text-rose-200/70" : "text-emerald-200/70"}`}
            >
              Model assessment
            </p>
            <h2
              className={`mt-1 text-lg font-semibold leading-6 ${isHighRisk ? "text-rose-100" : "text-emerald-100"}`}
            >
              {result.prediction_label}
            </h2>
            <p
              className={`mt-2 text-xs leading-5 ${isHighRisk ? "text-rose-100/65" : "text-emerald-100/65"}`}
            >
              {isHighRisk
                ? "The model classified this application above its decision threshold. Review the application carefully."
                : "The model classified this application below its decision threshold."}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">Default probability</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-white tabular-nums">
                {formatPercent(result.default_probability)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Threshold</p>
              <p className="mt-1 text-sm font-medium text-slate-200 tabular-nums">
                {formatPercent(result.threshold)}
              </p>
            </div>
          </div>
          <div
            className="relative mt-4 h-2 overflow-hidden rounded-full bg-slate-800"
            role="img"
            aria-label={`Default probability ${formatPercent(result.default_probability)}, classification threshold ${formatPercent(result.threshold)}`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-700 ${isHighRisk ? "bg-rose-400" : "bg-mint"}`}
              style={{ width: `${probability * 100}%` }}
            />
            <span
              className="absolute -top-0.5 h-3 -translate-x-1/2 border-l border-dashed border-white/80"
              style={{ left: `${Math.min(Math.max(result.threshold, 0), 1) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-slate-500">
            <span>0%</span>
            <span>Threshold marker</span>
            <span>100%</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-ink-850/70 p-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-mint" />
            Decision returned by the configured risk model
          </div>
        </div>
      </div>
    </div>
  );
}
