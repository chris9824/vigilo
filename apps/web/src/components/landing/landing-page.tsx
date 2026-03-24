"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { linkButtonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/providers/auth-provider";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";

const START_EVAL_HREF = "/register?redirect=/assessment/new";

/** Rythme vertical entre sections (séparateurs via `divide-y` sur `<main>`) */
const sectionY = "py-28 sm:py-36";

const ctaPrimaryGlow = `${linkButtonClass("primary")} inline-flex min-h-[48px] px-8 py-3 text-center shadow-[0_4px_24px_-4px_rgba(29,78,216,0.38)] ring-1 ring-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_36px_-8px_rgba(29,78,216,0.48)] hover:brightness-[1.02] active:translate-y-0 active:shadow-[0_4px_20px_-4px_rgba(29,78,216,0.35)]`;

const ctaSecondaryGlow = `${linkButtonClass("secondary")} inline-flex min-h-[48px] px-8 py-3 text-center transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)] hover:ring-1 hover:ring-slate-200/90 active:translate-y-0`;

/** Bandeau discret au-dessus des titres de section */
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-vigilo-accent/90">
      {children}
    </p>
  );
}

export function LandingPage() {
  const { user, loading } = useAuth();

  const primaryCtaHref = user ? "/assessment/new" : START_EVAL_HREF;
  const primaryCtaLabel = "Commencer une évaluation";

  const secondaryCtaHref = user ? "/dashboard" : "/login";
  const secondaryCtaLabel = user ? "Voir le tableau de bord" : "Se connecter";

  return (
    <div className="min-h-screen bg-vigilo-canvas">
      <LandingHeader user={user} loading={loading} />

      <main className="divide-y divide-slate-200/60">
        {/* Hero — ambiance cyber premium légère, fond clair */}
        <section className="relative min-h-[62vh] overflow-hidden sm:min-h-[56vh]">
          <div
            className="pointer-events-none absolute inset-0 bg-[#F8FAFC]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]/90"
            aria-hidden
          />
          {/* Halos diffus (indigo / bleu premium) */}
          <div
            className="pointer-events-none absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[#4F46E5]/[0.11] blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-16 top-1/4 h-[380px] w-[380px] rounded-full bg-[#1D4ED8]/[0.12] blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-[120%] -translate-x-1/2 bg-gradient-to-t from-[#0F172A]/[0.04] to-transparent"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.55]"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 55% at 50% -10%, rgb(29 78 216 / 0.07), transparent 55%), radial-gradient(circle at 90% 20%, rgb(79 70 229 / 0.08), transparent 45%), radial-gradient(circle at 10% 80%, rgb(29 78 216 / 0.05), transparent 40%)",
            }}
            aria-hidden
          />
          {/* Grille + scan line très discrète */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "linear-gradient(rgb(148 163 184 / 0.09) 1px, transparent 1px), linear-gradient(90deg, rgb(148 163 184 / 0.09) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#4F46E5]/25 to-transparent"
            aria-hidden
          />
          <div className="relative mx-auto flex min-h-[62vh] max-w-6xl flex-col justify-center px-4 pb-28 pt-24 sm:min-h-[56vh] sm:px-6 sm:pb-36 sm:pt-28">
            <SectionLabel>Cybersécurité pour PME</SectionLabel>
            <h1 className="mt-6 max-w-[22rem] text-balance-safe text-4xl font-bold tracking-tight text-[#0F172A] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] sm:max-w-4xl sm:text-5xl sm:leading-[1.07] lg:text-[3.2rem]">
              Priorisez votre cybersécurité sur ce qui compte vraiment
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-[#475569] sm:text-xl sm:leading-relaxed">
              Vigilo relie questionnaire, scoring et rapport IA dans un parcours
              court : vous savez où vous situez, quoi traiter en premier, et
              comment le présenter à votre gouvernance — sans jargon inutile ni
              projet d’audit interminable.
            </p>
            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link href={primaryCtaHref} className={ctaPrimaryGlow}>
                {primaryCtaLabel}
              </Link>
              <Link href={secondaryCtaHref} className={ctaSecondaryGlow}>
                {secondaryCtaLabel}
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-vigilo-fg-muted">
              {[
                "Questionnaire guidé",
                "Score consolidé",
                "Rapport IA",
                "Export PDF",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-vigilo-accent"
                    aria-hidden
                  >
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Problème */}
        <section className={`${sectionY} bg-[#F8FAFC]`}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionLabel>Le constat</SectionLabel>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-vigilo-fg sm:text-4xl">
              Pourquoi il est difficile d’y voir clair
            </h2>
            <p className="mt-6 max-w-3xl text-base leading-[1.75] text-vigilo-fg-muted sm:text-lg">
              Les PME n’ont souvent ni le temps ni les ressources pour mener un
              audit complet. Les tableaux de bord techniques existent, mais ne
              traduisent pas la posture globale pour la direction. Les
              référentiels sont riches, mais difficiles à traduire en priorités
              concrètes. Résultat : des décisions prises sous pression ou
              reportées — alors que les risques (interruption, données,
              réputation) sont bien réels, mais mal cadrés.
            </p>
          </div>
        </section>

        {/* Solution */}
        <section
          className={`${sectionY} bg-gradient-to-b from-white via-slate-50/40 to-[#F8FAFC]`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionLabel>La réponse Vigilo</SectionLabel>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-vigilo-fg sm:text-4xl">
              Ce que Vigilo apporte
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-vigilo-fg-muted sm:text-lg">
              Une trajectoire courte : du questionnaire à un plan d’action, en
              restant proportionné à une organisation de taille modeste.
            </p>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {[
                {
                  k: "01",
                  title: "Score clair",
                  text: "Une note globale et des scores par domaine pour situer la maturité sans noyer sous les détails.",
                },
                {
                  k: "02",
                  title: "Priorités",
                  text: "Les thèmes les plus sensibles et des leviers rapides pour ne pas disperser les efforts.",
                },
                {
                  k: "03",
                  title: "Rapport IA",
                  text: "Synthèse direction, lecture métier et plans 30 / 90 jours rédigés dans un ton professionnel.",
                },
                {
                  k: "04",
                  title: "PDF",
                  text: "Un document prêt à partager avec la gouvernance ou un prestataire, nom de fichier soigné.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group relative rounded-2xl border border-vigilo-border/90 bg-vigilo-card p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-kpi"
                >
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-400 transition group-hover:text-vigilo-accent/80">
                    {item.k}
                  </span>
                  <h3 className="mt-3 text-[15px] font-semibold leading-snug text-vigilo-fg">
                    {item.title}
                  </h3>
                  <div className="mt-3 h-px w-8 rounded-full bg-gradient-to-r from-vigilo-accent/50 to-transparent" />
                  <p className="mt-4 text-sm leading-relaxed text-vigilo-fg-muted">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className={`${sectionY} bg-[#F8FAFC]/90`}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionLabel>Parcours</SectionLabel>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-vigilo-fg sm:text-4xl">
              Comment ça marche
            </h2>
            <div className="mt-16 grid gap-12 lg:grid-cols-3 lg:gap-8">
              {[
                {
                  step: "1",
                  title: "Lancer une évaluation",
                  text: "Créez un questionnaire adapté à votre organisation et répondez à votre rythme. La progression est sauvegardée.",
                },
                {
                  step: "2",
                  title: "Obtenir un score et les faiblesses",
                  text: "Le moteur de scoring calcule une vision consolidée : score global, domaines, écarts et priorités.",
                },
                {
                  step: "3",
                  title: "Rapport IA et plan d’action",
                  text: "Générez un rapport rédigé pour la direction, puis exportez un PDF prêt à partager en interne.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-vigilo-border/90 bg-vigilo-card p-8 shadow-card transition hover:shadow-kpi"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-vigilo-accent to-indigo-800 text-sm font-bold text-white shadow-sm ring-1 ring-white/20">
                    {s.step}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-vigilo-fg">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-vigilo-fg-muted">
                    {s.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bénéfices */}
        <section
          className={`${sectionY} bg-gradient-to-b from-white/95 via-[#F8FAFC] to-slate-100/40`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionLabel>Valeur</SectionLabel>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-vigilo-fg sm:text-4xl">
              Des bénéfices concrets
            </h2>
            <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {[
                "Clarté : un langage accessible pour la direction et les équipes.",
                "Gain de temps : pas de collecte manuelle interminable pour structurer le diagnostic.",
                "Meilleure priorisation : focus sur les domaines qui comptent vraiment pour votre score.",
                "Rapport prêt à partager : PDF structuré, utile en comité ou avec un partenaire.",
                "Pensé pour la PME : proportionné, sans exiger une équipe sécurité dédiée.",
                "Trajectoire d’action : plans 30 et 90 jours pour cadrer le suivi.",
              ].map((line) => (
                <li
                  key={line}
                  className="flex gap-4 rounded-2xl border border-vigilo-border/90 bg-vigilo-card p-5 text-sm leading-relaxed text-vigilo-fg-muted shadow-card-sm transition hover:border-slate-300/80 hover:shadow-card"
                >
                  <span
                    className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-vigilo-accent shadow-[0_0_0_3px_rgb(29_78_216_/_0.12)]"
                    aria-hidden
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Aperçu produit */}
        <section className={`${sectionY} bg-[#F8FAFC]`}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionLabel>Produit</SectionLabel>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-vigilo-fg sm:text-4xl">
              Aperçu de l’interface
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-vigilo-fg-muted">
              Le même esprit que dans l’application : sobre, lisible, orienté
              décision — pas de gadget visuel.
            </p>
            <div className="mt-14 grid gap-8 lg:grid-cols-3 lg:gap-6">
              <ProductMockDashboard />
              <ProductMockResults />
              <ProductMockPdf />
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="bg-gradient-to-b from-[#F8FAFC] to-white py-28 sm:py-36">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white via-slate-50/40 to-indigo-50/25 px-6 py-12 text-center shadow-[0_20px_60px_-24px_rgba(15,23,42,0.12)] ring-1 ring-white/80 sm:px-10 sm:py-14">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-vigilo-accent/[0.06]"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-indigo-400/[0.05]"
                aria-hidden
              />
              <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-vigilo-accent">
                Prochaine étape
              </p>
              <h2 className="relative mt-4 text-2xl font-bold tracking-tight text-vigilo-fg sm:text-3xl">
                Prêt à cadrer votre prochaine décision cybersécurité ?
              </h2>
              <p className="relative mx-auto mt-5 max-w-lg text-base leading-relaxed text-vigilo-fg-muted">
                Créez un compte ou lancez une évaluation : vous obtenez un
                diagnostic structuré et des livrables prêts à être présentés à
                vos parties prenantes.
              </p>
              <div className="relative mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href={primaryCtaHref} className={ctaPrimaryGlow}>
                  {primaryCtaLabel}
                </Link>
                <Link href={secondaryCtaHref} className={ctaSecondaryGlow}>
                  {secondaryCtaLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}

/** Mock proche du hub évaluations */
function ProductMockDashboard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-vigilo-border/90 bg-vigilo-card shadow-kpi ring-1 ring-slate-900/[0.04]">
      <div className="flex items-center justify-between border-b border-vigilo-border bg-slate-50/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-vigilo-accent to-indigo-900 text-[10px] font-bold text-white">
            V
          </span>
          <span className="text-xs font-semibold text-vigilo-fg">
            Tableau de bord
          </span>
        </div>
        <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-vigilo-fg-muted shadow-sm ring-1 ring-slate-200/80">
          Vue synthèse
        </span>
      </div>
      <div className="space-y-2 p-4">
        {[
          { name: "Diagnostic Q1 — cybersécurité", status: "En cours" },
          { name: "Revue annuelle", status: "Terminé" },
        ].map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-[11px]"
          >
            <span className="truncate font-medium text-slate-700">
              {row.name}
            </span>
            <span
              className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                row.status === "En cours"
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                  : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
              }`}
            >
              {row.status}
            </span>
          </div>
        ))}
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-2 text-[10px] text-slate-500">
          Aperçu stylisé — données fictives
        </div>
      </div>
    </div>
  );
}

/** Mock proche de la page résultats (score + risque) */
function ProductMockResults() {
  return (
    <div className="overflow-hidden rounded-2xl border border-vigilo-border/90 bg-vigilo-card shadow-kpi ring-1 ring-indigo-500/[0.08]">
      <div className="border-b border-vigilo-border bg-indigo-50/90 px-4 py-3">
        <p className="text-xs font-semibold text-vigilo-fg">Résultats</p>
        <p className="mt-0.5 text-[10px] text-vigilo-fg-muted">
          Après calcul du score
        </p>
      </div>
      <div className="p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              Score global
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-vigilo-fg">
              72
              <span className="text-lg font-semibold text-slate-400">/100</span>
            </p>
          </div>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-200/90">
            Risque modéré
          </span>
        </div>
        <div className="mt-5 space-y-3">
          {[
            { label: "Accès & identités", w: "72%" },
            { label: "Messagerie & phishing", w: "58%" },
            { label: "Sauvegardes", w: "81%" },
          ].map((row) => (
            <div key={row.label}>
              <div className="mb-1 flex justify-between text-[10px] text-slate-500">
                <span>{row.label}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-vigilo-accent"
                  style={{ width: row.w }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-2 text-[10px] text-slate-500">
          Aperçu stylisé — données fictives
        </div>
      </div>
    </div>
  );
}

/** Mock document PDF */
function ProductMockPdf() {
  return (
    <div className="overflow-hidden rounded-2xl border border-vigilo-border/90 bg-vigilo-card shadow-kpi ring-1 ring-slate-900/[0.04]">
      <div className="flex items-center gap-3 border-b border-vigilo-border bg-slate-50/90 px-4 py-3">
        <div
          className="flex h-9 w-7 shrink-0 flex-col justify-center gap-0.5 rounded border border-slate-200 bg-white p-1 shadow-sm"
          aria-hidden
        >
          <div className="h-0.5 w-full rounded-sm bg-slate-300" />
          <div className="h-0.5 w-4/5 rounded-sm bg-slate-200" />
          <div className="h-0.5 w-full rounded-sm bg-slate-200" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-vigilo-fg">
            Rapport de diagnostic
          </p>
          <p className="truncate font-mono text-[10px] text-vigilo-fg-muted">
            Vigilo_Rapport_…_2026-03-24_09-12.pdf
          </p>
        </div>
      </div>
      <div className="space-y-2 p-4">
        <div className="h-2 w-4/5 rounded bg-slate-200" />
        <div className="h-2 w-full rounded bg-slate-100" />
        <div className="h-2 w-11/12 rounded bg-slate-100" />
        <div className="mt-4 space-y-1.5 rounded-lg border border-slate-100 bg-white p-3 shadow-sm">
          <div className="h-1.5 w-1/3 rounded bg-slate-200" />
          <div className="h-1.5 w-full rounded bg-slate-100" />
          <div className="h-1.5 w-5/6 rounded bg-slate-100" />
        </div>
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-2 text-[10px] text-slate-500">
          Aperçu stylisé — données fictives
        </div>
      </div>
    </div>
  );
}
