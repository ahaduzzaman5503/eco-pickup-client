"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function OperatorOverview() {
  const [state, setState] = useState({
    loading: true,
    error: "",
    stats: null,
    categoryDistribution: [],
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
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) return <p>Loading operator dashboard...</p>;
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const cards = [
    ["Total Assigned", state.stats.totalAssigned],
    ["New Assigned", state.stats.newAssigned],
    ["Scheduled", state.stats.scheduled],
    ["Collected", state.stats.collected],
    ["Completed", state.stats.completed],
    ["Collected Weight (kg)", state.stats.totalCollectedWeight],
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Operator Dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </article>
        ))}
      </div>
      <section className="mt-8 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Waste Category Distribution</h2>
        <div className="mt-4 space-y-3">
          {state.categoryDistribution.map((item) => (
            <div key={item._id}>
              <div className="flex justify-between text-sm">
                <span>{item._id}</span>
                <span>{item.weight} kg</span>
              </div>
              <div className="mt-1 h-2 rounded bg-green-100">
                <div
                  className="h-2 rounded bg-green-700"
                  style={{
                    width: `${Math.min(100, item.weight * 2)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
