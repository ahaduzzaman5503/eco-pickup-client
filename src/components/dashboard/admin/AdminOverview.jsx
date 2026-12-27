"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "@/lib/api";

const colors = ["#166534", "#22c55e", "#84cc16", "#14b8a6", "#0ea5e9"];

export default function AdminOverview() {
  const [state, setState] = useState({
    loading: true,
    error: "",
    stats: null,
    analytics: null,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiFetch("/api/admin/stats"),
      apiFetch("/api/admin/analytics"),
    ])
      .then(([statsResult, analyticsResult]) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            stats: statsResult.stats,
            analytics: analyticsResult.analytics,
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message,
            stats: null,
            analytics: null,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) {
    return (
      <div className="space-y-6" aria-label="Loading admin dashboard">
        <div className="h-10 w-64 animate-pulse rounded bg-slate-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const cards = [
    ["Total Customers", state.stats.totalCustomers],
    ["Total Operators", state.stats.totalOperators],
    ["Total Requests", state.stats.totalRequests],
    ["Pending Requests", state.stats.pendingRequests],
    ["Scheduled Pickups", state.stats.scheduledPickups],
    ["Completed Requests", state.stats.completedRequests],
    ["Waste Collected (kg)", state.stats.totalWasteCollected],
    ["Recycled Waste (kg)", state.stats.totalRecycledWaste],
    ["Total Revenue", `৳${state.stats.totalRevenue}`],
  ];

  const recycledData = [
    {
      name: "Recyclable",
      value: state.analytics.recycledVsNonRecycled.recyclable,
    },
    {
      name: "Non-recyclable",
      value: state.analytics.recycledVsNonRecycled.nonRecyclable,
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Platform statistics calculated from MongoDB records.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Monthly Collection Requests</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.analytics.monthlyRequests}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line dataKey="requests" stroke="#166534" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Monthly Revenue</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.analytics.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Waste Category Distribution</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.analytics.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="weight" fill="#14b8a6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Recycled vs Non-Recycled</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={recycledData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {recycledData.map((item, index) => (
                    <Cell key={item.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Request Status Distribution</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.analytics.statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="requests" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Area-wise Collection</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Requests
              </h3>
              <div className="mt-2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={state.analytics.areaDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="area" />
                    <YAxis allowDecimals={false} />
                    <Tooltip formatter={(value) => [`${value} requests`, ""]} />
                    <Bar dataKey="requests" fill="#84cc16" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Collected waste (kg)
              </h3>
              <div className="mt-2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={state.analytics.areaDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="area" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} kg`, ""]} />
                    <Bar dataKey="collectedWeight" fill="#14b8a6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Recycling Center Performance</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">
              Recyclable weight (kg)
            </h3>
            <div className="mt-2 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={state.analytics.recyclingCenterPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="center" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} kg`, ""]} />
                  <Bar dataKey="recyclableWeight" fill="#166534" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">
              Requests processed
            </h3>
            <div className="mt-2 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={state.analytics.recyclingCenterPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="center" />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(value) => [`${value} requests`, ""]} />
                  <Bar dataKey="requests" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
