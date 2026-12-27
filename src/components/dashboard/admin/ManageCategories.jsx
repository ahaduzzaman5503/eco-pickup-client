"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import Pagination from "@/components/shared/Pagination";
import { uploadImage } from "@/lib/upload";

const emptyForm = {
  name: "",
  description: "",
  image: "",
  pricePerKg: "",
  acceptedWasteExamples: "",
  active: true,
};

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [sort, setSort] = useState("newest");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), sort });
    if (search.trim()) params.set("search", search.trim());
    if (active) params.set("active", active);
    apiFetch(`/api/admin/categories?${params}`)
      .then((result) => {
        if (!cancelled) {
          setCategories(result.categories || []);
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
      const body = {
        ...form,
        pricePerKg: Number(form.pricePerKg),
        acceptedWasteExamples: form.acceptedWasteExamples
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };
      if (imageFile) {
        setUploadingImage(true);
        try {
          body.image = await uploadImage(imageFile);
        } finally {
          setUploadingImage(false);
        }
      }
      await apiFetch(
        editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
        {
          method: editingId ? "PATCH" : "POST",
          body,
        }
      );
      toast.success(editingId ? "Category updated successfully." : "Category created successfully.");
      setForm(emptyForm);
      setEditingId("");
      setImageFile(null);
      setListLoading(true);
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
      pricePerKg: String(category.pricePerKg),
      acceptedWasteExamples: (category.acceptedWasteExamples || []).join(", "),
      active: category.active,
    });
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete or deactivate ${category.name}?`)) return;
    try {
      const result = await apiFetch(`/api/admin/categories/${category._id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Category deleted or deactivated.");
      setListLoading(true);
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
        <h1 className="mt-2 text-3xl font-bold">Manage Waste Categories</h1>
        <p className="mt-2 text-green-50">
          Keep collection options, accepted materials, and per-kilogram prices up to date.
        </p>
      </section>
      <form
        onSubmit={submit}
        className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 sm:p-6"
      >
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold">
            {editingId ? "Update Category" : "Create Category"}
          </h2>
        </div>
        {[
          ["name", "Category name", "text"],
          ["pricePerKg", "Price per kg", "number"],
          ["acceptedWasteExamples", "Accepted examples (comma separated)", "text"],
        ].map(([field, label, type]) => (
          <label key={field} className="block">
            {label}
            <input
              type={type}
              min={field === "pricePerKg" ? "0" : undefined}
              step={field === "pricePerKg" ? "0.01" : undefined}
              minLength={field === "name" ? 2 : undefined}
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
              required
              value={form[field]}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  [field]: event.target.value,
                }))
              }
            />
            {field === "acceptedWasteExamples" && (
              <span className="mt-1 block text-xs text-muted-foreground">
                Enter at least one example; separate multiple examples with commas.
              </span>
            )}
          </label>
        ))}
        <label className="block">
          Category image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={saving}
            required={!form.image && !imageFile}
            className="mt-1.5 w-full rounded-xl border border-slate-200 p-3"
            onChange={(event) =>
              setImageFile(event.target.files?.[0] || null)
            }
          />
          {form.image && !imageFile && (
            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.image}
                alt={`${form.name || "Category"} image`}
                className="h-12 w-12 rounded-lg object-cover"
              />
              <span>Current category image is saved. Choose a file to replace it.</span>
            </div>
          )}
          {imageFile && (
            <p className="mt-1 text-xs text-muted-foreground">
              Selected image: {imageFile.name}
            </p>
          )}
        </label>
        <label className="block md:col-span-2">
          Description
          <textarea
            required
            minLength={10}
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
            disabled={saving}
            className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {saving
              ? uploadingImage
                ? "Uploading image..."
                : "Saving..."
              : editingId
                ? "Save Category Changes"
                : "Create Category"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setForm(emptyForm);
                setEditingId("");
                setImageFile(null);
              }}
              className="rounded-xl border px-5 py-3 font-semibold"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <input
          aria-label="Search categories"
          maxLength={100}
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          placeholder="Search category name"
          value={search}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setSearch(event.target.value);
          }}
        />
        <select
          aria-label="Filter categories by status"
          className="w-full rounded-xl border border-slate-200 bg-white p-3"
          value={active}
          onChange={(event) => {
            setListLoading(true);
            setListError("");
            setPage(1);
            setActive(event.target.value);
          }}
        >
          <option value="">All category statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <select
          aria-label="Sort categories"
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
          <option value="price_low">Price: low to high</option>
          <option value="price_high">Price: high to low</option>
        </select>
      </div>
      <div className="mt-4 space-y-4">
        {listLoading ? (
          <div className="space-y-3" aria-label="Loading waste categories">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : listError ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
            {listError}
          </p>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            No waste categories yet. Create one above to make it available for
            collection requests.
          </p>
        ) : categories.map((category) => (
          <article
            key={category._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div className="flex min-w-0 items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{category.name}</h2>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        category.active
                          ? "bg-green-50 text-green-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {category.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-green-900">
                    ৳{Number(category.pricePerKg).toFixed(2)} per kg
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {category.description}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    Accepted examples:{" "}
                    {(category.acceptedWasteExamples || []).join(", ") ||
                      "Not recorded"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => edit(category)} className="rounded border px-3 py-2">
                  Edit
                </button>
                <button type="button" onClick={() => remove(category)} className="rounded border text-red-600 px-3 py-2">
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
