import type { LlmJsonResult, LlmProvider } from "./llm-provider.token";

type NarrativePayload = {
  organisation?: { nom?: string; secteur?: string | null };
  evaluation?: { titre?: string };
  scoreGlobal?: { valeurSur100?: number; niveauRisqueLibelle?: string };
  priorites?: Array<{ rang: number; theme: string; scoreSur100: number }>;
  principauxEcarts?: Array<{ theme: string; scoreSur100: number }>;
  domaines?: Array<{ libelle: string; scoreSur100: number }>;
  leviersRapides?: Array<{
    theme: string;
    scoreSur100: number;
    actionsConcretes?: string[];
  }>;
};

function extractNarrativePayloadJson(userContent: string): NarrativePayload | null {
  const marker = "Contexte métier et scores";
  const idx = userContent.indexOf(marker);
  const start =
    idx >= 0 ? userContent.indexOf("{", idx) : userContent.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < userContent.length; i++) {
    const ch = userContent[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(userContent.slice(start, i + 1)) as NarrativePayload;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function formatThemesList(
  items: Array<{ theme?: string; libelle?: string }> | undefined,
  max: number,
): string {
  if (!items?.length) return "les domaines couverts par le questionnaire";
  return items
    .slice(0, max)
    .map((x) => x.theme ?? x.libelle ?? "")
    .filter(Boolean)
    .join(", ");
}

function formatLeviersSection(
  leviers: NarrativePayload["leviersRapides"],
): string {
  if (!leviers?.length) {
    return "Les leviers rapides identifiés méritent un point d’attention ciblé : prioriser deux actions courtes par thème et en mesurer l’effet sous trente jours.";
  }
  return leviers
    .map((lv, idx) => {
      const actions = lv.actionsConcretes?.length
        ? lv.actionsConcretes.map((a) => `• ${a}`).join("\n")
        : `• Formaliser une action prioritaire sur « ${lv.theme} » avec un responsable et une date cible.`;
      return `**${idx + 1}. ${lv.theme}** (${lv.scoreSur100}/100)\n${actions}`;
    })
    .join("\n\n");
}

/**
 * Fournisseur local sans appel réseau : JSON valide, ton aligné sur le prompt v3.
 * Les scores et thèmes sont repris du payload narratif pour une démo réaliste.
 */
export class MockLlmProvider implements LlmProvider {
  async generateJson(input: {
    systemPrompt: string;
    userContent: string;
  }): Promise<LlmJsonResult> {
    void input.systemPrompt;
    const p = extractNarrativePayloadJson(input.userContent);

    const org = p?.organisation?.nom ?? "votre organisation";
    const titreEval = p?.evaluation?.titre ?? "cette évaluation";
    const score = p?.scoreGlobal?.valeurSur100 ?? 0;
    const risk = p?.scoreGlobal?.niveauRisqueLibelle ?? "non déterminé";
    const secteur = p?.organisation?.secteur ?? "votre secteur";

    const topThemes = formatThemesList(p?.principauxEcarts, 3);
    const prioLines =
      p?.priorites?.map(
        (x) => `**${x.rang}.** ${x.theme} — ${x.scoreSur100}/100`,
      ) ?? [];
    const prioBlock =
      prioLines.length > 0
        ? prioLines.join("\n")
        : "Les priorités seront précisées à partir du détail des scores par domaine.";

    const executiveSummary = `## Synthèse à l’attention de la direction

**${org}** affiche une posture évaluée à **${score}/100**, avec un niveau de risque **${risk}**. Ce diagnostic s’appuie sur l’évaluation « ${titreEval} » et vise un arbitrage réaliste pour ${secteur}.

Les écarts les plus marquants concernent : ${topThemes}. L’objectif est de concentrer budget et temps sur quelques chantiers mesurables plutôt que de disperser les efforts.

**Priorités**

${prioBlock}

Ce rapport sert de base pour décider qui pilote quoi, avec quels délais, et comment suivre les progrès sans sur-documenter l’entreprise.`;

    const leviersBlock = formatLeviersSection(p?.leviersRapides);

    const businessFriendlyExplanation = `Les résultats traduisent la maturité actuelle sur les grands piliers de la cybersécurité en PME. Un score de **${score}/100** indique à la fois des points d’appui et des zones où l’exposition reste sensible (incidents, indisponibilité, fuite d’informations) si aucune action n’est menée.

Les thèmes ${topThemes} appellent une lecture opérationnelle : procédures, habitudes et contrôles simples font souvent la différence avant d’investir dans des solutions lourdes.

**Leviers rapides (pistes concrètes par thématique)**

${leviersBlock}

L’intérêt du diagnostic est de **prioriser** : avancer par étapes courtes, avec des preuves de réussite à chaque fois.`;

    const actionPlan30Days = `**Plan 30 jours — exécution**

1. **Cadrage** — Réunion direction / référent technique (1 h) : valider les priorités ci-dessus, désigner un pilote et un rythme de suivi (toutes les deux semaines).
2. **Premiers gestes** — Sur chaque levier rapide, retenir une action courte issue des pistes listées et la mettre au calendrier avec un livrable (preuve, capture, compte rendu d’une page).
3. **Rôles et escalade** — Documenter en une page qui décide quoi en cas d’incident ou de suspicion (même schéma pour le phishing et l’accès distant).
4. **Mesure** — Choisir deux indicateurs simples (ex. test de sauvegarde, MFA activé sur les comptes sensibles) pour vérifier la progression à l’échéance.
5. **Appui ponctuel** — Identifier si un accompagnement externe ciblé est nécessaire sur un seul thème critique, plutôt qu’un audit global prématuré.

Chaque action doit rester traçable et proportionnée à la taille de l’équipe.`;

    const actionPlan90Days = `**Plan 90 jours — structurer et consolider**

**Phase 1 — Stabiliser (jours 1 à 45)**  
Poursuivre les correctifs sur les domaines prioritaires, consolider les procédures initiées au premier mois et tenir un comité de pilotage mensuel.

**Phase 2 — Structurer (jours 45 à 75)**  
Renforcer la gouvernance : inventaire des actifs sensibles, règles d’accès, sauvegardes et sensibilisation adaptée aux profils (finance, direction, terrain).

**Phase 3 — Consolider (jours 75 à 90)**  
Mesurer l’amélioration sur les indicateurs choisis, ajuster le plan, et décider si un exercice de simulation ou un regard externe ciblé est pertinent.

Ce rythme reste compatible avec une PME : régularité et visibilité plutôt que surcharge documentaire.`;

    const payload = {
      executiveSummary,
      businessFriendlyExplanation,
      actionPlan30Days,
      actionPlan90Days,
      warnings: [
        "Ce document ne remplace pas un audit sur site ni un avis juridique ; validez les engagements avec vos équipes et conseils.",
      ],
    };

    return {
      rawJson: JSON.stringify(payload),
      model: "mock",
    };
  }
}
