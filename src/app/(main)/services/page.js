import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import DynamicCategories from "@/components/public/DynamicCategories";

const benefits = [
  {
    icon: Truck,
    title: "Flexible pickup",
    text: "Choose a preferred date, time slot, area, and pickup address.",
  },
  {
    icon: ClipboardCheck,
    title: "Clear workflow",
    text: "Track each request from submission to collection and recycling.",
  },
  {
    icon: ShieldCheck,
    title: "Verified process",
    text: "Admin approval, assigned Operators, and recorded collection data.",
  },
  {
    icon: Recycle,
    title: "Recycling visibility",
    text: "See recyclable and non-recyclable quantities after processing.",
  },
];

const journeySteps = [
  {
    number: "01",
    icon: Recycle,
    title: "Choose waste",
    text: "Pick the active categories you want collected.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Set pickup",
    text: "Add your address and choose a convenient time.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Track progress",
    text: "Follow your request through each collection stage.",
  },
  {
    number: "04",
    icon: Leaf,
    title: "View recycling",
    text: "See the recorded processing results after collection.",
  },
];

export default function ServicesPage() {
  return (
    <main className="overflow-hidden">
      <section className="relative bg-green-950 text-white">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_.8fr] lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
              <Sparkles className="h-4 w-4" />
              Collection services
            </span>
            <h1 className="mt-7 max-w-3xl text-balance text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              Waste pickup designed around your needs.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-emerald-100/75">
              Choose the materials you need collected, schedule a convenient
              pickup, and follow your request from collection to recycling.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-green-950 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:bg-lime-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200"
              >
                Request a Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#available-services"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Browse Categories
              </a>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-emerald-100/70">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-lime-300" />
              Sign in as a Customer to schedule a pickup.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {journeySteps.map(({ number, icon: Icon, title, text }) => (
              <article
                key={number}
                className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 shadow-lg shadow-black/5 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.1]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-lime-300">{number}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300/15 text-lime-300">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                </div>
                <h2 className="mt-4 font-bold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-emerald-100/75">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              What you receive
            </p>
            <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
              One service flow, from request to recycling.
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-7 text-green-950/65 lg:justify-self-end">
            EcoPickup uses the active waste categories managed by Admin. Every
            category keeps its current price and accepted-waste information,
            while existing collection requests retain their saved details.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-3xl border border-green-950/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-500 text-green-950">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-bold text-green-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-green-950/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="available-services"
        className="bg-[#edf7ef] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Available now
              </p>
              <h2 className="mt-3 text-balance text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
                Active waste collection services
              </h2>
              <p className="mt-3 max-w-2xl text-green-950/60">
                Browse the collection options currently available in your area.
                Services are based on active waste categories managed by EcoPickup.
              </p>
            </div>
            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-green-950"
            >
              View Category Details
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            <DynamicCategories endpoint="/api/services" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-green-950 via-green-900 to-emerald-700 px-6 py-12 text-white sm:px-10 lg:px-14">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime-300/15 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-lime-300">
                <CalendarCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.16em]">
                  Start a collection request
                </span>
              </div>
              <h2 className="mt-4 text-balance text-3xl font-black tracking-tight sm:text-4xl">
                Schedule responsible waste pickup today.
              </h2>
              <p className="mt-4 max-w-2xl text-emerald-100/70">
                Login as a Customer, select your waste categories, review the
                estimated fee, and submit your pickup request.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-300 px-6 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-1 hover:bg-lime-200"
            >
              Request Pickup
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-green-950/10 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-green-950/60 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-emerald-600" />
            Active categories and prices are loaded from MongoDB.
          </p>
          <p>Admin-managed services · Operator-assigned collection · Verified payments</p>
        </div>
      </section>
    </main>
  );
}
