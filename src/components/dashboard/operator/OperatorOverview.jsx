"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  ClipboardList,
  Scale,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

function formatStatus(status = "") {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function OperatorOverview() {
  const [state, setState] = useState({
    loading: true,
    error: "",
    stats: null,
    categoryDistribution: [],
    statusDistribution: [],
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/operator/stats")
      .then((result) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            stats: result.stats,
            categoryDistribution: result.categoryDistribution || [],
            statusDistribution: result.statusDistribution || [],
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message,
            stats: null,
            categoryDistribution: [],
            statusDistribution: [],
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) {
    return (
      <div className="space-y-6" aria-label="Loading operator dashboard">
        <div className="h-36 animate-pulse rounded-3xl bg-green-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
      >
        {state.error}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Assigned Requests",
      value: state.stats.totalAssigned,
      icon: ClipboardList,
      color: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "New Assigned Requests",
      value: state.stats.newAssigned,
      icon: Bell,
      color: "bg-sky-50 text-sky-800",
    },
    {
      label: "Scheduled Pickups",
      value: state.stats.scheduled,
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-800",
    },
    {
      label: "Collected Requests",
      value: state.stats.collected,
      icon: Truck,
      color: "bg-cyan-50 text-cyan-800",
    },
    {
      label: "Completed Requests",
      value: state.stats.completed,
      icon: BadgeCheck,
      color: "bg-green-50 text-green-800",
    },
  ];
  const statusData = state.statusDistribution.map((item) => ({
    status: formatStatus(item._id),
    requests: item.requests,
  }));
  const categoryData = state.categoryDistribution.map((item) => ({
    category: item._id,
    weight: item.weight,
  }));

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-100">
              Operator workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Keep collections moving.
            </h1>
            <p className="mt-3 text-green-50">
              Review your assigned pickups, record accurate weights, and track
              each collection through recycling.
            </p>
          </div>
          <Link
            href="/operator/requests"
            className="rounded-xl bg-white px-5 py-3 font-semibold text-green-950 transition hover:bg-green-50"
          >
            View assigned requests
          </Link>
        </div>
      </section>

      <section
        aria-label="Assigned request summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {cards.map(({ label, value, icon: Icon, color }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-600">{label}</p>
              <span className={`rounded-xl p-2 ${color}`}>
                <Icon aria-hidden="true" size={20} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-green-100 bg-green-50 p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-white p-3 text-green-800 shadow-sm">
            <Scale aria-hidden="true" size={22} />
          </span>
          <div>
            <h2 className="font-semibold text-green-950">
              Total Collected Waste Weight
            </h2>
            <p className="mt-1 text-sm text-green-800">
              Recorded actual weights across your assigned collections.
            </p>
          </div>
        </div>
        <p className="mt-5 text-4xl font-bold tracking-tight text-green-950">
          {Number(state.stats.totalCollectedWeight).toLocaleString(undefined, {
            maximumFractionDigits: 2,
          })}{" "}
          <span className="text-xl font-semibold">kg</span>
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              Collection Statistics
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your assigned requests grouped by current status.
            </p>
          </div>
          {statusData.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
              Request statistics will appear here when Admin assigns work to
              you.
            </p>
          ) : (
            <div className="mt-5 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, bottom: 4, left: 8 }}
                >
                  <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={122}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} requests`, "Requests"]}
                  />
                  <Bar
                    dataKey="requests"
                    fill="#15803d"
                    radius={[0, 7, 7, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              Waste Category Distribution
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Actual collected weight for each waste category.
            </p>
          </div>
          {categoryData.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
              Category weights will appear after you record a collection.
            </p>
          ) : (
            <div className="mt-5 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, bottom: 4, left: 8 }}
                >
                  <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    unit=" kg"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={122}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => [`${value} kg`, "Collected"]} />
                  <Bar
                    dataKey="weight"
                    fill="#0f766e"
                    radius={[0, 7, 7, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
