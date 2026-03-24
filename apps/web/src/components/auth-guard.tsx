"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/providers/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const target = `${pathname}${typeof window !== "undefined" ? window.location.search : ""}`;
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-vigilo-fg-muted">
        Chargement…
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
