"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { AssessmentDetail } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const linkSub =
  "font-semibold text-vigilo-accent underline decoration-vigilo-accent/30 underline-offset-2 hover:text-vigilo-accent-hover";

export default function NewAssessmentPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const create = async () => {
    setError(null);
    setPending(true);
    try {
      const a = await apiFetch<AssessmentDetail>("/api/assessments", {
        method: "POST",
        body: title.trim() ? { title: title.trim() } : {},
      });
      router.push(`/assessment/${a.id}/questions`);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Impossible de créer l’évaluation.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-bold tracking-tight text-vigilo-fg">
        Nouvelle évaluation
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
        Lancez un questionnaire de diagnostic. La progression est enregistrée
        automatiquement.
      </p>

      <Card className="mt-8">
        <div className="space-y-5">
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
              {error}
            </p>
          )}
          <div>
            <Label htmlFor="title">Titre (optionnel)</Label>
            <Input
              id="title"
              placeholder="Ex. Diagnostic 2025"
              className="mt-1.5"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <Button
            type="button"
            className="w-full"
            disabled={pending}
            onClick={() => void create()}
          >
            {pending ? "Création…" : "Démarrer le questionnaire"}
          </Button>
        </div>
      </Card>

      <p className="mt-8 text-center text-sm text-vigilo-fg-muted">
        <Link href="/dashboard" className={linkSub}>
          Tableau de bord
        </Link>
        {" · "}
        <Link href="/onboarding" className={linkSub}>
          Organisation
        </Link>
      </p>
    </div>
  );
}
