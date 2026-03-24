"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, registerRequest } from "@/lib/api";
import { redirectAfterAuth } from "@/lib/redirect-after-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/auth-provider";

export default function RegisterPage() {
  const { setSession, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    const redirect =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("redirect")
        : null;
    void redirectAfterAuth(router, redirect);
  }, [loading, user, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const data = await registerRequest(
        email.trim(),
        password,
        name.trim() || undefined,
      );
      setSession(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Inscription impossible. Réessayez.",
      );
    } finally {
      setPending(false);
    }
  };

  if (!loading && user) {
    return (
      <div className="text-center text-sm text-vigilo-fg-muted">Redirection…</div>
    );
  }

  return (
    <Card className="!p-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-vigilo-accent">
          Vigilo
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-vigilo-fg">
          Créer un compte
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
          Minimum 8 caractères pour le mot de passe.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
            {error}
          </p>
        )}
        <div>
          <Label htmlFor="name">Nom (optionnel)</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            className="mt-1.5"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="mt-1.5"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Création…" : "S’inscrire"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-vigilo-fg-muted">
        Déjà inscrit ?{" "}
        <Link
          href="/login"
          className="font-semibold text-vigilo-accent underline decoration-vigilo-accent/30 underline-offset-2 hover:text-vigilo-accent-hover"
        >
          Se connecter
        </Link>
      </p>
    </Card>
  );
}
