"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";
import RequestStatusBadge, {
  getRequestStatusLabel,
} from "@/components/dashboard/customer/RequestStatusBadge";

export default function MyRequests() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({
    loading: true,
    error: "",
    requests: [],
    pagination: null,
  });

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    params.set("sort", sort);
    params.set("page", String(page));

    apiFetch(`/api/customer/requests?${params.toString()}`)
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
      .catch((error) => {
        if (!cancelled) {
          toast.error(error.message);
          setState({
            loading: false,
            error: error.message,
            requests: [],
            pagination: null,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, page, search, sort, status]);

  const cancelRequest = async (request) => {
    if (!window.confirm(`Cancel ${request.requestNumber}?`)) return;
    try {
      await apiFetch(`/api/customer/requests/${request._id}/cancel`, {
        method: "PATCH",
      });
      toast.success("Cancellation requested.");
      setAttempt((value) => value + 1);
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (state.loading) return <p>Loading requests...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold">My Collection Requests</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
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
            "REQUESTED",
            "APPROVED",
            "REJECTED",
            "SCHEDULED",
            "COLLECTED",
            "AWAITING_PAYMENT",
            "PAID",
            "COMPLETED",
            "CANCELLED",
          ].map((item) => (
            <option key={item} value={item}>
              {getRequestStatusLabel(item)}
            </option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={sort}
          onChange={(event) => {
            setPage(1);
            setSort(event.target.value);
          }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {state.error ? (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          {state.error}
        </p>
      ) : state.requests.length === 0 ? (
        <p className="mt-6 rounded border border-dashed p-6 text-muted-foreground">
          No collection requests found.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {state.requests.map((request) => (
            <article key={request._id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{request.requestNumber}</h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <RequestStatusBadge status={request.status} />
                  <Link
                    href={`/dashboard/requests/${request._id}`}
                    className="rounded border px-3 py-2 text-sm"
                  >
                    View Details
                  </Link>
                  {["REQUESTED", "APPROVED", "SCHEDULED"].includes(
                    request.status
                  ) && (
                    <button
                      type="button"
                      onClick={() => cancelRequest(request)}
                      className="rounded border border-red-300 px-3 py-2 text-sm text-red-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination
        page={page}
        totalPages={state.pagination?.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
