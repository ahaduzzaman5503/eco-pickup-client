"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function PaymentResult({ sessionId }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!sessionId) return undefined;

    let cancelled = false;
    let timer;
    apiFetch(
      `/api/customer/payments/session/${encodeURIComponent(sessionId)}`
    )
      .then((response) => {
        if (!cancelled) {
          setResult(response);
          setError("");
          if (response.payment.status === "PENDING" && refresh < 5) {
            timer = setTimeout(() => {
              setRefresh((current) => current + 1);
            }, 2500);
          }
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [refresh, sessionId]);

  if (!sessionId) {
    return (
      <p
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
      >
        The payment session ID is missing. Check your payment history or open
        the collection request to retry.
      </p>
    );
  }

  const status = result?.payment?.status;
  const paid = status === "PAID";
  const failed = status === "FAILED";

  return (
    <main className="mx-auto max-w-2xl">
      <section
        className={`rounded-3xl border p-6 text-center shadow-sm sm:p-10 ${
          paid
            ? "border-green-200 bg-green-50"
            : failed
              ? "border-red-200 bg-red-50"
              : "border-amber-200 bg-amber-50"
        }`}
      >
        <span
          aria-hidden="true"
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
            paid
              ? "bg-green-700 text-white"
              : failed
                ? "bg-red-600 text-white"
                : "bg-amber-500 text-white"
          }`}
        >
          {paid ? "✓" : failed ? "!" : "…"}
        </span>
        <h1 className="mt-5 text-3xl font-bold text-slate-950">
          {paid
            ? "Payment verified"
            : failed
              ? "Payment not completed"
              : "Confirming your payment"}
        </h1>
        <p className="mt-3 text-slate-700">
          {paid
            ? "Stripe confirmed your payment. Your collection request is now marked as paid."
            : failed
              ? "Stripe did not confirm this payment. Your request is still available for another attempt."
              : "We are checking the payment directly with Stripe. This page will update when verification finishes."}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-white/80 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {!result && !error && (
          <p className="mt-5 text-sm text-slate-600">Checking payment status…</p>
        )}
        {result && (
          <dl className="mx-auto mt-6 grid max-w-md gap-3 rounded-2xl bg-white/80 p-4 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Request number</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {result.request.requestNumber}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Payment status</dt>
              <dd className="mt-1 font-semibold text-slate-950">{status}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {result.payment.currency}{" "}
                {Number(result.payment.amount).toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Request status</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {result.request.status}
              </dd>
            </div>
          </dl>
        )}

        {status === "PENDING" && refresh >= 5 && (
          <button
            type="button"
            onClick={() => setRefresh(0)}
            className="mt-5 rounded-xl border border-amber-700 px-4 py-2.5 font-semibold text-amber-950 hover:bg-amber-100"
          >
            Check status again
          </button>
        )}
        {error && (
          <button
            type="button"
            onClick={() => setRefresh((current) => current + 1)}
            className="mt-5 rounded-xl border border-amber-700 px-4 py-2.5 font-semibold text-amber-950 hover:bg-amber-100"
          >
            Retry verification
          </button>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {result?.request?._id && (
            <Link
              href={`/dashboard/requests/${result.request._id}`}
              className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900"
            >
              View collection request
            </Link>
          )}
          <Link
            href="/dashboard/payments"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            View payment history
          </Link>
        </div>
      </section>
    </main>
  );
}
