"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import RequestStatusBadge, {
  getRequestStatusLabel,
} from "@/components/dashboard/customer/RequestStatusBadge";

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
  const [paying, setPaying] = useState(false);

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

  if (state.loading) {
    return (
      <div className="space-y-4" aria-label="Loading collection request">
        <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const request = state.request;
  const currentIndex = timeline.indexOf(request.status);
  const isTerminal = ["REJECTED", "CANCELLED"].includes(request.status);

  const payNow = async () => {
    if (paying) return;
    setPaying(true);
    try {
      const result = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: { requestId: request._id },
      });
      window.location.assign(result.url);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{request.requestNumber}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <RequestStatusBadge status={request.status} />
          <span className="text-muted-foreground">
            Payment: {getRequestStatusLabel(request.paymentStatus)}
          </span>
        </p>
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Status Timeline</h2>
        {isTerminal ? (
          <div
            role="status"
            className={`mt-4 rounded-xl border p-4 ${
              request.status === "REJECTED"
                ? "border-red-200 bg-red-50"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <RequestStatusBadge status={request.status} />
            <p className="mt-2 text-sm text-muted-foreground">
              This request ended before collection could be completed.
            </p>
          </div>
        ) : (
          <ol className="mt-4 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {timeline.map((status, index) => (
              <li
                key={status}
                aria-current={index === currentIndex ? "step" : undefined}
                className={`rounded p-3 text-center text-xs ${
                  index <= currentIndex
                    ? "bg-green-700 text-white"
                    : "bg-green-100 text-muted-foreground"
                }`}
              >
                {getRequestStatusLabel(status)}
              </li>
            ))}
          </ol>
        )}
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
            {request.instructions && (
              <div>
                <dt className="text-muted-foreground">Additional instructions</dt>
                <dd>{request.instructions}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Scheduled pickup</dt>
              <dd>
                {request.scheduledPickupDate
                  ? `${new Date(
                      request.scheduledPickupDate
                    ).toLocaleDateString()} · ${request.scheduledTimeSlot || ""}`
                  : "Not scheduled yet"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Assigned operator</dt>
              <dd>
                {request.operator
                  ? `${request.operator.name}${
                      request.operator.phone
                        ? ` · ${request.operator.phone}`
                        : ""
                    }`
                  : "Not assigned yet"}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Fees</h2>
          <p className="mt-3">
            Estimated fee: ৳{Number(request.estimatedFee).toFixed(2)}
          </p>
          <p>
            Final fee:{" "}
            {request.finalFee == null
              ? "Pending"
              : `৳${Number(request.finalFee).toFixed(2)}`}
          </p>
          {request.status === "AWAITING_PAYMENT" && (
            <button
              type="button"
              disabled={paying}
              onClick={payNow}
              className="mt-4 inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paying && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {paying ? "Preparing secure payment..." : "Pay Now"}
            </button>
          )}
        </article>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Waste and Recycling Summary</h2>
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
              {category.recyclableWeight == null && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Recycling breakdown: Pending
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

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Collection Notes</h2>
        {request.collectionNotes ? (
          <p className="mt-3">{request.collectionNotes}</p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Collection notes will appear here after pickup.
          </p>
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

      {request.rejectionReason && (
        <p className="rounded border border-red-300 bg-red-50 p-4 text-red-700">
          Rejection reason: {request.rejectionReason}
        </p>
      )}
    </div>
  );
}
