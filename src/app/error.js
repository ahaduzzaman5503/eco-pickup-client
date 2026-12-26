"use client";

export default function ErrorPage({ reset }) {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-muted-foreground">
        EcoPickup encountered an unexpected error.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded bg-primary px-4 py-2 text-primary-foreground"
      >
        Try again
      </button>
    </main>
  );
}
