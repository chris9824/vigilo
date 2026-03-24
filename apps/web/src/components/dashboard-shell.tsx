"use client";

import { Suspense, type ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { AuthGuard } from "@/components/auth-guard";

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 h-[57px] border-b border-vigilo-border bg-vigilo-card/90 shadow-card-sm backdrop-blur-md" />
  );
}

export function DashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-vigilo-canvas">
        <Suspense fallback={<HeaderFallback />}>
          <AppHeader />
        </Suspense>
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">{children}</main>
      </div>
    </AuthGuard>
  );
}
