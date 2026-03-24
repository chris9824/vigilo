"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[dashboard]", error);
  }, [error]);

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/90 px-6 py-8 shadow-card">
      <h1 className="text-lg font-semibold text-red-900">
        Une erreur s’est produite
      </h1>
      <p className="mt-2 text-sm text-red-800/95">
        Impossible d’afficher cette page. Vérifiez que l’API tourne sur le port
        attendu (ex.{" "}
        <code className="rounded bg-red-100 px-1 py-0.5 text-xs">
          NEXT_PUBLIC_API_URL
        </code>
        ) puis réessayez.
      </p>
      <Button type="button" className="mt-5" onClick={() => reset()}>
        Réessayer
      </Button>
    </div>
  );
}
