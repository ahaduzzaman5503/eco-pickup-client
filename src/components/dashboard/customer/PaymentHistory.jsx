"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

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
    apiFetch(`/api/customer/payments?page=${page}`)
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

  if (state.loading) return <p>Loading payments...</p>;
  if (state.error) return <p className="text-red-600">{state.error}</p>;

  const viewDetails = async (payment) => {
    try {
      const result = await apiFetch(`/api/customer/payments/${payment._id}`);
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
              <p className="font-semibold">{payment.transactionId}</p>
              <p className="text-sm text-muted-foreground">
                ৳{payment.amount} · {payment.method || "Payment gateway"} ·{" "}
                {payment.status}
              </p>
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
            <div>
              <dt className="text-muted-foreground">Amount</dt>
              <dd>
                {selected.currency} {selected.amount}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment date</dt>
              <dd>{new Date(selected.createdAt).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd>{selected.status}</dd>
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
