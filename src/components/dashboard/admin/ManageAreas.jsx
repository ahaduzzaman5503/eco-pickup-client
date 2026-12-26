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
      <h1 className="text-3xl font-bold">Manage Service Areas</h1>
      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2">
        {[
          ["name", "Area name"],
          ["city", "City or district"],
        ].map(([field, label]) => (
          <label key={field} className="block">
            {label}
            <input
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
        <label className="block md:col-span-2">
          Description
          <textarea
            className="mt-1 w-full rounded border p-2"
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
        <button type="submit" className="rounded bg-primary px-4 py-2 text-primary-foreground">
          {editingId ? "Update Area" : "Create Area"}
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {areas.map((area) => (
          <article key={area._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{area.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {area.city} · {area.active ? "Active" : "Inactive"}
                </p>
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
