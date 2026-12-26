import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  CreditCard,
  House,
  Recycle,
  Truck,
} from "lucide-react";
import DynamicCategories from "@/components/public/DynamicCategories";

const processSteps = [
  {
    icon: ClipboardList,
    title: "Submit a collection request",
    description: "Choose the waste categories and a convenient pickup time.",
  },
  {
    icon: BadgeCheck,
    title: "Admin approves the request",
    description: "Your request is reviewed and assigned for collection.",
  },
  {
    icon: Truck,
    title: "Operator collects the waste",
    description: "An operator collects the approved waste from your address.",
  },
  {
    icon: CreditCard,
    title: "Customer pays the collection fee",
    description: "Pay the confirmed collection fee after pickup.",
  },
  {
    icon: Recycle,
    title: "Waste is sorted and recycled",
    description: "Collected materials are sorted for recycling and responsible handling.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-700 text-white">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_.9fr] lg:px-8 lg:py-28">
          <div>
            <p className="font-medium uppercase tracking-widest text-green-200">
              Smart Waste Collection
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold sm:text-6xl">
              Cleaner neighborhoods start with one pickup request.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-green-100">
              Request responsible waste collection, track your pickup, and help
              recyclable materials return to the circular economy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded bg-white px-5 py-3 font-semibold text-green-950"
              >
                Request Waste Pickup
              </Link>
              <Link
                href="/services"
                className="rounded border border-white px-5 py-3 font-semibold"
              >
                Explore Services
              </Link>
            </div>
          </div>
          <div className="relative flex items-center">
            <div className="absolute inset-8 rounded-full bg-lime-300/15 blur-3xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/waste-hero.svg"
              alt="EcoPickup waste collection truck illustration"
              className="relative w-full rounded-[36px] shadow-2xl shadow-black/20"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold">Active Waste Categories</h2>
        <p className="mt-2 text-muted-foreground">
          Categories and prices are loaded from the EcoPickup database.
        </p>
        <div className="mt-8">
          <DynamicCategories />
        </div>
      </section>

      <section className="bg-green-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Why Choose EcoPickup?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["Responsible collection", "A clear request and pickup workflow."],
              ["Recycling visibility", "Track collected and recycled quantities."],
              ["Simple payments", "Pay only after the final collection fee is ready."],
            ].map(([title, text]) => (
              <article key={title} className="rounded-xl border bg-white p-6">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
          From request to recycling
        </p>
        <h2 className="mt-2 text-3xl font-bold">How It Works</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {processSteps.map(({ icon: Icon, title, description }, index) => (
            <li key={title}>
              <article className="h-full rounded-xl border border-green-950/10 bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Step {index + 1}
                </p>
                <h3 className="mt-2 font-semibold text-green-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-emerald-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Recycling Awareness</h2>
          <p className="mt-3 max-w-3xl text-green-100">
            Separate reusable materials, keep them dry, and avoid mixing hazardous
            waste. Responsible sorting improves recycling quality and reduces
            landfill pressure.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
          Service for every community
        </p>
        <h2 className="mt-2 text-3xl font-bold">Collection that fits your needs</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <article className="rounded-xl bg-green-100 p-6">
            <House aria-hidden="true" className="h-7 w-7 text-emerald-800" />
            <h3 className="mt-4 text-2xl font-bold">For households</h3>
            <p className="mt-2 text-muted-foreground">
              Schedule convenient pickup for routine household waste and recyclable
              materials.
            </p>
          </article>
          <article className="rounded-xl bg-emerald-100 p-6">
            <Building2 aria-hidden="true" className="h-7 w-7 text-emerald-800" />
            <h3 className="mt-4 text-2xl font-bold">For businesses</h3>
            <p className="mt-2 text-muted-foreground">
              Request organized collection and keep a clear record of waste
              processing.
            </p>
          </article>
        </div>
      </section>

      <section className="bg-green-50 py-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
              Take the next step
            </p>
            <h2 className="mt-2 text-3xl font-bold text-green-950">
              Make responsible waste collection part of your routine.
            </h2>
            <p className="mt-3 leading-7 text-green-950/70">
              Explore available services or sign in to schedule a pickup and
              follow your collection from request through recycling.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg border border-green-950/20 px-5 py-3 font-semibold text-green-950 transition hover:bg-white"
            >
              Explore Services
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-green-950 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
            >
              Request Waste Pickup
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
