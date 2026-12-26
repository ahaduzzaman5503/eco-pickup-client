"use client";

import { useState } from "react";
import { ArrowRight, BadgeDollarSign, Leaf } from "lucide-react";

export default function CategoryCard({ category }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <article
        id={category.id}
        className="group overflow-hidden rounded-3xl border border-green-950/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-green-950/10"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-green-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={category.image}
            alt={category.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-green-950/50 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-950 backdrop-blur">
            <Leaf className="h-3 w-3 text-emerald-700" />
            Active service
          </span>
        </div>
        <div className="p-6">
          <h3 className="text-xl font-black text-green-950">{category.name}</h3>
          <p className="mt-2 text-sm leading-6 text-green-950/60">
            {category.description}
          </p>
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-green-950/50">
              Accepted waste
            </p>
            {category.acceptedWasteExamples?.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {category.acceptedWasteExamples.map((item, index) => (
                  <li
                    key={`${category.id}-${index}-${item}`}
                    className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-950/70"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-5 text-green-950/55">
                No accepted examples have been added yet.
              </p>
            )}
          </div>
          {category.pricePerKg !== undefined && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
              <BadgeDollarSign className="h-4 w-4" />
              ৳{category.pricePerKg} / kg
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-5 flex items-center gap-2 text-sm font-bold text-emerald-700 transition group-hover:text-green-950"
          >
            Learn More
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </button>
        </div>
      </article>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`category-title-${category.id}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-green-950/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white shadow-2xl">
            <div className="relative aspect-[16/7] overflow-hidden rounded-t-[28px] bg-green-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-green-950/70 via-green-950/10 to-transparent" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-2 text-sm font-bold text-green-950"
              >
                Close
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Waste category details
              </p>
              <h2
                id={`category-title-${category.id}`}
                className="mt-2 text-3xl font-black text-green-950"
              >
                {category.name}
              </h2>
              <p className="mt-4 leading-7 text-green-950/65">
                {category.description}
              </p>

              <div className="mt-6 rounded-2xl bg-green-50 p-5">
                <h3 className="font-bold text-green-950">Accepted waste examples</h3>
                {category.acceptedWasteExamples?.length > 0 ? (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {category.acceptedWasteExamples.map((item, index) => (
                      <li
                        key={`${category.id}-${index}-${item}`}
                        className="flex items-center gap-2 text-sm text-green-950/70"
                      >
                        <Leaf className="h-4 w-4 text-emerald-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-green-950/60">
                    No accepted examples have been added yet.
                  </p>
                )}
              </div>

              {category.pricePerKg !== undefined && (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                  <BadgeDollarSign className="h-6 w-6 text-emerald-700" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Collection price
                    </p>
                    <p className="text-xl font-black text-green-950">
                      ৳{category.pricePerKg} per kilogram
                    </p>
                  </div>
                </div>
              )}

              <a
                href="/login"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-950 px-5 py-3 text-sm font-bold text-white"
              >
                Request Pickup
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
