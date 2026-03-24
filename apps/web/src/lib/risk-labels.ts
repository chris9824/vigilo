export function riskLevelLabel(level: string): string {
  switch (level) {
    case "LOW":
      return "Faible";
    case "MEDIUM":
      return "Modéré";
    case "HIGH":
      return "Élevé";
    case "CRITICAL":
      return "Critique";
    default:
      return level;
  }
}
