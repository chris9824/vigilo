/**
 * Segments de nom de fichier pour export PDF (Windows / macOS / navigateurs).
 * - accents retirés (NFD)
 * - espaces → tirets
 * - caractères interdits supprimés
 */

const WIN_INVALID = /[<>:"/\\|?*\u0000-\u001f]/g;

/**
 * Normalise un fragment (organisation, titre d’évaluation) pour un nom de fichier.
 */
export function sanitizeFilenameSegment(
  input: string | null | undefined,
  fallback: string,
  maxLen = 48,
): string {
  const raw = (input?.trim() || fallback)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  let s = raw
    .replace(WIN_INVALID, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");
  if (!s) s = fallback;
  if (s.length > maxLen) s = s.slice(0, maxLen).replace(/[-.]+$/g, "");
  return s || fallback;
}

export type VigiloPdfFilenameParts = {
  organizationName: string | null | undefined;
  assessmentTitle: string | null | undefined;
  generatedAt: Date;
};

/**
 * Format : Vigilo_Rapport_<Organisation>_<Evaluation>_<YYYY-MM-DD>_<HH-mm>.pdf
 */
export function buildVigiloPdfFilename(parts: VigiloPdfFilenameParts): string {
  const org = sanitizeFilenameSegment(parts.organizationName, "Organisation", 40);
  const evalSeg = sanitizeFilenameSegment(parts.assessmentTitle, "Evaluation", 40);
  const d = parts.generatedAt;
  const pad = (n: number) => n.toString().padStart(2, "0");
  const datePart = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const timePart = `${pad(d.getHours())}-${pad(d.getMinutes())}`;
  const name = `Vigilo_Rapport_${org}_${evalSeg}_${datePart}_${timePart}.pdf`;
  if (name.length <= 200) return name;
  return `${name.slice(0, 196)}.pdf`;
}
