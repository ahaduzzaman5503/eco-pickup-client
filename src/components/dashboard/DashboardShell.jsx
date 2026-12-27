"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  Recycle,
  Settings,
  Sparkles,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navByRole = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/request-pickup", label: "New Pickup", icon: Truck },
    { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    {
      href: "/operator/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/operator/requests",
      label: "Assigned Work",
      icon: Truck,
    },
    { href: "/operator/recycling", label: "Recycling", icon: Recycle },
    { href: "/operator/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    {
      href: "/admin/dashboard",
      label: "Command Center",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/admin/categories", label: "Waste Categories", icon: Leaf },
    { href: "/admin/areas", label: "Service Areas", icon: MapPin },
    {
      href: "/admin/recycling-centers",
      label: "Recycling Centers",
      icon: Recycle,
    },
    { href: "/admin/operators", label: "Operators", icon: Users },
    {
      href: "/admin/requests",
      label: "Collection Requests",
      icon: ClipboardList,
    },
    { href: "/admin/profile", label: "Profile", icon: UserRound },
  ],
};

const roleLabel = {
  customer: "Customer workspace",
  operator: "Operator workspace",
  admin: "Admin workspace",
};

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function Avatar({ user, className = "h-10 w-10" }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-600 text-xs font-black text-green-950 ring-2 ring-white/20 ${className}`}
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

function WorkspaceRail({
  role,
  pathname,
  user,
  onNavigate,
  onLogout,
  unreadCount,
}) {
  const items = navByRole[role] ?? [];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-green-950 text-white">
      <div className="absolute -right-24 top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="absolute -left-24 bottom-20 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl" />

      <div className="relative border-b border-white/10 px-5 py-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="group flex items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300 text-green-950 shadow-lg shadow-lime-300/10 transition group-hover:-rotate-6">
            <Leaf className="h-6 w-6" />
          </span>
          <span>
            <span className="block text-xl font-black tracking-tight">
              EcoPickup
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200">
              smart waste flow
            </span>
          </span>
        </Link>
      </div>

      <div className="relative px-4 pt-5">
        <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300/70">
          {roleLabel[role]}
        </p>
        <nav className="mt-3 space-y-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-lime-300 text-green-950 shadow-lg shadow-lime-300/10"
                    : "text-emerald-50/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{item.label}</span>
                {active ? (
                  <Sparkles className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="relative mt-auto p-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-3">
          <div className="flex items-center gap-3">
            <Avatar user={user} className="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-emerald-200">{user?.email}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={onNavigate}
              className="rounded-xl border border-white/10 px-3 py-2 text-center text-xs font-semibold text-emerald-100 transition hover:bg-white/10"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl bg-red-400/15 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-400/25"
            >
              Sign out
            </button>
          </div>
        </div>
        {unreadCount > 0 && (
          <p className="mt-3 text-center text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DashboardShell({ role, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const { data: session } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/notifications")
      .then((result) => {
        if (!cancelled) setNotifications(result.notifications || []);
      })
      .catch((error) => {
        if (!cancelled) setNotificationError(error.message);
      })
      .finally(() => {
        if (!cancelled) setNotificationsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const closeMenu = () => setOpen(false);

  const handleLogout = async () => {
    closeMenu();
    const { error } = await authClient.signOut();
    if (error) {
      setNotificationError(error.message || "Logout failed. Please try again.");
      return;
    }
    router.push("/");
    router.refresh();
  };

  const markRead = async (notification) => {
    try {
      await apiFetch(`/api/notifications/${notification._id}/read`, {
        method: "PATCH",
      });
      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id ? { ...item, read: true } : item
        )
      );
    } catch (error) {
      setNotificationError(error.message);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    <div className="min-h-screen bg-[#edf7ef] p-0 md:p-3">
      <div className="mx-auto flex min-h-screen max-w-[1600px] overflow-hidden bg-white md:min-h-[calc(100vh-24px)] md:rounded-[28px] md:border md:border-green-950/10 md:shadow-[0_25px_80px_-35px_rgba(6,78,59,.55)]">
        <aside className="hidden w-[280px] shrink-0 md:block">
          <WorkspaceRail
            role={role}
            pathname={pathname}
            user={user}
            onLogout={handleLogout}
            unreadCount={unreadCount}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-green-950/5 bg-white/90 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <div className="md:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Open workspace menu"
                        className="rounded-2xl bg-green-50 text-green-950"
                      />
                    }
                  >
                    <Menu className="h-5 w-5" />
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[min(88vw,330px)] p-0">
                    <SheetHeader className="sr-only">
                      <SheetTitle>Workspace menu</SheetTitle>
                    </SheetHeader>
                    <WorkspaceRail
                      role={role}
                      pathname={pathname}
                      user={user}
                      onNavigate={closeMenu}
                      onLogout={handleLogout}
                      unreadCount={unreadCount}
                    />
                  </SheetContent>
                </Sheet>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                  EcoPickup workspace
                </p>
                <h1 className="text-lg font-black text-green-950 sm:text-xl">
                  {roleLabel[role]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <details className="group relative">
                <summary className="relative cursor-pointer list-none rounded-2xl border border-green-950/10 bg-green-50 p-3 text-green-950 outline-none transition hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-emerald-500">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-black text-white">
                      {unreadCount}
                    </span>
                  )}
                </summary>
                <div className="absolute right-0 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-green-950/10 bg-white p-3 shadow-[0_24px_70px_-25px_rgba(6,78,59,.45)]">
                  <div className="flex items-center justify-between px-1 pb-3">
                    <h2 className="font-black text-green-950">Updates</h2>
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                      {unreadCount} unread
                    </span>
                  </div>

                  {notificationsLoading ? (
                    <div
                      aria-label="Loading notifications"
                      className="space-y-2 p-1"
                    >
                      {[0, 1, 2].map((item) => (
                        <div
                          key={item}
                          className="h-16 animate-pulse rounded-xl bg-slate-100"
                        />
                      ))}
                    </div>
                  ) : notificationError ? (
                    <p className="mb-2 rounded-xl bg-red-50 p-3 text-xs text-red-600">
                      {notificationError}
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="rounded-xl bg-green-50 p-4 text-sm text-green-900/60">
                      No updates yet.
                    </p>
                  ) : (
                    <div className="max-h-80 space-y-2 overflow-y-auto">
                      {notifications.slice(0, 8).map((notification) => (
                        <div
                          key={notification._id}
                          className={`rounded-xl p-3 ${
                            notification.read
                              ? "bg-gray-50"
                              : "bg-emerald-50 ring-1 ring-emerald-100"
                          }`}
                        >
                          <p className="text-sm font-bold text-green-950">
                            {notification.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-green-900/60">
                            {notification.message}
                          </p>
                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() => markRead(notification)}
                              className="mt-2 text-xs font-bold text-emerald-700"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>

              <div className="hidden items-center gap-3 rounded-2xl border border-green-950/10 bg-white px-2 py-1.5 sm:flex">
                <Avatar user={user} className="h-9 w-9" />
                <div className="pr-2 text-right">
                  <p className="max-w-32 truncate text-sm font-bold text-green-950">
                    {user?.name}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {user?.role}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 bg-[#f6faf7] p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1400px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
