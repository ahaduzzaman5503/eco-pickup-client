"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";

export default function AuthRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (session?.user) {
      router.replace(getDashboardPath(session.user.role));
    } else {
      router.replace("/login");
    }
  }, [isPending, router, session]);

  return <main className="p-8 text-center">Redirecting...</main>;
}
