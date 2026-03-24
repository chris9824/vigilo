import { ApiError, apiFetch } from "@/lib/api";
import type { OrganizationDto } from "@/lib/types";

type RouterReplace = { replace: (href: string) => void };

/**
 * Après login / register : onboarding si pas d’organisation.
 * Sinon redirection vers `redirectUrl` (lien profond) ou hub évaluation.
 */
export async function redirectAfterAuth(
  router: RouterReplace,
  redirectUrl?: string | null,
) {
  try {
    await apiFetch<OrganizationDto>("/api/organizations/me");
    if (redirectUrl && redirectUrl.startsWith("/")) {
      router.replace(redirectUrl);
    } else {
      router.replace("/dashboard");
    }
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      router.replace("/onboarding");
      return;
    }
    throw e;
  }
}
