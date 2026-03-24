/**
 * Retire les blocs Markdown \`\`\`json ... \`\`\` si le modèle les ajoute.
 */
export function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/im;
  const m = trimmed.match(fence);
  if (m?.[1]) {
    return m[1].trim();
  }
  return trimmed;
}
