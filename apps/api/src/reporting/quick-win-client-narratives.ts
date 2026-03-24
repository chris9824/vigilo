/**
 * Pistes d’action concrètes par code de catégorie référentiel (usage interne).
 * Les codes ne doivent jamais être affichés dans le PDF ou le rapport client.
 */

const DEFAULT_ACTIONS = [
  "Identifier un référent et un créneau de suivi bimensuel sur ce thème.",
  "Documenter l’existant en une page (qui fait quoi, quels outils) puis cibler une première amélioration mesurable.",
  "Valider le niveau d’effort avec la direction avant d’engager des achats ou prestations.",
];

const BY_CODE: Record<string, string[]> = {
  ACCESS: [
    "Dresser la liste des comptes administrateurs et supprimer ou renommer les comptes partagés évidents.",
    "Activer le MFA sur l’accès distant (VPN, bureau à distance) et sur les consoles d’administration.",
    "Planifier une revue des droits à chaque départ ou changement de rôle (fiche courte suffit).",
  ],
  PASSWORD_MFA: [
    "Déployer ou imposer un gestionnaire de mots de passe pour les équipes les plus exposées.",
    "Activer le MFA sur la messagerie et les outils cloud critiques (priorité absolue sur les comptes sensibles).",
    "Remplacer les mots de passe par défaut sur équipements et comptes techniques restés en configuration usine.",
  ],
  EMAIL_PHISHING: [
    "Configurer ou renforcer SPF, DKIM et DMARC sur le domaine d’envoi, avec une surveillance des rapports.",
    "Mettre en place un point de contact clair pour signaler un courriel suspect et tester une sensibilisation courte (15 min).",
    "Réviser la procédure en cas de boîte compromise (isolement, changement de secret, notification).",
  ],
  DEVICES: [
    "Vérifier que les portables sensibles ont le chiffrement disque activé et qu’un inventaire à jour existe.",
    "Uniformiser les mises à jour automatiques (OS et navigateur) sur les postes critiques.",
    "Définir une règle simple pour les appareils personnels (accès messagerie / données selon le profil).",
  ],
  BACKUP: [
    "Tester une restauration réelle (fichier ou machine) et noter le délai constaté.",
    "Séparer physiquement ou logiquement une copie des sauvegardes (protection ransomware).",
    "Clarifier qui déclenche et valide les restaurations, et à quelle fréquence les sauvegardes sont contrôlées.",
  ],
  SENSITIVE_DATA: [
    "Cartographier où se trouvent les données les plus sensibles (fichiers, CRM, courriels).",
    "Restreindre l’accès par rôle et tracer les partages externes (liens, dossiers cloud).",
    "Prévoir une règle de rétention / destruction pour les copies inutiles.",
  ],
  INCIDENT_RESPONSE: [
    "Tenir à jour une fiche incident d’une page (contacts, décisions, qui appeler).",
    "Désigner un décideur et un suppléant pour les heures critiques (soir / fin de semaine).",
    "Planifier un exercice de simulation courte (tabletop) avec les rôles clés.",
  ],
  AWARENESS: [
    "Programmer un module court et récurrent (phishing, mots de passe, signalement) plutôt qu’une formation annuelle unique.",
    "Adapter le message aux profils (comptabilité, direction, terrain) avec des exemples concrets.",
    "Mesurer l’effet (quiz, taux de signalement, retours terrain) pour ajuster le contenu.",
  ],
};

export function getQuickWinActionsForCategoryCode(code: string): string[] {
  const list = BY_CODE[code];
  if (list?.length) return [...list];
  return [...DEFAULT_ACTIONS];
}
