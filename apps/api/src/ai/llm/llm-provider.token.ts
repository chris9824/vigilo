export const LLM_PROVIDER = Symbol("LLM_PROVIDER");

export interface LlmJsonResult {
  /** Contenu JSON brut (objet unique) */
  rawJson: string;
  /** Identifiant du modèle utilisé (ou `mock`) */
  model: string;
}

export interface LlmProvider {
  /**
   * Appelle le LLM pour obtenir une réponse JSON unique validable par le schéma métier.
   */
  generateJson(input: {
    systemPrompt: string;
    userContent: string;
  }): Promise<LlmJsonResult>;
}
