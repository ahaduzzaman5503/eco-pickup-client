import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Globe,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

const footerGroups = [
  {
    title: "Explore",
    links: [
      ["Home", "/"],
      ["About Us", "/about"],
      ["Services", "/services"],
    ],
  },
  {
    title: "Waste",
    links: [
      ["All Categories", "/waste-categories"],
      ["Request Pickup", "/login"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy Policy", "/privacy"],
      ["Terms and Conditions", "/terms"],
    ],
  },
];

const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: Globe },
  { label: "X", href: "https://x.com", icon: MessageCircle },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: BriefcaseBusiness,
  },
];

export default function Footer() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@ecopickup.example";
  const contactPhone =
    process.env.NEXT_PUBLIC_CONTACT_PHONE || "+880 1XXX-XXXXXX";
  const contactLocation =
    process.env.NEXT_PUBLIC_CONTACT_LOCATION || "Dhaka, Bangladesh";

  return (
    <footer className="relative overflow-hidden bg-green-950 text-emerald-50">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-28 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-md">
            <Link href="/" className="group inline-flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-300 text-green-950 shadow-lg shadow-lime-300/10 transition group-hover:-rotate-6">
                <Leaf className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-2xl font-black tracking-tight text-white">
                  EcoPickup
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">
                  Waste smarter
                </span>
              </span>
            </Link>

            <p className="mt-5 text-sm leading-7 text-emerald-100/70">
              Responsible waste collection, transparent pickup tracking, and
              smarter recycling for households and businesses.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-emerald-100 transition hover:-translate-y-1 hover:bg-lime-300 hover:text-green-950"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-lime-300">
                  {group.title}
                </h2>
                <ul className="mt-4 space-y-3">
                  {group.links.map(([label, href]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="group inline-flex items-center gap-1 text-sm text-emerald-100/70 transition hover:text-white"
                      >
                        {label}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-lime-300">
                Contact
              </h2>
              <div className="mt-4 space-y-4 text-sm text-emerald-100/70">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  {contactLocation}
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  {contactEmail}
                </a>
                <a
                  href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  {contactPhone}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-emerald-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 EcoPickup. All rights reserved.</p>
          <p>Cleaner streets. Better recycling. Smarter pickup.</p>
        </div>
      </div>
    </footer>
  );
}
