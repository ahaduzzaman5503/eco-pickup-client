"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body>
        <main className="p-8 text-center">
          <h1 className="text-3xl font-bold">EcoPickup is temporarily unavailable</h1>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded bg-primary px-4 py-2 text-primary-foreground"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
