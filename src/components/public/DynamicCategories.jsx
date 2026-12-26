"use client";

import { useEffect, useState } from "react";
import { CircleAlert, Recycle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import CategoryCard from "@/components/public/CategoryCard";

export default function DynamicCategories({ endpoint = "/api/categories" }) {
  const [state, setState] = useState({
    loading: true,
    error: "",
    categories: [],
  });

  useEffect(() => {
    let cancelled = false;

    apiFetch(endpoint, { auth: false })
      .then((result) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            categories: result.categories || result.services || [],
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message || "Could not load waste categories",
            categories: [],
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  if (state.loading) {
    return (
      <div
        aria-label="Loading collection services"
        aria-live="polite"
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="animate-pulse overflow-hidden rounded-3xl border border-green-950/10 bg-white"
          >
            <div className="aspect-[16/9] bg-green-100" />
            <div className="space-y-3 p-6">
              <div className="h-5 w-2/3 rounded bg-green-100" />
              <div className="h-4 w-full rounded bg-green-50" />
              <div className="h-4 w-4/5 rounded bg-green-50" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (state.error) {
    return (
      <div
        role="alert"
        className="flex gap-4 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900"
      >
        <CircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <h3 className="font-bold">Services couldn’t be loaded</h3>
          <p className="mt-1 text-sm leading-6">{state.error}</p>
        </div>
      </div>
    );
  }
  if (state.categories.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-3xl border border-dashed border-emerald-200 bg-gradient-to-br from-white to-green-50 px-6 py-10 text-center sm:flex-row sm:text-left">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
          <Recycle aria-hidden="true" className="h-8 w-8" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            New services coming soon
          </p>
          <h3 className="mt-2 text-xl font-bold text-green-950">
            No collection categories are active right now.
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-green-950/65">
            Available services update when EcoPickup activates waste categories.
            Please check back soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {state.categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}
