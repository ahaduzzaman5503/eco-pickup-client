"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

function formatStatus(status = "") {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ManageRequests() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [selected, setSelected] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOperatorIds, setSelectedOperatorIds] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [confirmCancelId, setConfirmCancelId] = useState("");
  const [actionId, setActionId] = useState("");

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    params.set("sort", sort);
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
          setLoading(false);
          setError("");
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          toast.error(requestError.message);
          setLoading(false);
          setError(requestError.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, page, paymentStatus, search, sort, status]);

  const performAction = async (request, callback, successMessage) => {
    setActionId(request._id);
    try {
      await callback();
      toast.success(successMessage);
      setAttempt((value) => value + 1);
      return true;
    } catch (requestError) {
      toast.error(requestError.message);
      return false;
    } finally {
      setActionId("");
    }
  };

  const approve = async (request) => {
    const operatorId =
      selectedOperatorIds[request._id] || request.operatorId?.toString() || "";
    if (!operatorId) {
      toast.error("Select an active Operator before approving.");
      return;
    }
    await performAction(
      request,
      () =>
        apiFetch(`/api/admin/requests/${request._id}/approve`, {
          method: "PATCH",
          body: { operatorId },
        }),
      "Request approved and Operator assigned."
    );
  };

  const reject = async (request) => {
    const reason = (rejectionReasons[request._id] || "").trim();
    if (reason.length < 5) {
      toast.error("Enter a rejection reason with at least 5 characters.");
      return;
    }
    const succeeded = await performAction(
      request,
      () =>
        apiFetch(`/api/admin/requests/${request._id}/reject`, {
          method: "PATCH",
          body: { reason },
        }),
      "Request rejected."
    );
    if (succeeded) {
      setRejectionReasons((current) => ({
        ...current,
        [request._id]: "",
      }));
    }
  };

  const reassign = async (request) => {
    const operatorId =
      selectedOperatorIds[request._id] || request.operatorId?.toString() || "";
    if (!operatorId) {
      toast.error("Select an active Operator before reassigning.");
      return;
    }
    await performAction(
      request,
      () =>
        apiFetch(`/api/admin/requests/${request._id}/reassign`, {
          method: "PATCH",
          body: { operatorId },
        }),
      "Operator reassigned."
    );
  };

  const cancelRequest = async (request) => {
    const succeeded = await performAction(
      request,
      () =>
        apiFetch(`/api/admin/requests/${request._id}/cancel`, {
          method: "PATCH",
        }),
      "Request cancelled."
    );
    if (succeeded) setConfirmCancelId("");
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
      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <input
          maxLength={100}
          className="rounded border p-2"
          placeholder="Search request or customer"
          value={search}
          onChange={(event) => {
            setLoading(true);
            setError("");
            setPage(1);
            setSearch(event.target.value);
          }}
        />
        <select
          className="rounded border p-2"
          value={status}
          onChange={(event) => {
            setLoading(true);
            setError("");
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
            <option key={item} value={item}>
              {formatStatus(item)}
            </option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={paymentStatus}
          onChange={(event) => {
            setLoading(true);
            setError("");
            setPage(1);
            setPaymentStatus(event.target.value);
          }}
        >
          <option value="">All payment statuses</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((item) => (
            <option key={item} value={item}>
              {formatStatus(item)}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort collection requests"
          className="rounded border p-2"
          value={sort}
          onChange={(event) => {
            setLoading(true);
            setError("");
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
      </div>

      {loading ? (
        <div className="mt-6 space-y-3" aria-label="Loading collection requests">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          {error}
        </p>
      ) : requests.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="font-semibold">No collection requests found</h2>
          <p className="mt-2 text-sm text-slate-600">
            Try a different request number, customer name, or status filter.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => {
            const canActBeforeCollection = [
              "REQUESTED",
              "APPROVED",
              "SCHEDULED",
            ].includes(request.status);
            const currentOperatorId = request.operatorId?.toString() || "";
            const operatorId =
              selectedOperatorIds[request._id] || currentOperatorId;

            return (
              <article
                key={request._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-slate-950">
                        {request.requestNumber}
                      </h2>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                        {formatStatus(request.status)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                      Customer:{" "}
                      <span className="font-medium">
                        {request.customer?.name || "Unknown customer"}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Payment: {formatStatus(request.paymentStatus)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => viewDetails(request)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                  >
                    View details
                  </button>
                </div>

                {request.status === "REQUESTED" && (
                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <label className="block text-sm font-medium text-slate-800">
                      Assign active Operator
                      <select
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3"
                        value={operatorId}
                        onChange={(event) =>
                          setSelectedOperatorIds((current) => ({
                            ...current,
                            [request._id]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select an Operator</option>
                        {operators.map((operator) => (
                          <option key={operator.id} value={operator.id}>
                            {operator.name} · {operator.email}
                          </option>
                        ))}
                      </select>
                    </label>
                    {operators.length === 0 ? (
                      <p className="mt-2 text-sm text-amber-800">
                        Create or activate an Operator before approving this
                        request.
                      </p>
                    ) : (
                      <button
                        type="button"
                        disabled={!operatorId || actionId === request._id}
                        onClick={() => approve(request)}
                        className="mt-3 rounded-xl bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionId === request._id
                          ? "Approving..."
                          : "Approve and Assign"}
                      </button>
                    )}
                  </div>
                )}

                {["APPROVED", "SCHEDULED"].includes(request.status) && (
                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <label className="block text-sm font-medium text-slate-800">
                      Reassign to active Operator
                      <select
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3"
                        value={operatorId}
                        onChange={(event) =>
                          setSelectedOperatorIds((current) => ({
                            ...current,
                            [request._id]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select an Operator</option>
                        {currentOperatorId &&
                          !operators.some(
                            (operator) => operator.id === currentOperatorId
                          ) && (
                            <option value={currentOperatorId} disabled>
                              Current Operator is inactive
                            </option>
                          )}
                        {operators.map((operator) => (
                          <option key={operator.id} value={operator.id}>
                            {operator.name} · {operator.email}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      disabled={
                        !operatorId ||
                        operatorId === currentOperatorId ||
                        actionId === request._id
                      }
                      onClick={() => reassign(request)}
                      className="mt-3 rounded-xl border border-green-800 px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionId === request._id
                        ? "Updating..."
                        : "Save Operator Assignment"}
                    </button>
                  </div>
                )}

                {canActBeforeCollection && (
                  <div className="mt-4 rounded-xl border border-red-100 p-4">
                    <label className="block text-sm font-medium text-slate-800">
                      Rejection reason
                      <textarea
                        rows={2}
                        maxLength={1000}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
                        placeholder="Explain why this request cannot be accepted (at least 5 characters)."
                        value={rejectionReasons[request._id] || ""}
                        onChange={(event) =>
                          setRejectionReasons((current) => ({
                            ...current,
                            [request._id]: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={
                          (rejectionReasons[request._id] || "").trim().length <
                            5 || actionId === request._id
                        }
                        onClick={() => reject(request)}
                        className="rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject request
                      </button>
                      {confirmCancelId === request._id ? (
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span>Cancel this request?</span>
                          <button
                            type="button"
                            disabled={actionId === request._id}
                            onClick={() => cancelRequest(request)}
                            className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
                          >
                            Confirm cancellation
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId("")}
                            className="rounded-lg border px-3 py-2"
                          >
                            Keep request
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(request._id)}
                          className="rounded-xl border px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel request
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={pagination?.totalPages}
        onPageChange={(nextPage) => {
          setLoading(true);
          setError("");
          setPage(nextPage);
        }}
      />

      {selected && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{selected.requestNumber}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selected.status} · Payment: {selected.paymentStatus}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              Close details
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl bg-slate-50 p-4 text-sm">
              <h3 className="font-semibold">Customer and Operator</h3>
              <p className="mt-2">
                Customer: {selected.customer?.name || "Unavailable"}
                {selected.customer?.email ? ` · ${selected.customer.email}` : ""}
              </p>
              <p className="mt-1">
                Operator: {selected.operator?.name || "Not assigned"}
              </p>
            </article>
            <article className="rounded-xl bg-slate-50 p-4 text-sm">
              <h3 className="font-semibold">Pickup details</h3>
              <p className="mt-2">{selected.pickupAddress}</p>
              <p className="mt-1">
                {selected.areaName} · Preferred{" "}
                {new Date(selected.preferredPickupDate).toLocaleDateString()} ·{" "}
                {selected.preferredTimeSlot}
              </p>
              {selected.scheduledPickupDate && (
                <p className="mt-1">
                  Confirmed{" "}
                  {new Date(selected.scheduledPickupDate).toLocaleDateString()} ·{" "}
                  {selected.scheduledTimeSlot}
                </p>
              )}
            </article>
          </div>

          <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4">
            <h3 className="font-semibold text-green-950">
              Waste, collection, and recycling details
            </h3>
            <div className="mt-3 space-y-3">
              {selected.categories.map((category) => (
                <article
                  key={category.categoryId}
                  className="rounded-lg bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-semibold">{category.categoryName}</h4>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                      {category.processingStatus || "PENDING"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    Estimated: {category.estimatedWeight} kg · Actual:{" "}
                    {category.actualWeight == null
                      ? "Not collected"
                      : `${category.actualWeight} kg`}{" "}
                    · Saved price: ৳{category.unitPrice}/kg
                  </p>
                  {category.recyclableWeight != null ? (
                    <p className="mt-2 text-sm text-slate-700">
                      Recyclable: {category.recyclableWeight} kg ·
                      Non-recyclable: {category.nonRecyclableWeight} kg
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">
                      Recycling split has not been recorded.
                    </p>
                  )}
                  {category.recyclingCenter && (
                    <p className="mt-1 text-sm text-slate-700">
                      Recycling center: {category.recyclingCenter}
                    </p>
                  )}
                  {category.processingNotes && (
                    <p className="mt-1 text-sm text-slate-700">
                      Processing notes: {category.processingNotes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <p className="rounded-xl bg-slate-50 p-4 text-sm">
              Estimated fee: ৳{Number(selected.estimatedFee).toFixed(2)}
              <br />
              Final fee:{" "}
              {selected.finalFee == null
                ? "Pending"
                : `৳${Number(selected.finalFee).toFixed(2)}`}
            </p>
            <p className="rounded-xl bg-slate-50 p-4 text-sm">
              Collection notes:{" "}
              {selected.collectionNotes || "No collection notes added."}
            </p>
          </div>
          {selected.rejectionReason && (
            <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              Rejection: {selected.rejectionReason}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
