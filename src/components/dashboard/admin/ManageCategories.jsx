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
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/admin/categories?page=${page}`)
      .then((result) => {
        if (!cancelled) {
          setCategories(result.categories || []);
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
      const body = {
        ...form,
        pricePerKg: Number(form.pricePerKg),
        acceptedWasteExamples: form.acceptedWasteExamples
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };
      if (imageFile) {
        body.image = await uploadImage(imageFile);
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
      setPage(1);
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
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
      setAttempt((value) => value + 1);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Manage Waste Categories</h1>
      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2">
        {        [
          ["name", "Category name", "text"],
          ["pricePerKg", "Price per kg", "number"],
          ["acceptedWasteExamples", "Accepted examples (comma separated)", "text"],
        ].map(([field, label, type]) => (
          <label key={field} className="block">
            {label}
            <input
              type={type}
              className="mt-1 w-full rounded border p-2"
              required={field === "acceptedWasteExamples"}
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
            className="mt-1 w-full rounded border p-2"
            onChange={(event) =>
              setImageFile(event.target.files?.[0] || null)
            }
          />
          {form.image && !imageFile && (
            <p className="mt-1 text-xs text-muted-foreground">
              Current category image is saved.
            </p>
          )}
        </label>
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
          {editingId ? "Update Category" : "Create Category"}
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {categories.map((category) => (
          <article key={category._id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold">{category.name}</h2>
                <p className="text-sm text-muted-foreground">
                  ৳{category.pricePerKg}/kg · {category.active ? "Active" : "Inactive"}
                </p>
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
        onPageChange={setPage}
      />
    </div>
  );
}
