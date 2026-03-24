"use client";

import Link from "next/link";
import { linkButtonClass } from "@/components/ui/button";
import type { StoredUser } from "@/lib/storage";

type Props = {
  user: StoredUser | null;
  loading: boolean;
};

export function LandingHeader({ user, loading }: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-vigilo-border/80 bg-vigilo-card/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-vigilo-fg"
        >
          <span
            className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-vigilo-accent via-blue-700 to-indigo-900 text-xs font-bold text-white shadow-sm ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-[1.02]"
            aria-hidden
          >
            V
          </span>
          Vigilo
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          {loading ? (
            <span className="h-9 w-20 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className={`${linkButtonClass("secondary")} px-3 py-2 text-xs sm:text-sm`}
              >
                Tableau de bord
              </Link>
              <Link
                href="/assessment/new"
                className={`${linkButtonClass("primary")} px-3 py-2 text-xs sm:text-sm`}
              >
                Nouvelle évaluation
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`${linkButtonClass("ghost")} px-3 py-2 text-xs sm:text-sm`}
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className={`${linkButtonClass("primary")} px-3 py-2 text-xs sm:text-sm`}
              >
                Créer un compte
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
