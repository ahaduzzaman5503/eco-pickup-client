"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";

export default function GuestOnly({ children }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isPending, router, user]);

  if (isPending || user) return null;
  return children;
}
