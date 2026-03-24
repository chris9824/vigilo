import { LandingPage } from "@/components/landing/landing-page";

/**
 * Page d’accueil (Server Component uniquement — pas de "use client" ici).
 * Les métadonnées SEO sont définies dans `layout.tsx`.
 */
export default function HomePage() {
  return <LandingPage />;
}
