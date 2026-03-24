import Link from "next/link";
import type { OrganizationDto } from "@/lib/types";
import { organizationSizeLabel } from "@/lib/organization-size-labels";
import { linkButtonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  organization: OrganizationDto;
};

const fieldBox =
  "rounded-xl border border-vigilo-border/70 bg-slate-50/40 px-3.5 py-2.5 transition-colors hover:border-slate-300/80 hover:bg-slate-50/70";

export function OrganizationCard({ organization }: Props) {
  return (
    <Card className="!border-vigilo-border/85 !p-0 !shadow-kpi">
      <div className="border-b border-vigilo-border/80 bg-gradient-to-b from-slate-50/50 to-transparent px-6 py-5 sm:px-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-vigilo-fg-muted">
              Organisation
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-vigilo-fg">
              {organization.name}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 pt-2 sm:pt-0">
            <Link href="/onboarding" className={linkButtonClass("secondary")}>
              Modifier l’organisation
            </Link>
            <Link href="/assessment/new" className={linkButtonClass("primary")}>
              Nouvelle évaluation
            </Link>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 sm:px-7 sm:py-7">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className={fieldBox}>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-vigilo-fg-muted">
              Secteur
            </dt>
            <dd className="mt-1.5 font-medium text-vigilo-fg">
              {organization.sector?.trim() || "—"}
            </dd>
          </div>
          <div className={fieldBox}>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-vigilo-fg-muted">
              Taille
            </dt>
            <dd className="mt-1.5 font-medium text-vigilo-fg">
              {organizationSizeLabel(organization.size)}
            </dd>
          </div>
          <div className={fieldBox}>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-vigilo-fg-muted">
              Pays
            </dt>
            <dd className="mt-1.5 font-medium text-vigilo-fg">
              {organization.country?.trim() || "—"}
            </dd>
          </div>
          <div className={fieldBox}>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-vigilo-fg-muted">
              Province / région
            </dt>
            <dd className="mt-1.5 font-medium text-vigilo-fg">
              {organization.province?.trim() || "—"}
            </dd>
          </div>
        </dl>
      </div>
    </Card>
  );
}
