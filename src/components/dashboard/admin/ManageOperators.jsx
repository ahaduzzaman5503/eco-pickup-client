"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const emptyForm = { name: "", email: "", phone: "", password: "" };

export default function ManageOperators() {
  const [operators, setOperators] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/admin/operators?page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setOperators(result.operators || []);
          setPagination(result.pagination || null);
        }
      })
      .catch((requestError) => {
        if (!cancelled) toast.error(requestError.message);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, page]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      const result = await apiFetch("/api/admin/operators", {
        method: "POST",
        body: form,
      });
      toast.success(result.message || "Operator account created.");
      setForm(emptyForm);
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const toggleActive = async (operator) => {
    try {
      await apiFetch(`/api/admin/operators/${operator.id}`, {
        method: "PATCH",
        body: { active: !operator.active },
      });
      toast.success(operator.active ? "Operator deactivated." : "Operator activated.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const remove = async (operator) => {
    if (!window.confirm(`Delete or deactivate ${operator.name}?`)) return;
    try {
      const result = await apiFetch(`/api/admin/operators/${operator.id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Operator deleted or deactivated.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const resetPassword = async (operator) => {
    const password = window.prompt(
      `Enter a new temporary password for ${operator.name}`
    );
    if (!password) return;
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      toast.error(
        "Temporary password must be 8 characters with uppercase, lowercase and a number"
      );
      return;
    }

    try {
      const result = await apiFetch(`/api/admin/operators/${operator.id}/password`, {
        method: "PATCH",
        body: { password },
      });
      toast.success(result.message || "Operator temporary password reset successfully.");
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const viewDetails = async (operator) => {
    try {
      const result = await apiFetch(`/api/admin/operators/${operator.id}`);
      setSelected(result);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Manage Operators</h1>
      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2">
        {[
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
          ["password", "Temporary password", "password"],
        ].map(([field, label, type]) => (
          <label key={field} className="block">
            {label}
            <input
              type={type}
              className="mt-1 w-full rounded border p-2"
              value={form[field]}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  [field]: event.target.value,
                }))
              }
            />
          </label>
        ))}
        <button type="submit" className="rounded bg-primary px-4 py-2 text-primary-foreground">
          Create Operator
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {operators.map((operator) => (
          <article key={operator.id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{operator.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {operator.email} · {operator.phone || "No phone"} ·{" "}
                  {operator.active ? "Active" : "Inactive"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => viewDetails(operator)}
                  className="rounded border px-3 py-2"
                >
                  Details
                </button>
                <button type="button" onClick={() => toggleActive(operator)} className="rounded border px-3 py-2">
                  {operator.active ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  onClick={() => resetPassword(operator)}
                  className="rounded border px-3 py-2"
                >
                  Reset Password
                </button>
                <button type="button" onClick={() => remove(operator)} className="rounded border px-3 py-2 text-red-600">
                  Delete
                </button>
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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">{selected.operator.name}</h2>
              <p className="text-sm text-muted-foreground">
                {selected.operator.email} · {selected.operator.phone || "No phone"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-sm text-muted-foreground"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Assigned", selected.stats.totalAssigned],
              ["Scheduled", selected.stats.scheduled],
              ["Collected", selected.stats.collected],
              ["Completed", selected.stats.completed],
              ["Weight (kg)", selected.stats.collectedWeight],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-green-50 p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>

          {selected.recentRequests.length > 0 && (
            <div className="mt-5 space-y-2">
              <h3 className="font-semibold">Recent assigned requests</h3>
              {selected.recentRequests.map((request) => (
                <p key={request._id} className="rounded border p-3 text-sm">
                  {request.requestNumber} · {request.status}
                </p>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
