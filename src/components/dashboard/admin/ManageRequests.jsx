"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

export default function ManageRequests() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [selected, setSelected] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    params.set("page", String(page));

    Promise.all([
      apiFetch(`/api/admin/requests?${params.toString()}`),
      apiFetch("/api/admin/operators?active=true&limit=50"),
    ])
      .then(([requestResult, operatorResult]) => {
        if (!cancelled) {
          setRequests(requestResult.requests || []);
          setPagination(requestResult.pagination || null);
          setOperators(operatorResult.operators || []);
        }
      })
      .catch((requestError) => {
        if (!cancelled) toast.error(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, page, paymentStatus, search, status]);

  const approve = async (request) => {
    if (operators.length === 0) {
      toast.error("Create an active operator first.");
      return;
    }
    const operatorId = window.prompt(
      `Assign operator ID:\n${operators
        .map((operator) => `${operator.name}: ${operator.id}`)
        .join("\n")}`
    );
    if (!operatorId) return;
    try {
      await apiFetch(`/api/admin/requests/${request._id}/approve`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success("Request approved and operator assigned.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const reject = async (request) => {
    const reason = window.prompt("Rejection reason");
    if (!reason) return;
    try {
      await apiFetch(`/api/admin/requests/${request._id}/reject`, {
        method: "PATCH",
        body: { reason },
      });
      toast.success("Request rejected.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const reassign = async (request) => {
    const operatorId = window.prompt(
      `New operator ID:\n${operators
        .map((operator) => `${operator.name}: ${operator.id}`)
        .join("\n")}`
    );
    if (!operatorId) return;
    try {
      await apiFetch(`/api/admin/requests/${request._id}/reassign`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success("Operator reassigned.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const viewDetails = async (request) => {
    try {
      const result = await apiFetch(`/api/admin/requests/${request._id}`);
      setSelected(result.request);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Manage Collection Requests</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <input
          className="rounded border p-2"
          placeholder="Search request or customer"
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
          <option value="">All request statuses</option>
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
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={paymentStatus}
          onChange={(event) => {
            setPage(1);
            setPaymentStatus(event.target.value);
          }}
        >
          <option value="">All payment statuses</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="mt-6 space-y-3">
        {requests.map((request) => (
          <article key={request._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{request.requestNumber}</h2>
                <p className="text-sm text-muted-foreground">
                  {request.customer?.name || "Unknown customer"} · {request.status} ·{" "}
                  {request.paymentStatus}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => viewDetails(request)} className="rounded border px-3 py-2">
                  Details
                </button>
                {request.status === "REQUESTED" && (
                  <>
                    <button type="button" onClick={() => approve(request)} className="rounded bg-green-700 px-3 py-2 text-white">
                      Approve
                    </button>
                    <button type="button" onClick={() => reject(request)} className="rounded border px-3 py-2 text-red-600">
                      Reject
                    </button>
                  </>
                )}
                {["APPROVED", "SCHEDULED"].includes(request.status) && (
                  <button type="button" onClick={() => reassign(request)} className="rounded border px-3 py-2">
                    Reassign
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={pagination?.totalPages}
        onPageChange={setPage}
      />

      {selected && (
        <section className="mt-8 rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">{selected.requestNumber}</h2>
          <p className="mt-2 text-sm">
            Customer: {selected.customer?.name} · Operator:{" "}
            {selected.operator?.name || "Not assigned"}
          </p>
          <p className="mt-2 text-sm">Address: {selected.pickupAddress}</p>
          <p className="mt-2 text-sm">
            Estimated fee: ৳{selected.estimatedFee} · Final fee:{" "}
            {selected.finalFee == null ? "Pending" : `৳${selected.finalFee}`}
          </p>
          {selected.rejectionReason && (
            <p className="mt-2 text-sm text-red-600">
              Rejection: {selected.rejectionReason}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
