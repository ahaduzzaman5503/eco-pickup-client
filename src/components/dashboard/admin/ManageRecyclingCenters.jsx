"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";

const emptyForm = { name: "", city: "", address: "", active: true };

export default function ManageRecyclingCenters() {
  const [centers, setCenters] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [sort, setSort] = useState("name_asc");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), sort });
    if (search.trim()) params.set("search", search.trim());
    if (active) params.set("active", active);
    apiFetch(`/api/admin/recycling-centers?${params}`)
      .then((result) => {
        if (!cancelled) {
          setCenters(result.centers || []);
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
      setListLoading(true);
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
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
      setListLoading(true);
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
              required={field !== "address"}
              minLength={field !== "address" ? 2 : undefined}
              maxLength={field === "address" ? 300 : 100}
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
          disabled={saving}
          className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : editingId
              ? "Update Center"
              : "Create Center"}
        </button>
      </form>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <input
          aria-label="Search recycling centers"
          maxLength={100}
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          placeholder="Search center name or city"
          value={search}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setSearch(event.target.value);
          }}
        />
        <select
          aria-label="Filter recycling centers by status"
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          value={active}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setActive(event.target.value);
          }}
        >
          <option value="">All center statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <select
          aria-label="Sort recycling centers"
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          value={sort}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setSort(event.target.value);
          }}
        >
          <option value="name_asc">Name: A–Z</option>
          <option value="name_desc">Name: Z–A</option>
          <option value="city_asc">City: A–Z</option>
          <option value="city_desc">City: Z–A</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>
      <div className="mt-4 space-y-3">
        {listLoading ? (
          <div className="space-y-3" aria-label="Loading recycling centers">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-24 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : listError ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
            {listError}
          </p>
        ) : centers.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
            No recycling centers found.
          </p>
        ) : centers.map((center) => (
          <article key={center._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{center.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {center.city} · {center.active ? "Active" : "Inactive"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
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
        onPageChange={(nextPage) => {
          setListLoading(true);
          setPage(nextPage);
        }}
      />
    </div>
  );
}
