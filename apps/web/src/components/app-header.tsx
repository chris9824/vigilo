"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

const navIdle =
  "rounded-lg px-3 py-2 text-sm font-medium text-vigilo-fg-muted transition-colors duration-200 hover:bg-white/90 hover:text-vigilo-fg";

function navLinkClass(active: boolean): string {
  return active
    ? "rounded-lg bg-white px-3 py-2 text-sm font-semibold text-vigilo-accent shadow-sm ring-1 ring-slate-200/90 ring-offset-1 ring-offset-vigilo-canvas/0"
    : navIdle;
}

export function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-vigilo-border/90 bg-vigilo-card/[0.92] shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-vigilo-card/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/dashboard"
          className="group flex items-center gap-3 text-lg font-semibold tracking-tight text-vigilo-fg"
        >
          <span
            className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-vigilo-accent via-blue-700 to-indigo-900 text-xs font-bold text-white shadow-sm ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-[1.02]"
            aria-hidden
          >
            V
          </span>
          <span className="leading-none">
            Vigilo
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.14em] text-vigilo-fg-muted/90 sm:block">
              Cybersécurité
            </span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          <Link
            href="/dashboard"
            className={navLinkClass(pathname === "/dashboard")}
          >
            Tableau de bord
          </Link>
          <Link
            href="/onboarding"
            className={navLinkClass(pathname === "/onboarding")}
          >
            Organisation
          </Link>
          <Link
            href="/assessment/new"
            className={navLinkClass(pathname === "/assessment/new")}
          >
            Nouvelle évaluation
          </Link>
          <span
            className="hidden max-w-[200px] truncate rounded-lg border border-vigilo-border/80 bg-slate-50/90 px-2.5 py-1.5 text-xs text-vigilo-fg-muted lg:inline"
            title={user.email}
          >
            {user.email}
          </span>
          <Button
            variant="secondary"
            type="button"
            className="ml-0.5 shrink-0"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            Déconnexion
          </Button>
        </nav>
      </div>
    </header>
  );
}
