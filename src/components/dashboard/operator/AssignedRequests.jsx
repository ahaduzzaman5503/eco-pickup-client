"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const statuses = [
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

function formatStatus(status = "") {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function statusClass(status) {
  if (status === "COMPLETED") return "bg-green-100 text-green-800";
  if (status === "REJECTED") return "bg-red-100 text-red-800";
  if (status === "CANCELLED") return "bg-slate-100 text-slate-700";
  if (status === "SCHEDULED") return "bg-amber-100 text-amber-800";
  if (status === "PAID") return "bg-emerald-100 text-emerald-800";
  return "bg-sky-100 text-sky-800";
}

export default function AssignedRequests({ defaultStatus = "" }) {
  const [status, setStatus] = useState(defaultStatus);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [state, setState] = useState({
    loading: true,
    error: "",
    requests: [],
    pagination: null,
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    params.set("sort", sort);
    params.set("page", String(page));

    apiFetch(`/api/operator/requests?${params.toString()}`)
      .then((result) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            requests: result.requests || [],
            pagination: result.pagination || null,
          });
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          toast.error(requestError.message);
          setState((current) => ({
            ...current,
            loading: false,
            error: requestError.message,
          }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, sort, status]);

  const isRecyclingQueue = defaultStatus === "PAID";

  return (
    <div>
      <div className="rounded-3xl bg-gradient-to-r from-green-950 to-emerald-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-100">
          Operator workspace
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {isRecyclingQueue ? "Recycling Queue" : "My Assigned Requests"}
            </h1>
            <p className="mt-2 max-w-2xl text-green-50">
              {isRecyclingQueue
                ? "Record how each paid collection was sorted and processed."
                : "Review your pickups and open a request to manage its next step."}
            </p>
          </div>
          <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium">
            {state.pagination?.total ?? state.requests.length}{" "}
            {isRecyclingQueue ? "to process" : "assigned"}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <label className="block">
          <span className="sr-only">Search request number</span>
          <input
            maxLength={100}
            className="w-full rounded-xl border border-slate-200 bg-white p-3"
            placeholder="Search by request number"
            value={search}
            onChange={(event) => {
              setState((current) => ({
                ...current,
                loading: true,
                error: "",
              }));
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        </label>
        {!isRecyclingQueue && (
          <label className="block">
            <span className="sr-only">Filter requests by status</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white p-3"
              value={status}
              onChange={(event) => {
                setState((current) => ({
                  ...current,
                  loading: true,
                  error: "",
                }));
                setPage(1);
                setStatus(event.target.value);
              }}
            >
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {formatStatus(item)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="sr-only">Sort assigned requests</span>
          <select
            className="w-full rounded-xl border border-slate-200 bg-white p-3"
            value={sort}
            onChange={(event) => {
              setState((current) => ({
                ...current,
                loading: true,
                error: "",
              }));
              setPage(1);
              setSort(event.target.value);
            }}
          >
            <option value="newest">Newest requests</option>
            <option value="oldest">Oldest requests</option>
            <option value="pickup_soonest">Pickup date: soonest</option>
            <option value="pickup_latest">Pickup date: latest</option>
            <option value="request_asc">Request number: A–Z</option>
            <option value="request_desc">Request number: Z–A</option>
          </select>
        </label>
      </div>

      {state.loading ? (
        <div className="mt-6 space-y-3" aria-label="Loading assigned requests">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : state.error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
        >
          {state.error}
        </div>
      ) : state.requests.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="font-semibold text-slate-900">
            {isRecyclingQueue
              ? "No collections are waiting for recycling"
              : "No assigned requests found"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {isRecyclingQueue
              ? "Paid collections will appear here when they are ready to process."
              : "Try adjusting your filters, or check back when Admin assigns new work."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {state.requests.map((request) => {
            const estimatedWeight = request.categories.reduce(
              (sum, category) => sum + Number(category.estimatedWeight || 0),
              0
            );

            return (
              <article
                key={request._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-green-200 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-950">
                        {request.requestNumber}
                      </h2>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          request.status
                        )}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                      Customer:{" "}
                      <span className="font-medium">
                        {request.customer?.name || "Customer unavailable"}
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/operator/requests/${request._id}`}
                    className="rounded-xl bg-green-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900"
                  >
                    {isRecyclingQueue ? "Process recycling" : "Manage request"}
                  </Link>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Pickup address
                    </p>
                    <p className="mt-1 text-sm text-slate-800">
                      {request.pickupAddress}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Preferred pickup
                    </p>
                    <p className="mt-1 text-sm text-slate-800">
                      {new Date(request.preferredPickupDate).toLocaleDateString()}{" "}
                      · {request.preferredTimeSlot}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Waste categories
                      </p>
                      <p className="text-sm font-semibold text-slate-700">
                        Estimated total: {estimatedWeight.toLocaleString()} kg
                      </p>
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {request.categories.map((category) => (
                        <li
                          key={category.categoryId}
                          className="rounded-lg bg-green-50 px-3 py-1.5 text-sm text-green-900"
                        >
                          {category.categoryName}: {category.estimatedWeight} kg
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={state.pagination?.totalPages}
        onPageChange={(nextPage) => {
          setState((current) => ({
            ...current,
            loading: true,
            error: "",
          }));
          setPage(nextPage);
        }}
      />
    </div>
  );
}
