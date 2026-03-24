"use client";

import { OrganizationSize } from "@vigilo/shared";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { ORGANIZATION_SIZE_LABELS } from "@/lib/organization-size-labels";
import type { OrganizationDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass =
  "mt-1.5 w-full rounded-lg border border-vigilo-border bg-vigilo-card px-3 py-2.5 text-sm text-vigilo-fg shadow-card-sm transition focus:border-vigilo-accent focus:outline-none focus:ring-2 focus:ring-vigilo-accent/20";

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");

  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [size, setSize] = useState<OrganizationSize | "">("");
  const [country, setCountry] = useState("");
  const [province, setProvince] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const org = await apiFetch<OrganizationDto>("/api/organizations/me");
        if (cancelled) return;
        setMode("edit");
        setName(org.name);
        setSector(org.sector ?? "");
        setSize((org.size as OrganizationSize) ?? "");
        setCountry(org.country ?? "");
        setProvince(org.province ?? "");
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) {
          setMode("create");
        } else {
          setError(
            e instanceof ApiError ? e.message : "Impossible de charger le profil.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const payload = {
        name: name.trim(),
        sector: sector.trim() || undefined,
        size: size || undefined,
        country: country.trim() || undefined,
        province: province.trim() || undefined,
      };
      if (mode === "create") {
        await apiFetch<OrganizationDto>("/api/organizations", {
          method: "POST",
          body: payload,
        });
      } else {
        await apiFetch<OrganizationDto>("/api/organizations/me", {
          method: "PATCH",
          body: payload,
        });
      }
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Enregistrement impossible. Réessayez.",
      );
    } finally {
      setPending(false);
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-vigilo-fg-muted">
        Chargement du profil organisation…
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-bold tracking-tight text-vigilo-fg">
        {mode === "create" ? "Votre organisation" : "Modifier l’organisation"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
        Ces informations contextualisent le diagnostic. Vous pourrez les modifier
        plus tard.
      </p>

      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-5">
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
              {error}
            </p>
          )}
          <div>
            <Label htmlFor="name">Nom de l’organisation *</Label>
            <Input
              id="name"
              required
              className="mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="sector">Secteur</Label>
            <Input
              id="sector"
              className="mt-1.5"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="size">Taille</Label>
            <select
              id="size"
              className={selectClass}
              value={size}
              onChange={(e) =>
                setSize((e.target.value as OrganizationSize) || "")
              }
            >
              <option value="">—</option>
              <option value={OrganizationSize.MICRO}>
                {ORGANIZATION_SIZE_LABELS[OrganizationSize.MICRO]}
              </option>
              <option value={OrganizationSize.SMALL}>
                {ORGANIZATION_SIZE_LABELS[OrganizationSize.SMALL]}
              </option>
              <option value={OrganizationSize.MEDIUM}>
                {ORGANIZATION_SIZE_LABELS[OrganizationSize.MEDIUM]}
              </option>
              <option value={OrganizationSize.LARGE}>
                {ORGANIZATION_SIZE_LABELS[OrganizationSize.LARGE]}
              </option>
              <option value={OrganizationSize.ENTERPRISE}>
                {ORGANIZATION_SIZE_LABELS[OrganizationSize.ENTERPRISE]}
              </option>
            </select>
          </div>
          <div>
            <Label htmlFor="country">Pays</Label>
            <Input
              id="country"
              className="mt-1.5"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="province">Province / région</Label>
            <Input
              id="province"
              className="mt-1.5"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Enregistrement…" : "Continuer"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
