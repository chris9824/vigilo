/**
 * Formatage des dates pour les PDF Vigilo (français, lisible, non ISO).
 * Fuseau : `VIGILO_REPORT_TIMEZONE` (défaut Europe/Paris) ou valeur IANA valide.
 */

const DEFAULT_TZ =
  typeof process !== "undefined" && process.env.VIGILO_REPORT_TIMEZONE
    ? process.env.VIGILO_REPORT_TIMEZONE
    : "Europe/Paris";

/**
 * Ex. : « Le 24 mars 2026 à 09 h 12 » (sans suffixe ISO).
 */
export function formatPdfDateTimeFr(
  d: Date,
  timeZone: string = DEFAULT_TZ,
): string {
  const day = d.toLocaleDateString("fr-FR", {
    timeZone,
    day: "numeric",
  });
  const month = d.toLocaleDateString("fr-FR", {
    timeZone,
    month: "long",
  });
  const year = d.toLocaleDateString("fr-FR", {
    timeZone,
    year: "numeric",
  });
  const hm = d.toLocaleTimeString("fr-FR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const hmFr = hm.replace(":", " h ");
  return `Le ${day} ${month} ${year} à ${hmFr}`;
}

/**
 * Même contenu sans le préfixe « Le » (ex. pour « Date du rapport : … »).
 */
export function formatPdfDateTimeInlineFr(
  d: Date,
  timeZone: string = DEFAULT_TZ,
): string {
  return formatPdfDateTimeFr(d, timeZone).replace(/^Le\s+/, "");
}

/**
 * Date seule (sans heure), pour en-têtes légers si besoin.
 */
export function formatPdfDateOnlyFr(
  d: Date,
  timeZone: string = DEFAULT_TZ,
): string {
  return d.toLocaleDateString("fr-FR", {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
