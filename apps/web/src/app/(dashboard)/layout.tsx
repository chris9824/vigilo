import { DashboardShell } from "@/components/dashboard-shell";

/** Force le rendu dynamique (évite des cas d’échec en pré-rendu avec la navigation client). */
export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
