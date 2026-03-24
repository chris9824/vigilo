/**
 * Extrait le nom de fichier d’un en-tête Content-Disposition (RFC 5987 / classique).
 */
export function parseContentDispositionFilename(
  header: string | null | undefined,
): string | null {
  if (!header) return null;

  const utf8 = /filename\*=UTF-8''([^;\n]+)/i.exec(header);
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1].trim());
    } catch {
      return utf8[1].trim();
    }
  }

  const quoted = /filename\s*=\s*"((?:[^"\\]|\\.)*)"/i.exec(header);
  if (quoted) return quoted[1].replace(/\\"/g, '"');

  const plain = /filename\s*=\s*([^;\s]+)/i.exec(header);
  if (plain) return plain[1].replace(/^["']|["']$/g, "");

  return null;
}
