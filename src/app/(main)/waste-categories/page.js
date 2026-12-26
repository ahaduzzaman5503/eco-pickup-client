import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  CheckCircle2,
  Leaf,
  Recycle,
  Scale,
  Sparkles,
} from "lucide-react";
import DynamicCategories from "@/components/public/DynamicCategories";

const guidance = [
  {
    icon: CheckCircle2,
    title: "Choose your categories",
    text: "Select one or more active categories for a single pickup request.",
  },
  {
    icon: Scale,
    title: "Add estimated weight",
    text: "Enter your best estimate. The Operator records actual collected weight.",
  },
  {
    icon: BadgeDollarSign,
    title: "Review the price",
    text: "Estimated fees use the current Admin-defined price per kilogram.",
  },
];

export default function WasteCategoriesPage() {
  return (
    <main className="overflow-hidden">
      <section className="relative bg-green-950 text-white">
        <div className="absolute -right-24 -top-28 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_.72fr] lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
              <Sparkles className="h-4 w-4" />
              Waste category explorer
            </span>
            <h1 className="mt-7 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
              Know what can be collected—and how it is priced.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-emerald-100/75">
              Browse active categories, accepted waste examples, and current
              collection prices. Every category is managed by Admin and loaded
              directly from MongoDB.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#category-list"
                className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-1 hover:bg-lime-200"
              >
                Browse Categories
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Request a Pickup
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-8 rounded-full bg-emerald-400/15 blur-3xl" />
            <div className="relative w-full max-w-sm rounded-[36px] border border-white/10 bg-white/[0.07] p-6 backdrop-blur">
              <div className="rounded-[28px] bg-gradient-to-br from-lime-300 via-emerald-300 to-emerald-600 p-7 text-green-950">
                <Recycle className="h-12 w-12" />
                <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em]">
                  Active categories
                </p>
                <p className="mt-3 text-3xl font-black leading-tight">
                  Sorted for smarter collection.
                </p>
                <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/30 p-3">
                  <Leaf className="h-5 w-5" />
                  <p className="text-sm font-bold">
                    Updated by Admin in the database
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Before you request
            </p>
            <h2 className="mt-3 text-3xl font-black text-green-950 sm:text-4xl">
              Three simple steps to prepare your pickup.
            </h2>
          </div>
          <p className="text-green-950/60 lg:justify-self-end">
            The estimated weight is for planning and initial pricing. The Operator
            records the actual collected weight after pickup.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {guidance.map(({ icon: Icon, title, text }, index) => (
            <article
              key={title}
              className="rounded-3xl border border-green-950/10 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-500 text-green-950">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-3xl font-black text-emerald-100">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-green-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-green-950/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="category-list" className="bg-[#edf7ef] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Live category list
              </p>
              <h2 className="mt-3 text-3xl font-black text-green-950 sm:text-4xl">
                Active waste categories
              </h2>
              <p className="mt-3 max-w-2xl text-green-950/60">
                Browse accepted examples and current price per kilogram. Inactive
                categories are hidden from new requests.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-green-950/10 bg-white px-4 py-2 text-xs font-bold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Loaded from MongoDB
            </div>
          </div>

          <div className="mt-10">
            <DynamicCategories />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-green-950 via-green-900 to-emerald-700 px-6 py-12 text-white sm:px-10 lg:px-14">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime-300/15 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-lime-300">
                <Recycle className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.16em]">
                  Ready for collection?
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-black sm:text-4xl">
                Choose your categories and submit a pickup request.
              </h2>
              <p className="mt-4 max-w-2xl text-emerald-100/70">
                Login as a Customer to select multiple categories, enter estimated
                weights, and review your collection fee.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-300 px-6 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-1 hover:bg-lime-200"
            >
              Login to Request Pickup
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
