"use client";

import { useEffect, useState } from "react";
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
    return <p className="text-muted-foreground">Loading waste categories...</p>;
  }
  if (state.error) {
    return <p className="text-red-600">{state.error}</p>;
  }
  if (state.categories.length === 0) {
    return (
      <p className="rounded border border-dashed p-6 text-muted-foreground">
        No active waste categories are available yet.
      </p>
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
