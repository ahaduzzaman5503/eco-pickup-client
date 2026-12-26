"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Settings,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

const roleLinks = {
  admin: {
    dashboard: "/admin/dashboard",
    profile: "/admin/profile",
  },
  operator: {
    dashboard: "/operator/dashboard",
    profile: "/operator/profile",
  },
  customer: {
    dashboard: "/dashboard",
    profile: "/dashboard/profile",
  },
};

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function UserAvatar({ user, className = "h-9 w-9" }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-300 to-green-700 text-xs font-bold text-white ring-2 ring-white/80 ${className}`}
    >
      {user?.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt={user?.name || "User"}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(user?.name)
      )}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authError, setAuthError] = useState("");
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user ?? null;
  const links = user
    ? roleLinks[user.role] ?? roleLinks.customer
    : roleLinks.customer;

  const closeMenu = () => setOpen(false);

  const handleLogout = async () => {
    closeMenu();
    setAuthError("");
    const { error } = await authClient.signOut();
    if (error) {
      setAuthError(error.message || "Logout failed. Please try again.");
      return;
    }
    router.push("/");
    router.refresh();
  };

  const accountMenu = isPending ? (
    <span className="h-10 w-32 animate-pulse rounded-full bg-green-900/10" />
  ) : user ? (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-green-900/10 bg-white/70 py-1.5 pl-1.5 pr-3 shadow-sm outline-none transition hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-500">
        <UserAvatar user={user} />
        <span className="max-w-28 truncate text-sm font-semibold text-green-950">
          {user.name}
        </span>
        <ChevronDown className="h-4 w-4 text-green-700 transition group-open:rotate-180" />
      </summary>

      <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-green-900/10 bg-white p-2 shadow-[0_20px_60px_-20px_rgba(6,78,59,.35)]">
        <div className="rounded-xl bg-gradient-to-br from-green-950 to-emerald-700 p-4 text-white">
          <div className="flex items-center gap-3">
            <UserAvatar user={user} className="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-xs text-emerald-100">{user.email}</p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-50">
            {user.role} account
          </span>
        </div>

        <div className="mt-2 space-y-1">
          <Link
            href={links.dashboard}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-green-950 transition hover:bg-emerald-50"
          >
            <LayoutDashboard className="h-4 w-4 text-emerald-700" />
            Dashboard
          </Link>
          <Link
            href={links.profile}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-green-950 transition hover:bg-emerald-50"
          >
            <Settings className="h-4 w-4 text-emerald-700" />
            Profile settings
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
        {authError && (
          <p className="px-3 pb-2 text-xs text-red-600">{authError}</p>
        )}
      </div>
    </details>
  ) : (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        nativeButton={false}
        render={<Link href="/login" />}
        className="text-green-950"
      >
        Login
      </Button>
      <Button
        nativeButton={false}
        render={<Link href="/register" />}
        className="rounded-full bg-green-950 px-5 text-white shadow-lg shadow-green-950/20 hover:bg-emerald-700"
      >
        Register
      </Button>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between rounded-2xl border border-green-950/10 bg-white/85 px-4 shadow-[0_12px_40px_-18px_rgba(6,78,59,.45)] backdrop-blur-xl sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lime-300 via-emerald-400 to-green-800 shadow-lg shadow-green-700/25">
            <Leaf className="h-6 w-6 text-green-950 transition-transform group-hover:-rotate-12" />
            <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/30" />
          </span>
          <span>
            <span className="block text-xl font-black tracking-tight text-green-950">
              EcoPickup
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700 sm:block">
              Waste smarter
            </span>
          </span>
        </Link>

        <div className="hidden items-center rounded-full border border-green-900/10 bg-green-50/70 p-1 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-green-950 text-white shadow-md"
                    : "text-green-900/70 hover:bg-white hover:text-green-950"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:block">{accountMenu}</div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation"
                  className="rounded-full bg-green-50 text-green-950"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(88vw,380px)] border-l-0 bg-green-950 p-0 text-white"
            >
              <div className="relative h-full overflow-hidden">
                <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />
                <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl" />

                <div className="relative flex h-full flex-col p-6">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-3 text-left text-white">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300 text-green-950">
                        <Leaf className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-xl font-black">EcoPickup</span>
                        <span className="block text-[10px] uppercase tracking-[0.18em] text-emerald-200">
                          Waste smarter
                        </span>
                      </span>
                    </SheetTitle>
                  </SheetHeader>

                  {user && (
                    <div className="mt-7 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4">
                      <UserAvatar user={user} className="h-12 w-12" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-emerald-100">
                          {user.role} account
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 space-y-2">
                    {navLinks.map((link) => {
                      const active = pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closeMenu}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                            active
                              ? "bg-lime-300 text-green-950"
                              : "text-emerald-50 hover:bg-white/10"
                          }`}
                        >
                          {link.label}
                          {active && <Sparkles className="h-4 w-4" />}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-auto border-t border-white/10 pt-5">
                    {isPending ? (
                      <span className="block h-11 animate-pulse rounded-xl bg-white/10" />
                    ) : user ? (
                      <div className="space-y-2">
                        <Link
                          href={links.dashboard}
                          onClick={closeMenu}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white/10"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                        <Link
                          href={links.profile}
                          onClick={closeMenu}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white/10"
                        >
                          <Settings className="h-4 w-4" />
                          Profile settings
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-400/10"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="outline"
                          nativeButton={false}
                          render={<Link href="/login" onClick={closeMenu} />}
                          className="border-white/20 bg-transparent text-white"
                        >
                          Login
                        </Button>
                        <Button
                          nativeButton={false}
                          render={<Link href="/register" onClick={closeMenu} />}
                          className="bg-lime-300 text-green-950 hover:bg-lime-200"
                        >
                          Register
                        </Button>
                      </div>
                    )}
                    {authError && (
                      <p className="mt-3 text-xs text-red-300">{authError}</p>
                    )}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
