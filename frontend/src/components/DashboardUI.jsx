import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight } from "lucide-react";

export function Avatar({ name = "" }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700"
    >
      {initial}
    </span>
  );
}

export function Card({ title, viewAllTo, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            View all <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({ value, label, to }) {
  return (
    <Link
      to={to}
      className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl font-bold text-slate-900">{value}</span>
        <ArrowUpRight size={18} className="text-slate-400" aria-hidden="true" />
      </div>
      <p className="mt-2 text-sm text-slate-600">{label}</p>
    </Link>
  );
}

export function StatusBadge({ status }) {
  const colors = {
    active: "bg-green-50 text-green-700",
    applied: "bg-blue-50 text-blue-700",
    interview: "bg-purple-50 text-purple-700",
    shortlisted: "bg-indigo-50 text-indigo-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
  };
  const color = colors[status?.toLowerCase()] ?? "bg-slate-100 text-slate-700";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {status}
    </span>
  );
}

export function Tag({ children }) {
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
      {children}
    </span>
  );
}
