import Link from "next/link";
import { Recycle } from "lucide-react";

const columns = [
  ["Quick Links", [["Home", "/"], ["About Us", "/about"], ["Services", "/services"]]],
  ["Waste Categories", [["All Categories", "/waste-categories"]]],
  ["Legal", [["Privacy Policy", "/privacy"], ["Terms and Conditions", "/terms"]]],
];

const socials = [
  ["Facebook", "https://facebook.com"],
  ["X", "https://x.com"],
  ["LinkedIn", "https://linkedin.com"],
];

export default function Footer() {
  return (
    <footer className="bg-green-950 text-green-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <p className="flex items-center gap-2 text-xl font-bold text-white">
            <Recycle className="h-5 w-5" /> EcoPickup
          </p>
          <p className="mt-2 text-sm">Easy waste pickup and responsible recycling.</p>
        </div>

        {columns.map(([title, links]) => (
          <div key={title}>
            <h3 className="mb-2 font-semibold text-white">{title}</h3>
            <ul className="space-y-1 text-sm">
              {links.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}

        <div className="text-sm">
          <h3 className="mb-2 font-semibold text-white">Contact</h3>
          <p>Dhaka, Bangladesh</p>
          <p>support@ecopickup.example</p>
          <p>+880 1XXX-XXXXXX</p>
          <div className="mt-3 flex gap-3">
            {socials.map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>
            ))}
          </div>
        </div>
      </div>
      <p className="border-t border-green-900 py-4 text-center text-sm">
        © EcoPickup. All rights reserved.
      </p>
    </footer>
  );
}