import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  House,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import DynamicCategories from "@/components/public/DynamicCategories";

const benefits = [
  {
    icon: ClipboardList,
    title: "A clear process",
    description: "Know what happens from your first request to final recycling.",
  },
  {
    icon: ShieldCheck,
    title: "Responsible collection",
    description: "Keep accepted materials visible and pickup details organized.",
  },
  {
    icon: CreditCard,
    title: "Transparent fees",
    description: "Pay the confirmed collection fee after actual weights are recorded.",
  },
];

const processSteps = [
  {
    icon: ClipboardList,
    title: "Request a pickup",
    description: "Choose accepted waste categories and a convenient pickup time.",
  },
  {
    icon: BadgeCheck,
    title: "Get confirmation",
    description: "An Admin reviews your request and assigns an Operator.",
  },
  {
    icon: Truck,
    title: "Hand over your waste",
    description: "The Operator confirms the schedule and records collected weights.",
  },
  {
    icon: CreditCard,
    title: "Pay the final fee",
    description: "Review and pay the fee calculated from the collected waste.",
  },
  {
    icon: Recycle,
    title: "Follow its next step",
    description: "Collected materials are sorted for recycling and responsible handling.",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <section className="relative bg-[#f2f8f2]">
        <div className="absolute right-0 top-0 hidden h-full w-[46%] bg-gradient-to-br from-emerald-100/80 via-green-100/50 to-lime-100/70 lg:block" />
        <div className="absolute -left-28 top-20 h-72 w-72 rounded-full bg-lime-200/35 blur-3xl" />
        <div className="absolute right-12 top-20 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl lg:hidden" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:px-8 lg:py-24">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-800 shadow-sm">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-emerald-600" />
              Smart waste collection, made simple
            </span>
            <h1 className="mt-7 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-green-950 sm:text-6xl lg:text-7xl">
              A cleaner future starts{" "}
              <span className="text-emerald-700">at your doorstep.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-green-950/65 sm:text-lg sm:leading-8">
              Request a pickup, follow each update, and help accepted materials
              find their way to responsible recycling.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-green-950 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-950/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Request a pickup
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-green-950/15 bg-white/80 px-6 py-3.5 text-sm font-bold text-green-950 transition hover:-translate-y-0.5 hover:border-emerald-700/30 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Explore services
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-green-950/65">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-700" />
                Choose from active categories
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-700" />
                Track your request
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mr-0">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-lime-300/60 via-emerald-300/35 to-green-700/20 blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-2.5 shadow-[0_32px_80px_-32px_rgba(6,78,59,.45)] sm:p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/waste-hero.svg"
                alt="EcoPickup waste collection truck illustration"
                className="w-full rounded-[1.5rem]"
              />
              <div className="absolute right-5 top-5 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-lg backdrop-blur sm:right-7 sm:top-7">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-200 text-green-950">
                  <Leaf aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-green-950">Waste smarter</p>
                  <p className="text-xs text-green-950/55">One pickup at a time</p>
                </div>
              </div>
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Truck aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-green-950">
                      From your request to recycling
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-green-950/60 sm:text-sm">
                      A simple, visible collection journey
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-auto h-5 w-5 shrink-0 text-emerald-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-12 sm:grid-cols-3 sm:px-6 lg:px-8 lg:pb-16">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-green-950/5 bg-white/85 p-5 shadow-sm shadow-green-950/5 backdrop-blur"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-bold text-green-950">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-green-950/60">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              What can we collect?
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
              Find the right home for your waste.
            </h2>
            <p className="mt-3 leading-7 text-green-950/60">
              Browse active categories, accepted examples, and sample collection
              fees set by EcoPickup.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex w-fit items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-green-950"
          >
            View all categories
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8">
          <DynamicCategories />
        </div>
      </section>

      <section className="bg-[#f2f8f2] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Good to know
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
              Helpful at every step.
            </h2>
            <p className="mt-3 leading-7 text-green-950/60">
              EcoPickup brings the request, collection, fee, and recycling
              updates together in one place.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: ClipboardList,
                title: "Know what happens next",
                text: "Follow your request as it moves through review, assignment, and collection.",
              },
              {
                icon: CreditCard,
                title: "See the confirmed fee",
                text: "The final fee is calculated after the Operator records the collected weight.",
              },
              {
                icon: Recycle,
                title: "Keep recycling in view",
                text: "Collected materials can be sorted and recorded for responsible handling.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-3xl border border-green-950/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-green-950/10"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-200 to-emerald-200 text-green-950">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-green-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-green-950/60">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
            Five simple steps. One cleaner community.
          </h2>
          <p className="mt-3 leading-7 text-green-950/60">
            See what to expect before, during, and after your pickup.
          </p>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {processSteps.map(({ icon: Icon, title, description }, index) => (
            <li key={title}>
              <article className="group h-full rounded-3xl border border-green-950/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-green-950/10">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 transition group-hover:bg-lime-200">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <span className="text-3xl font-black text-emerald-100 transition group-hover:text-lime-300">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-bold text-green-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-green-950/60">
                  {description}
                </p>
              </article>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-950 via-emerald-900 to-emerald-700 px-6 py-10 text-white shadow-xl shadow-green-950/15 sm:px-10 sm:py-12 lg:px-14">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-lime-300/15 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-emerald-300/15 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-lime-200">
                <Recycle aria-hidden="true" className="h-4 w-4" />
                Small steps matter
              </span>
              <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">
                Keep recyclable materials clean, dry, and separate.
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-emerald-50/75">
                Thoughtful sorting improves recycling quality. Check the active
                EcoPickup categories before adding materials to a pickup request.
              </p>
            </div>
            <Link
              href="/waste-categories"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-green-950 transition hover:-translate-y-0.5 hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200"
            >
              Browse categories
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f2f8f2] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              For every space
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-green-950 sm:text-4xl">
              Collection that fits your needs.
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="rounded-3xl border border-green-950/5 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <House aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-green-950">For households</h3>
              <p className="mt-2 max-w-lg leading-7 text-green-950/60">
                Schedule a convenient pickup for household waste and recyclable
                materials accepted in your service area.
              </p>
            </article>
            <article className="rounded-3xl border border-green-950/5 bg-gradient-to-br from-emerald-100 to-lime-100 p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-emerald-800">
                <Building2 aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-green-950">For businesses</h3>
              <p className="mt-2 max-w-lg leading-7 text-green-950/65">
                Request organized collection and keep a clear record of
                processing from pickup through recycling.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 rounded-[2rem] bg-gradient-to-r from-lime-200 via-emerald-200 to-emerald-300 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-900">
              Ready when you are
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-green-950 sm:text-4xl">
              Make your next pickup a smarter one.
            </h2>
            <p className="mt-3 leading-7 text-green-950/70">
              Sign in to request a collection and follow its progress from your
              dashboard.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-green-950 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-950/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-950"
          >
            Start a pickup
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
