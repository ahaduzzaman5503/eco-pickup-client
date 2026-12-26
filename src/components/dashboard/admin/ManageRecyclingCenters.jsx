"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const emptyForm = { name: "", city: "", address: "", active: true };

export default function ManageRecyclingCenters() {
  const [centers, setCenters] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/admin/recycling-centers?page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setCenters(result.centers || []);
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
        editingId
          ? `/api/admin/recycling-centers/${editingId}`
          : "/api/admin/recycling-centers",
        {
          method: editingId ? "PATCH" : "POST",
          body: form,
        }
      );
      toast.success(
        editingId ? "Recycling center updated successfully." : "Recycling center created successfully."
      );
      setForm(emptyForm);
      setEditingId("");
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const edit = (center) => {
    setEditingId(center._id);
    setForm({
      name: center.name,
      city: center.city,
      address: center.address || "",
      active: center.active,
    });
  };

  const remove = async (center) => {
    if (!window.confirm(`Delete or deactivate ${center.name}?`)) return;
    try {
      const result = await apiFetch(`/api/admin/recycling-centers/${center._id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Recycling center deleted or deactivated.");
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Manage Recycling Centers</h1>
      <form
        onSubmit={submit}
        className="mt-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2"
      >
        {[
          ["name", "Center name"],
          ["city", "City"],
          ["address", "Address"],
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
        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-primary-foreground"
        >
          {editingId ? "Update Center" : "Create Center"}
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {centers.map((center) => (
          <article key={center._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{center.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {center.city} · {center.active ? "Active" : "Inactive"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => edit(center)}
                  className="rounded border px-3 py-2"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(center)}
                  className="rounded border px-3 py-2 text-red-600"
                >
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
