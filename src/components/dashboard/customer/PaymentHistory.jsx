"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";
import { getRequestStatusLabel } from "@/components/dashboard/customer/RequestStatusBadge";

export default function PaymentHistory() {
  const [state, setState] = useState({
    loading: true,
    error: "",
    payments: [],
  });
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/payments/my-payments?page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            payments: result.payments || [],
          });
          setPagination(result.pagination || null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message,
            payments: [],
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  if (state.loading) {
    return (
      <div className="space-y-4" aria-label="Loading payment history">
        <div className="h-10 w-56 animate-pulse rounded bg-slate-100" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-40 animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    );
  }
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const viewDetails = async (payment) => {
    try {
      const result = await apiFetch(`/api/payments/${payment._id}`);
      setSelected(result.payment);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Payment History</h1>
      {state.payments.length === 0 ? (
        <p className="mt-6 rounded border border-dashed p-6 text-muted-foreground">
          No payment records yet.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {state.payments.map((payment) => (
            <article key={payment._id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {payment.requestNumber || "Collection request"}
                  </p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    Transaction ID: {payment.transactionId}
                  </p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                  {getRequestStatusLabel(payment.status)}
                </span>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="mt-1 font-semibold">
                    ৳{Number(payment.amount).toFixed(2)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Method</dt>
                  <dd className="mt-1">{payment.method || "Payment gateway"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {payment.paidAt ? "Payment date" : "Attempt date"}
                  </dt>
                  <dd className="mt-1">
                    {new Date(
                      payment.paidAt || payment.createdAt
                    ).toLocaleString()}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => viewDetails(payment)}
                className="mt-3 text-sm text-primary underline"
              >
                View Details
              </button>
            </article>
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={pagination?.totalPages}
        onPageChange={setPage}
      />

      {selected && (
        <section className="mt-8 rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Payment Details</h2>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-sm text-muted-foreground"
            >
              Close
            </button>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd>{selected.transactionId}</dd>
            </div>
            {selected.paymentIntentId && (
              <div>
                <dt className="text-muted-foreground">Payment Intent ID</dt>
                <dd className="break-all">{selected.paymentIntentId}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Amount</dt>
              <dd>
                {selected.currency} {Number(selected.amount).toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment method</dt>
              <dd>{selected.method || "Payment gateway"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">
                {selected.paidAt ? "Payment date" : "Attempt date"}
              </dt>
              <dd>
                {new Date(
                  selected.paidAt || selected.createdAt
                ).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd>{getRequestStatusLabel(selected.status)}</dd>
            </div>
            {selected.request && (
              <div>
                <dt className="text-muted-foreground">Collection request</dt>
                <dd>
                  {selected.request.requestNumber} · {selected.request.status}
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}
    </div>
  );
}
