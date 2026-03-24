/**
 * Intitulés homogènes pour le PDF (ton consultant, même niveau hiérarchique).
 */
export const PDF_SECTION = {
  /** Titre principal — page de garde */
  documentTitle: "Rapport de diagnostic cybersécurité",
  /** Sous-titre sous le titre principal */
  documentSubtitle: "Document de synthèse — Vigilo",
  /** Bloc informations organisation / évaluation */
  context: "Contexte de l’évaluation",
  /** Score global + risque */
  scoreOverview: "Vue d’ensemble du score",
  executiveSummary: "Résumé exécutif",
  scoresByTheme: "Scores par thématique",
  mainGaps: "Principaux écarts",
  quickWins: "Leviers rapides",
  priorities: "Thématiques prioritaires",
  resultsReading: "Lecture des résultats",
  plan30: "Plan d’action à 30 jours",
  plan90: "Plan d’action à 90 jours",
  notes: "Notes",
  legal: "Mentions légales",
} as const;

/** Note discrète (pied de page) — environnement de démonstration */
export const PDF_DEMO_FOOTNOTE =
  "Rapport généré dans un environnement de démonstration. La version de production permet une personnalisation plus avancée.";
