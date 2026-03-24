import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="relative border-t border-slate-200/80 bg-gradient-to-b from-[#EEF2F7]/90 via-[#F1F5F9] to-[#F8FAFC]">
      {/* Ligne premium en tête de footer */}
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-[#4F46E5]/20 to-transparent"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1D4ED8]/[0.04] to-transparent" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Marque */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] via-blue-700 to-indigo-900 text-xs font-bold text-white shadow-md ring-1 ring-white/20">
                V
              </span>
              <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                Vigilo
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#475569]">
              Plateforme de diagnostic cybersécurité pour PME : score structuré,
              priorités et livrables prêts à partager — sans promesse creuse.
            </p>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.12em] text-[#64748B]">
              Cybersécurité · Clarté · Action
            </p>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:gap-10 lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
                Accès
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#475569]">
                <li>
                  <Link
                    href="/login"
                    className="transition-colors hover:text-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    Connexion
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="transition-colors hover:text-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    Créer un compte
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
                Produit
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#475569]">
                <li className="leading-snug">
                  Questionnaire &amp; scoring
                </li>
                <li className="leading-snug">Rapport IA &amp; export PDF</li>
              </ul>
            </div>
          </div>

          {/* Bloc discret type “trust” */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white/70 p-5 shadow-[0_8px_32px_-16px_rgba(15,23,42,0.08)] ring-1 ring-white/60 backdrop-blur-sm lg:col-span-3">
            <p className="text-xs font-semibold text-[#0F172A]">
              Pensé pour la direction et les équipes IT
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
              Un parcours court, des livrables exploitables, un ton professionnel
              adapté aux organisations de taille modeste.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200/70 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#64748B]">
            © {new Date().getFullYear()} Vigilo. Tous droits réservés.
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            Document de synthèse — non contractuel
          </p>
        </div>
      </div>
    </footer>
  );
}
