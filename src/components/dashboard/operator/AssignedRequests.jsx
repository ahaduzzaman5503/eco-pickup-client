"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

export default function AssignedRequests({ defaultStatus = "" }) {
  const [status, setStatus] = useState(defaultStatus);
  const [search, setSearch] = useState("");
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    params.set("page", String(page));

    apiFetch(`/api/operator/requests?${params.toString()}`)
      .then((result) => {
        if (!cancelled) {
          setRequests(result.requests || []);
          setPagination(result.pagination || null);
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, status]);

  return (
    <div>
      <h1 className="text-3xl font-bold">
        {defaultStatus === "PAID" ? "Recycling Queue" : "Assigned Requests"}
      </h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      {defaultStatus !== "PAID" && (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <input
            className="rounded border p-2"
            placeholder="Search request number"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <select
            className="rounded border p-2"
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
          >
            <option value="">All statuses</option>
            {[
              "APPROVED",
              "SCHEDULED",
              "COLLECTED",
              "AWAITING_PAYMENT",
              "PAID",
              "COMPLETED",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
      )}
      <div className="mt-6 space-y-3">
        {requests.map((request) => (
          <article key={request._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{request.requestNumber}</h2>
                <p className="text-sm text-muted-foreground">
                  {request.pickupAddress} · {request.status}
                </p>
              </div>
              <Link
                href={`/operator/requests/${request._id}`}
                className="rounded border px-3 py-2 text-sm"
              >
                Manage
              </Link>
            </div>
          </article>
        ))}
      </div>
      <Pagination
        page={page}
        totalPages={pagination?.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
