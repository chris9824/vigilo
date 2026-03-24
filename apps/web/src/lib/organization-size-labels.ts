import { OrganizationSize } from "@vigilo/shared";

export const ORGANIZATION_SIZE_LABELS: Record<OrganizationSize, string> = {
  [OrganizationSize.MICRO]: "Micro (1–9 salariés)",
  [OrganizationSize.SMALL]: "Petite (10–49)",
  [OrganizationSize.MEDIUM]: "Moyenne (50–249)",
  [OrganizationSize.LARGE]: "Grande (250–999)",
  [OrganizationSize.ENTERPRISE]: "Très grande (1000+)",
};

export function organizationSizeLabel(size: string | null): string {
  if (!size) return "—";
  const k = size as OrganizationSize;
  return ORGANIZATION_SIZE_LABELS[k] ?? size;
}
