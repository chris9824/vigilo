import type { Metadata } from "next";
import { AuthProvider } from "@/providers/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vigilo — Diagnostic cybersécurité pour PME",
    template: "%s | Vigilo",
  },
  description:
    "Évaluez votre posture cybersécurité : score structuré, priorités, rapport IA et PDF prêt à partager. Pensé pour les PME.",
  openGraph: {
    title: "Vigilo — Diagnostic cybersécurité pour PME",
    description:
      "Score clair, priorités et plans d’action — sans jargon inutile.",
    locale: "fr_FR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-vigilo-canvas font-sans text-vigilo-fg antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
