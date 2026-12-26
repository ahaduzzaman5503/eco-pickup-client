"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

const timeline = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function RequestDetails() {
  const params = useParams();
  const [state, setState] = useState({
    loading: true,
    error: "",
    request: null,
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/customer/requests/${params.id}`)
      .then((result) => {
        if (!cancelled) {
          setState({ loading: false, error: "", request: result.request });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({ loading: false, error: error.message, request: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (state.loading) return <p>Loading request...</p>;
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const request = state.request;
  const currentIndex = timeline.indexOf(request.status);

  const payNow = async () => {
    try {
      const result = await apiFetch("/api/customer/payments/create-session", {
        method: "POST",
        body: { requestId: request._id },
      });
      window.location.assign(result.url);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{request.requestNumber}</h1>
        <p className="mt-1 text-muted-foreground">
          Status: {request.status} · Payment: {request.paymentStatus}
        </p>
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Status Timeline</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {timeline.map((status, index) => (
            <div
              key={status}
              className={`rounded p-3 text-center text-xs ${
                index <= currentIndex
                  ? "bg-green-700 text-white"
                  : "bg-green-100 text-muted-foreground"
              }`}
            >
              {status}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Pickup Information</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-muted-foreground">Address</dt>
              <dd>{request.pickupAddress}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Area</dt>
              <dd>{request.areaName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Preferred date</dt>
              <dd>{new Date(request.preferredPickupDate).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Preferred time</dt>
              <dd>{request.preferredTimeSlot}</dd>
            </div>
            {request.scheduledPickupDate && (
              <div>
                <dt className="text-muted-foreground">Scheduled pickup</dt>
                <dd>
                  {new Date(request.scheduledPickupDate).toLocaleDateString()} ·{" "}
                  {request.scheduledTimeSlot}
                </dd>
              </div>
            )}
            {request.operator && (
              <div>
                <dt className="text-muted-foreground">Assigned operator</dt>
                <dd>
                  {request.operator.name}
                  {request.operator.phone ? ` · ${request.operator.phone}` : ""}
                </dd>
              </div>
            )}
          </dl>
        </article>

        <article className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Fees</h2>
          <p className="mt-3">Estimated fee: ৳{request.estimatedFee}</p>
          <p>Final fee: {request.finalFee == null ? "Pending" : `৳${request.finalFee}`}</p>
          {request.status === "AWAITING_PAYMENT" && (
            <button
              type="button"
              onClick={payNow}
              className="mt-4 rounded bg-primary px-4 py-2 text-primary-foreground"
            >
              Pay Now
            </button>
          )}
        </article>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Waste Categories</h2>
        <div className="mt-4 space-y-3">
          {request.categories.map((category) => (
            <article key={category.categoryId} className="rounded border p-4">
              <h3 className="font-semibold">{category.categoryName}</h3>
              <p className="text-sm text-muted-foreground">
                Estimated: {category.estimatedWeight} kg · Actual:{" "}
                {category.actualWeight ?? "Pending"} kg · Price: ৳
                {category.unitPrice}/kg
              </p>
              {category.recyclableWeight != null && (
                <p className="mt-2 text-sm">
                  Recyclable: {category.recyclableWeight} kg · Non-recyclable:{" "}
                  {category.nonRecyclableWeight} kg
                </p>
              )}
              {category.recyclingCenter && (
                <p className="mt-2 text-sm">
                  Recycling center: {category.recyclingCenter}
                </p>
              )}
              {category.processingNotes && (
                <p className="mt-1 text-sm">
                  Processing notes: {category.processingNotes}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {(request.collectionNotes || request.collectionProofImage) && (
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Collection Notes</h2>
          {request.collectionNotes && (
            <p className="mt-3">{request.collectionNotes}</p>
          )}
          {request.collectionProofImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={request.collectionProofImage}
              alt="Collection proof"
              className="mt-4 max-h-80 rounded border object-contain"
            />
          )}
        </section>
      )}

      {request.rejectionReason && (
        <p className="rounded border border-red-300 bg-red-50 p-4 text-red-700">
          Rejection reason: {request.rejectionReason}
        </p>
      )}
    </div>
  );
}
