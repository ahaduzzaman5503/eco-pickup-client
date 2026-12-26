const statusStyles = {
  REQUESTED: "bg-sky-50 text-sky-700 ring-sky-200",
  APPROVED: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  REJECTED: "bg-red-50 text-red-700 ring-red-200",
  SCHEDULED: "bg-amber-50 text-amber-800 ring-amber-200",
  COLLECTED: "bg-cyan-50 text-cyan-800 ring-cyan-200",
  AWAITING_PAYMENT: "bg-orange-50 text-orange-800 ring-orange-200",
  PAID: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  COMPLETED: "bg-green-50 text-green-800 ring-green-200",
  CANCELLED: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function getRequestStatusLabel(status = "") {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function RequestStatusBadge({ status }) {
  const label = getRequestStatusLabel(status);

  return (
    <span
      aria-label={`Request status: ${label}`}
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
        statusStyles[status] || "bg-slate-100 text-slate-700 ring-slate-200"
      }`}
    >
      {label || "Unknown"}
    </span>
  );
}
