import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDashboardPath } from "@/lib/roles";

async function getSession() {
  const requestHeaders = await headers();
  const baseUrl = (process.env.BETTER_AUTH_URL || "").replace(/\/$/, "");

  const response = await fetch(`${baseUrl}/api/auth/get-session`, {
    headers: { cookie: requestHeaders.get("cookie") ?? "" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Session check failed with status ${response.status}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function Guard({ roles, children }) {
  const data = await getSession();
  const user = data?.user;

  if (!user) redirect("/login");
  if (user.active === false) redirect("/blocked");
  if (roles && !roles.includes(user.role)) {
    redirect(getDashboardPath(user.role));
  }

  return children;
}

export default function ProtectedArea({ roles, children }) {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <Guard roles={roles}>{children}</Guard>
    </Suspense>
  );
}
