import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";

const values = [
  {
    icon: Recycle,
    title: "Responsible recycling",
    text: "We make recyclable and non-recyclable waste visible, measurable, and easier to manage.",
  },
  {
    icon: ShieldCheck,
    title: "Clear accountability",
    text: "Every request follows a transparent workflow from submission to final processing.",
  },
  {
    icon: Users,
    title: "Built for every user",
    text: "Customers, Operators, and Admins each receive a focused workspace for their role.",
  },
];

const steps = [
  ["01", "Request", "Choose waste categories, quantities, and a convenient pickup time."],
  ["02", "Approve", "Admin reviews the request and assigns an active Operator."],
  ["03", "Collect", "The Operator confirms pickup, records actual weights, and calculates fees."],
  ["04", "Recycle", "Collected waste is sorted, processed, and recorded for complete visibility."],
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden">
      <section className="relative bg-green-950 text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
              <Sparkles className="h-4 w-4" />
              About EcoPickup
            </span>
            <h1 className="mt-7 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
              Making waste collection simpler, clearer, and more responsible.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-emerald-100/75">
              EcoPickup connects Customers, Operators, and Admins in one smart
              waste-management workflow—from the first pickup request to final
              recycling records.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-1 hover:bg-lime-200"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Request a Pickup
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-10 rounded-full bg-emerald-400/15 blur-3xl" />
            <div className="relative aspect-square w-full max-w-md rounded-[40px] border border-white/10 bg-white/[0.07] p-8 shadow-2xl shadow-black/20 backdrop-blur">
              <div className="flex h-full flex-col justify-between rounded-[28px] bg-gradient-to-br from-lime-300 via-emerald-300 to-emerald-600 p-8 text-green-950">
                <Leaf className="h-14 w-14" />
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em]">
                    Our purpose
                  </p>
                  <p className="mt-3 text-3xl font-black leading-tight">
                    Cleaner neighborhoods begin with better systems.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Why EcoPickup
            </p>
            <h2 className="mt-3 text-3xl font-black text-green-950 sm:text-4xl">
              Waste management should feel organized—not complicated.
            </h2>
            <p className="mt-5 leading-8 text-green-950/65">
              EcoPickup turns a collection request into a guided process. Customers
              can see progress, Operators can record accurate collection data,
              and Admins can manage the complete platform from one place.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["One clear request", "Categories, quantities, address, date, and time in one flow."],
              ["Accurate pricing", "Estimated and final fees are calculated from saved category prices."],
              ["Visible progress", "Status timelines keep Customers informed throughout collection."],
              ["Recycling records", "Recyclable and non-recyclable quantities remain visible to all roles."],
            ].map(([title, text]) => (
              <article
                key={title}
                className="rounded-2xl border border-green-950/10 bg-white p-5 shadow-sm"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <h3 className="mt-4 font-bold text-green-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-green-950/60">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#edf7ef] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-black text-green-950 sm:text-4xl">
              A complete collection journey.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map(([number, title, text]) => (
              <article
                key={number}
                className="group rounded-3xl border border-green-950/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-green-950/10"
              >
                <span className="text-4xl font-black text-emerald-100 group-hover:text-lime-300">
                  {number}
                </span>
                <h3 className="mt-5 text-xl font-bold text-green-950">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-green-950/60">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Our values
          </p>
          <h2 className="mt-3 text-3xl font-black text-green-950 sm:text-4xl">
            What guides EcoPickup
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-3xl border border-green-950/10 bg-white p-7 text-center shadow-sm"
            >
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-500 text-green-950">
                <Icon className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-green-950">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-green-950/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-green-950 px-6 py-12 text-white sm:px-10 lg:px-14">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-lime-300">
                <Truck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.16em]">
                  Ready to get started?
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-black sm:text-4xl">
                Turn your next pickup into a cleaner outcome.
              </h2>
            </div>
            <Link
              href="/login"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-lime-300 px-6 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-1 hover:bg-lime-200"
            >
              Request Waste Pickup
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
