"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const emptyForm = { name: "", email: "", phone: "", password: "" };

export default function ManageOperators() {
  const [operators, setOperators] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [sort, setSort] = useState("newest");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), sort });
    if (search.trim()) params.set("search", search.trim());
    if (active) params.set("active", active);
    apiFetch(`/api/admin/operators?${params}`)
      .then((result) => {
        if (!cancelled) {
          setOperators(result.operators || []);
          setPagination(result.pagination || null);
          setListError("");
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setListError(requestError.message);
          toast.error(requestError.message);
        }
      })
      .finally(() => {
        if (!cancelled) setListLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active, attempt, page, search, sort]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await apiFetch(
        editingId ? `/api/admin/operators/${editingId}` : "/api/admin/operators",
        {
          method: editingId ? "PATCH" : "POST",
          body: editingId
            ? { name: form.name, email: form.email, phone: form.phone }
            : form,
        }
      );
      toast.success(
        result.message ||
          (editingId ? "Operator information updated." : "Operator account created.")
      );
      setForm(emptyForm);
      setEditingId("");
      setListLoading(true);
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (operator) => {
    setEditingId(operator.id);
    setForm({
      name: operator.name || "",
      email: operator.email || "",
      phone: operator.phone || "",
      password: "",
    });
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(emptyForm);
  };

  const toggleActive = async (operator) => {
    try {
      await apiFetch(`/api/admin/operators/${operator.id}`, {
        method: "PATCH",
        body: { active: !operator.active },
      });
      toast.success(operator.active ? "Operator deactivated." : "Operator activated.");
      setListLoading(true);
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
      setListLoading(true);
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

  const viewDetails = async (operator, requestPage = 1) => {
    setDetailsLoading(true);
    try {
      const result = await apiFetch(
        `/api/admin/operators/${operator.id}?page=${requestPage}`
      );
      setSelected(result);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-r from-green-950 to-emerald-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-100">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-bold">Manage Operators</h1>
        <p className="mt-2 text-green-50">
          Create accounts, maintain operator details, and review assigned work.
        </p>
      </section>
      <form
        onSubmit={submit}
        className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 sm:p-6"
      >
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold">
            {editingId ? "Update Operator Information" : "Create Operator Account"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {editingId
              ? "Update the operator's name, email, or phone number."
              : "The operator will sign in with the temporary password and can change it later."}
          </p>
        </div>
        {[
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
          ...(!editingId
            ? [["password", "Temporary password", "password"]]
            : []),
        ].map(([field, label, type]) => (
          <label key={field} className="block">
            {label}
            <input
              type={type}
              required
              minLength={
                field === "name" ? 2 : field === "password" ? 8 : undefined
              }
              pattern={
                field === "password"
                  ? "(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,}"
                  : undefined
              }
              title={
                field === "password"
                  ? "Use at least 8 characters with uppercase, lowercase, and a number."
                  : undefined
              }
              autoComplete={
                field === "password"
                  ? "new-password"
                  : field === "email"
                    ? "email"
                    : field === "name"
                      ? "name"
                      : "tel"
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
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
        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save Operator Changes"
                : "Create Operator"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <input
          aria-label="Search operators"
          maxLength={100}
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          placeholder="Search name or email"
          value={search}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setSearch(event.target.value);
          }}
        />
        <select
          aria-label="Filter operators by status"
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          value={active}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setActive(event.target.value);
          }}
        >
          <option value="">All operator statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <select
          aria-label="Sort operators"
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          value={sort}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setSort(event.target.value);
          }}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name_asc">Name: A–Z</option>
          <option value="name_desc">Name: Z–A</option>
        </select>
      </div>
      <div className="mt-4 space-y-3">
        {listLoading ? (
          <div className="space-y-3" aria-label="Loading operators">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : listError ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
            {listError}
          </p>
        ) : operators.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            No Operators found. Create an Operator account to assign collection work.
          </p>
        ) : operators.map((operator) => (
          <article
            key={operator.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{operator.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {operator.email} · {operator.phone || "No phone"}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    operator.active
                      ? "bg-green-50 text-green-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {operator.active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => viewDetails(operator)}
                  className="rounded border px-3 py-2"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => edit(operator)}
                  className="rounded border px-3 py-2"
                >
                  Edit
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
        onPageChange={(nextPage) => {
          setListLoading(true);
          setPage(nextPage);
        }}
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

          <div className="mt-5">
            <h3 className="font-semibold">Assigned collection requests</h3>
            {detailsLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Loading assigned requests...
              </p>
            ) : selected.assignedRequests.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                This Operator has no assigned requests.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {selected.assignedRequests.map((request) => (
                  <article
                    key={request._id}
                    className="rounded-xl border p-3 text-sm"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-semibold">
                        {request.requestNumber}
                      </span>
                      <span>{request.status}</span>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {request.pickupAddress} · Preferred{" "}
                      {new Date(
                        request.preferredPickupDate
                      ).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            )}
            <Pagination
              page={selected.pagination?.page || 1}
              totalPages={selected.pagination?.totalPages}
              onPageChange={(nextPage) =>
                viewDetails(selected.operator, nextPage)
              }
            />
          </div>
        </section>
      )}
    </div>
  );
}
