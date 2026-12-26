"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function CustomerOverview() {
  const [state, setState] = useState({
    loading: true,
    error: "",
    stats: null,
    recentRequests: [],
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/customer/stats")
      .then((result) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            stats: result.stats,
            recentRequests: result.recentRequests || [],
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message,
            stats: null,
            recentRequests: [],
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) return <p>Loading dashboard...</p>;
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const cards = [
    ["Total Requests", state.stats.totalRequests],
    ["Pending Requests", state.stats.pendingRequests],
    ["Scheduled Pickups", state.stats.scheduledPickups],
    ["Completed Collections", state.stats.completedCollections],
    ["Waste Collected (kg)", state.stats.totalWasteCollected],
    ["Amount Paid", `৳${state.stats.totalAmountPaid}`],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Customer Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Track your waste collection requests and payments.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="rounded bg-primary px-4 py-2 text-primary-foreground"
        >
          Request Pickup
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </article>
        ))}
      </div>

      <section className="mt-8 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Recent Collection Requests</h2>
        {state.recentRequests.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No collection requests yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {state.recentRequests.map((request) => (
              <Link
                key={request._id}
                href={`/dashboard/requests/${request._id}`}
                className="flex flex-wrap justify-between gap-2 rounded border p-3"
              >
                <span className="font-medium">{request.requestNumber}</span>
                <span className="text-sm">{request.status}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
