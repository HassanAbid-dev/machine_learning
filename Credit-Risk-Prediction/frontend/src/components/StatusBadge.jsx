import { Activity, CircleAlert, LoaderCircle } from "lucide-react";

const statusStyles = {
  checking: "border-slate-700 bg-slate-800/60 text-slate-300",
  online: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  offline: "border-rose-400/20 bg-rose-400/10 text-rose-300",
  unavailable: "border-amber-400/20 bg-amber-400/10 text-amber-200",
};

export default function StatusBadge({ status, label }) {
  const Icon =
    status === "checking"
      ? LoaderCircle
      : status === "offline"
        ? CircleAlert
        : Activity;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyles[status] || statusStyles.checking}`}
      role="status"
    >
      <Icon
        aria-hidden="true"
        className={`h-3.5 w-3.5 ${status === "checking" ? "animate-spin" : ""}`}
      />
      {label}
    </span>
  );
}
