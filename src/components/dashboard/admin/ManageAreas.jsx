"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const emptyForm = { name: "", city: "", description: "", active: true };

export default function ManageAreas() {
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/admin/areas?page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setAreas(result.areas || []);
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
      await apiFetch(
        editingId ? `/api/admin/areas/${editingId}` : "/api/admin/areas",
        {
          method: editingId ? "PATCH" : "POST",
          body: form,
        }
      );
      toast.success(editingId ? "Area updated successfully." : "Area created successfully.");
      setForm(emptyForm);
      setEditingId("");
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const edit = (area) => {
    setEditingId(area._id);
    setForm({
      name: area.name,
      city: area.city,
      description: area.description || "",
      active: area.active,
    });
  };

  const remove = async (area) => {
    if (!window.confirm(`Delete or deactivate ${area.name}?`)) return;
    try {
      const result = await apiFetch(`/api/admin/areas/${area._id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Area deleted or deactivated.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-r from-green-950 to-emerald-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-100">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-bold">Manage Service Areas</h1>
        <p className="mt-2 text-green-50">
          Define where customers can request collection and keep area availability current.
        </p>
      </section>
      <form
        onSubmit={submit}
        className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 sm:p-6"
      >
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold">
            {editingId ? "Update Service Area" : "Create Service Area"}
          </h2>
        </div>
        {[
          ["name", "Area name"],
          ["city", "City or district"],
        ].map(([field, label]) => (
          <label key={field} className="block">
            {label}
            <input
              required
              minLength={2}
              maxLength={100}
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
        <label className="block md:col-span-2">
          Description
          <textarea
            required
            minLength={5}
            maxLength={1000}
            className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                active: event.target.checked,
              }))
            }
          />
          <span className="ml-2">Active</span>
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900"
          >
            {editingId ? "Save Area Changes" : "Create Service Area"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setForm(emptyForm);
                setEditingId("");
              }}
              className="rounded-xl border px-5 py-3 font-semibold"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 space-y-4">
        {areas.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            No service areas yet. Create an active area to accept customer pickup requests.
          </p>
        ) : areas.map((area) => (
          <article
            key={area._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{area.name}</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      area.active
                        ? "bg-green-50 text-green-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {area.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{area.city}</p>
                {area.description && (
                  <p className="mt-2 text-sm text-slate-700">
                    {area.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => edit(area)} className="rounded border px-3 py-2">
                  Edit
                </button>
                <button type="button" onClick={() => remove(area)} className="rounded border px-3 py-2 text-red-600">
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
    </div>
  );
}
