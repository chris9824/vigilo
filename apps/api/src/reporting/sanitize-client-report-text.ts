/**
 * Nettoie le texte destiné au client : retire codes techniques, méta-prompts,
 * et motifs qui cassent le rendu « premium ».
 */

/** Motifs type REFERENTIEL_INTERNE (sans toucher aux mots français courants). */
const TECH_CODE = /\b[A-Z][A-Z0-9]+(?:_[A-Z0-9]+)+\b/g;

/** UUID v4 approximatif. */
const UUID_LIKE =
  /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g;

const META_PHRASES: Array<{ re: RegExp; replace: string }> = [
  { re: /Une phrase de conclusion\s*:\s*/gi, replace: "" },
  { re: /Comme demandé dans (?:le )?prompt\s*,?\s*/gi, replace: "" },
  { re: /Selon (?:les )?instructions (?:ci-dessus|fournies)\s*,?\s*/gi, replace: "" },
  { re: /Dans le cadre de cet exercice\s*,?\s*/gi, replace: "" },
  { re: /Voici (?:le |la )?(?:résumé|synthèse)\s+(?:demandé|demandée)\s*:\s*/gi, replace: "" },
];

function collapseWhitespace(s: string): string {
  return s.replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim();
}

/**
 * Applique le nettoyage sur une chaîne destinée au rapport PDF / interface.
 */
export function sanitizeClientReportText(input: string): string {
  let s = input;
  for (const { re, replace } of META_PHRASES) {
    s = s.replace(re, replace);
  }
  s = s.replace(TECH_CODE, "").replace(UUID_LIKE, "");
  s = s.replace(/\(\s*\)/g, "").replace(/\s+([.,;:])/g, "$1");
  return collapseWhitespace(s);
}

/**
 * Nettoie un tableau de lignes (warnings).
 */
export function sanitizeClientReportLines(lines: string[]): string[] {
  return lines
    .map((l) => sanitizeClientReportText(l))
    .filter((l) => l.length > 0);
}
