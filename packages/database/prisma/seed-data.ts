import { QuestionType } from "@prisma/client";

export type QuestionSeed = {
  code: string;
  text: string;
  type: QuestionType;
  order: number;
  helpText?: string;
  maxScore: number;
  scaleMin?: number | null;
  scaleMax?: number | null;
  options?: unknown[] | null;
};

export type CategorySeed = {
  code: string;
  title: string;
  description: string;
  order: number;
  weight: number;
  questions: QuestionSeed[];
};

export type RecommendationSeed = {
  code: string;
  categoryCode: string;
  title: string;
  description: string;
  order: number;
};

/** Référentiel MVP : 8 piliers cybersécurité PME. */
export const categoriesSeed: CategorySeed[] = [
  {
    code: "ACCESS",
    title: "Accès et identités",
    description:
      "Comptes, droits, authentification et gestion des accès aux systèmes.",
    order: 1,
    weight: 1.2,
    questions: [
      {
        code: "ACC-001",
        text: "Les comptes à privilèges (administrateur) sont-ils limités au strict nécessaire et nominatifs ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 1,
        maxScore: 10,
        options: [
          { id: "yes_named", label: "Oui, peu de comptes, nominatifs et suivis", score: 10 },
          { id: "partial", label: "Partiellement / comptes partagés", score: 5 },
          { id: "no", label: "Non / inconnu", score: 0 },
        ],
      },
      {
        code: "ACC-002",
        text: "Les accès sont-ils revus lors d’un départ ou d’un changement de rôle ?",
        type: QuestionType.BOOLEAN,
        order: 2,
        maxScore: 8,
      },
      {
        code: "ACC-003",
        text: "Existe-t-il une politique de mots de passe ou d’authentification pour les comptes métier ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 3,
        maxScore: 8,
        options: [
          { id: "doc", label: "Oui, documentée et connue", score: 8 },
          { id: "informal", label: "Informelle seulement", score: 4 },
          { id: "none", label: "Non", score: 0 },
        ],
      },
      {
        code: "ACC-004",
        text: "Sur une échelle de 1 à 5, comment jugez-vous la visibilité sur qui accède à quoi (annuaires, groupes, journaux) ?",
        type: QuestionType.SCALE,
        order: 4,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
      {
        code: "ACC-005",
        text: "Les accès distants (VPN, bureau à distance) sont-ils protégés par un second facteur ou un contrôle renforcé ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 5,
        maxScore: 10,
        options: [
          { id: "mfa", label: "Oui (MFA ou équivalent)", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non / N/A", score: 0 },
        ],
      },
    ],
  },
  {
    code: "PASSWORD_MFA",
    title: "Mots de passe et MFA",
    description:
      "Exigences sur les mots de passe, gestion centralisée et MFA.",
    order: 2,
    weight: 1.15,
    questions: [
      {
        code: "PWD-001",
        text: "Les mots de passe par défaut des équipements et logiciels sont-ils changés à l’installation ?",
        type: QuestionType.BOOLEAN,
        order: 1,
        maxScore: 8,
      },
      {
        code: "PWD-002",
        text: "Le MFA est-il activé sur les messageries cloud et les outils critiques (ex. Microsoft 365, Google) ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "all", label: "Oui, sur l’essentiel des services critiques", score: 10 },
          { id: "some", label: "Sur une partie seulement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "PWD-003",
        text: "Un gestionnaire de mots de passe est-il recommandé ou fourni aux employés ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 3,
        maxScore: 8,
        options: [
          { id: "yes", label: "Oui (outil ou politique claire)", score: 8 },
          { id: "planned", label: "En cours de déploiement", score: 4 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "PWD-004",
        text: "Les mots de passe ne sont-ils jamais réutilisés entre outils personnels et professionnels (règle comprise des équipes) ?",
        type: QuestionType.BOOLEAN,
        order: 4,
        maxScore: 6,
      },
      {
        code: "PWD-005",
        text: "Sur une échelle de 1 à 5, quelle est la maturité du renouvellement des mots de passe pour les comptes sensibles ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
  {
    code: "EMAIL_PHISHING",
    title: "Sécurité email et phishing",
    description:
      "Filtrage anti-spam, authentification des domaines et sensibilisation au phishing.",
    order: 3,
    weight: 1.1,
    questions: [
      {
        code: "EML-001",
        text: "Un filtrage anti-spam / anti-malware est-il actif sur la messagerie ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 1,
        maxScore: 10,
        options: [
          { id: "cloud", label: "Oui (fournisseur cloud ou passerelle)", score: 10 },
          { id: "basic", label: "Basique / partiel", score: 5 },
          { id: "no", label: "Non / inconnu", score: 0 },
        ],
      },
      {
        code: "EML-002",
        text: "SPF, DKIM ou DMARC sont-ils configurés pour le domaine d’envoi principal ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, au moins en partie et surveillé", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non / inconnu", score: 0 },
        ],
      },
      {
        code: "EML-003",
        text: "Les utilisateurs signalent-ils les courriels suspects (bouton ou procédure) ?",
        type: QuestionType.BOOLEAN,
        order: 3,
        maxScore: 6,
      },
      {
        code: "EML-004",
        text: "Une procédure existe-t-elle en cas de compromission présumée d’une boîte mail ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 4,
        maxScore: 8,
        options: [
          { id: "yes", label: "Oui, documentée", score: 8 },
          { id: "informal", label: "Informelle", score: 3 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "EML-005",
        text: "Sur une échelle de 1 à 5, comment évaluez-vous la préparation face au phishing (procédures + sensibilisation) ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
  {
    code: "DEVICES",
    title: "Appareils et postes",
    description:
      "Postes de travail, mobiles, chiffrement disque et mises à jour.",
    order: 4,
    weight: 1.05,
    questions: [
      {
        code: "DEV-001",
        text: "Les postes critiques sont-ils sous inventaire (liste à jour ou outil de gestion) ?",
        type: QuestionType.BOOLEAN,
        order: 1,
        maxScore: 8,
      },
      {
        code: "DEV-002",
        text: "Le chiffrement du disque est-il exigé sur les ordinateurs portables ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, vérifié ou standard déployé", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "DEV-003",
        text: "Quels périmètres sont couverts par des mises à jour automatiques ou pilotées ? (plusieurs choix possibles)",
        type: QuestionType.MULTI_CHOICE,
        order: 3,
        helpText: "Le scoring appliquera une pondération sur la base des options choisies.",
        maxScore: 10,
        options: [
          { id: "os", label: "Système d’exploitation", score: 4 },
          { id: "apps", label: "Applications critiques (navigateur, bureautique)", score: 4 },
          { id: "mobile", label: "Appareils mobiles gérés", score: 2 },
        ],
      },
      {
        code: "DEV-004",
        text: "Les postes hors domaine ou personnels accédant aux données sont-ils encadrés (politique ou contrôle) ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 4,
        maxScore: 8,
        options: [
          { id: "yes", label: "Oui, politique claire", score: 8 },
          { id: "partial", label: "Partiellement", score: 4 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "DEV-005",
        text: "Sur une échelle de 1 à 5, comment jugez-vous la rapidité d’application des correctifs critiques ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
  {
    code: "BACKUP",
    title: "Sauvegardes",
    description:
      "Fréquence, stockage hors site et tests de restauration.",
    order: 5,
    weight: 1.1,
    questions: [
      {
        code: "BAK-001",
        text: "Les données critiques sont-elles sauvegardées automatiquement selon une fréquence définie ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 1,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, plan documenté", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "BAK-002",
        text: "Une copie est-elle conservée hors site ou sur un cloud distinct du production ?",
        type: QuestionType.BOOLEAN,
        order: 2,
        maxScore: 10,
      },
      {
        code: "BAK-003",
        text: "Des tests de restauration ou de cohérence sont-ils réalisés au moins annuellement ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 3,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, avec preuves ou compte-rendu", score: 10 },
          { id: "rare", label: "Rarement", score: 3 },
          { id: "no", label: "Jamais / inconnu", score: 0 },
        ],
      },
      {
        code: "BAK-004",
        text: "Le temps de retour acceptable (RTO) ou les données à protéger en priorité sont-ils identifiés ?",
        type: QuestionType.BOOLEAN,
        order: 4,
        maxScore: 6,
      },
      {
        code: "BAK-005",
        text: "Sur une échelle de 1 à 5, comment jugez-vous la confiance dans vos sauvegardes en cas d’incident majeur ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
  {
    code: "SENSITIVE_DATA",
    title: "Données sensibles",
    description:
      "Classification, accès, chiffrement et cycle de vie des données.",
    order: 6,
    weight: 1.1,
    questions: [
      {
        code: "DAT-001",
        text: "Les données les plus sensibles (clients, RH, santé, financier) sont-elles identifiées ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 1,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, liste ou classification", score: 10 },
          { id: "informal", label: "Informellement", score: 4 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "DAT-002",
        text: "Le chiffrement au repos ou en transit est-il appliqué aux supports et canaux concernés ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, pour les cas identifiés", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "DAT-003",
        text: "Une politique de rétention / destruction des données existe-t-elle ?",
        type: QuestionType.BOOLEAN,
        order: 3,
        maxScore: 6,
      },
      {
        code: "DAT-004",
        text: "Les transferts vers des tiers (hébergeur, sous-traitant) sont-ils encadrés contractuellement ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 4,
        maxScore: 8,
        options: [
          { id: "yes", label: "Oui, clauses et revues", score: 8 },
          { id: "partial", label: "Partiellement", score: 4 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "DAT-005",
        text: "Sur une échelle de 1 à 5, comment jugez-vous la maîtrise des accès aux dossiers partagés (droits, arborescence) ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
      {
        code: "DAT-006",
        text: "Les supports amovibles ou copies hors cloud sont-ils encadrés (politique ou interdiction) ?",
        type: QuestionType.BOOLEAN,
        order: 6,
        maxScore: 6,
      },
    ],
  },
  {
    code: "INCIDENT_RESPONSE",
    title: "Réponse aux incidents",
    description:
      "Détection, escalade, conservation de preuves et reprise d’activité.",
    order: 7,
    weight: 1.1,
    questions: [
      {
        code: "INC-001",
        text: "Un point de contact ou une procédure pour signaler un incident de sécurité est-elle connue des employés ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 1,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, affichée ou dans l’intranet", score: 10 },
          { id: "informal", label: "Informelle seulement", score: 4 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "INC-002",
        text: "Des journaux critiques (connexion, messagerie, pare-feu) sont-ils conservés et accessibles en enquête ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, durée définie", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "INC-003",
        text: "Un scénario simple de continuité (PMA / PRA léger) existe-t-il pour un incident majeur ?",
        type: QuestionType.BOOLEAN,
        order: 3,
        maxScore: 8,
      },
      {
        code: "INC-004",
        text: "Avez-vous déjà testé ou simulé une restauration après incident (tabletop ou exercice) ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 4,
        maxScore: 8,
        options: [
          { id: "yes", label: "Oui, récemment", score: 8 },
          { id: "old", label: "Il y a longtemps", score: 3 },
          { id: "no", label: "Jamais", score: 0 },
        ],
      },
      {
        code: "INC-005",
        text: "Sur une échelle de 1 à 5, comment jugez-vous la préparation à coordonner prestataires, assurance et autorités ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
  {
    code: "AWARENESS",
    title: "Sensibilisation employés",
    description:
      "Formation, communication et culture de sécurité au quotidien.",
    order: 8,
    weight: 0.95,
    questions: [
      {
        code: "AWA-001",
        text: "Une sensibilisation à la cybersécurité a-t-elle eu lieu au cours des 12 derniers mois ?",
        type: QuestionType.BOOLEAN,
        order: 1,
        maxScore: 8,
      },
      {
        code: "AWA-002",
        text: "Les nouveaux arrivants reçoivent-ils des consignes de base (mots de passe, phishing, données) ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 2,
        maxScore: 10,
        options: [
          { id: "yes", label: "Oui, intégration formalisée", score: 10 },
          { id: "partial", label: "Partiellement", score: 5 },
          { id: "no", label: "Non", score: 0 },
        ],
      },
      {
        code: "AWA-003",
        text: "La direction communique-t-elle ponctuellement sur les risques numériques (campagnes, rappels) ?",
        type: QuestionType.SINGLE_CHOICE,
        order: 3,
        maxScore: 8,
        options: [
          { id: "often", label: "Oui, plusieurs fois par an", score: 8 },
          { id: "yearly", label: "Environ une fois par an", score: 4 },
          { id: "rare", label: "Rarement / jamais", score: 0 },
        ],
      },
      {
        code: "AWA-004",
        text: "Existe-t-il un canal simple pour poser une question sécurité sans crainte de sanction immédiate ?",
        type: QuestionType.BOOLEAN,
        order: 4,
        maxScore: 6,
      },
      {
        code: "AWA-005",
        text: "Sur une échelle de 1 à 5, comment évaluez-vous la culture « signaler plutôt que cacher » en cas d’erreur ?",
        type: QuestionType.SCALE,
        order: 5,
        maxScore: 5,
        scaleMin: 1,
        scaleMax: 5,
      },
    ],
  },
];

export const recommendationsSeed: RecommendationSeed[] = [
  {
    code: "REC-ACCESS-01",
    categoryCode: "ACCESS",
    title: "Réduire les comptes privilégiés",
    description:
      "Identifier les comptes admin, les rendre nominatifs et documenter les accès à renouveler à chaque changement de rôle.",
    order: 1,
  },
  {
    code: "REC-ACCESS-02",
    categoryCode: "ACCESS",
    title: "Journaliser les accès sensibles",
    description:
      "Conserver et consulter périodiquement les journaux des systèmes critiques pour détecter les usages anormaux.",
    order: 2,
  },
  {
    code: "REC-PWD-01",
    categoryCode: "PASSWORD_MFA",
    title: "Prioriser le MFA sur l’administration",
    description:
      "Activer le MFA sur les consoles cloud, VPN et messagerie avant d’étendre aux comptes métiers.",
    order: 1,
  },
  {
    code: "REC-PWD-02",
    categoryCode: "PASSWORD_MFA",
    title: "Déployer un gestionnaire de mots de passe",
    description:
      "Choisir un outil adapté à la PME, former les équipes et interdire le partage de coffres personnels pour le professionnel.",
    order: 2,
  },
  {
    code: "REC-EML-01",
    categoryCode: "EMAIL_PHISHING",
    title: "Renforcer SPF / DKIM / DMARC",
    description:
      "Mettre en place progressivement les enregistrements DNS et surveiller les rapports DMARC pour réduire l’usurpation.",
    order: 1,
  },
  {
    code: "REC-EML-02",
    categoryCode: "EMAIL_PHISHING",
    title: "Exercices anti-phishing légers",
    description:
      "Simulations courtes avec feedback pédagogique plutôt que sanction immédiate pour favoriser la confiance.",
    order: 2,
  },
  {
    code: "REC-DEV-01",
    categoryCode: "DEVICES",
    title: "Standard poste « durci »",
    description:
      "Baseline : chiffrement disque, pare-feu actif, antivirus à jour et politique de mise à jour mensuelle minimum.",
    order: 1,
  },
  {
    code: "REC-DEV-02",
    categoryCode: "DEVICES",
    title: "Inventaire et fin de vie",
    description:
      "Recenser les postes et dates de fin de support OS ; planifier remplacement ou isolement des équipements obsolètes.",
    order: 2,
  },
  {
    code: "REC-BAK-01",
    categoryCode: "BACKUP",
    title: "Règle 3-2-1 simplifiée",
    description:
      "Trois copies, deux supports, une hors ligne ou hors site — adaptée à la taille de l’organisation.",
    order: 1,
  },
  {
    code: "REC-BAK-02",
    categoryCode: "BACKUP",
    title: "Tester la restauration",
    description:
      "Planifier un test annuel documenté (fichiers critiques + VM ou base) et mesurer le temps réel de récupération.",
    order: 2,
  },
  {
    code: "REC-DAT-01",
    categoryCode: "SENSITIVE_DATA",
    title: "Cartographier les données sensibles",
    description:
      "Lister les emplacements (partages, SaaS, exports) et définir qui peut accéder à quoi, avec révision annuelle.",
    order: 1,
  },
  {
    code: "REC-DAT-02",
    categoryCode: "SENSITIVE_DATA",
    title: "Clauses avec les sous-traitants",
    description:
      "Ajouter confidentialité, localisation des données et notification d’incident dans les contrats et annexes DPA.",
    order: 2,
  },
  {
    code: "REC-INC-01",
    categoryCode: "INCIDENT_RESPONSE",
    title: "Fiche d’escalade",
    description:
      "Une page avec numéros utiles (hébergeur, fournisseur messagerie, assurance cyber) et premiers gestes à ne pas faire.",
    order: 1,
  },
  {
    code: "REC-INC-02",
    categoryCode: "INCIDENT_RESPONSE",
    title: "Conserver les preuves",
    description:
      "Ne pas éteindre brutalement les machines compromises sans photo des écrans / export des journaux si possible.",
    order: 2,
  },
  {
    code: "REC-AWA-01",
    categoryCode: "AWARENESS",
    title: "Micro-formations courtes",
    description:
      "Sessions de 15 minutes sur le phishing et les données personnelles, renouvelées selon les incidents observés.",
    order: 1,
  },
  {
    code: "REC-AWA-02",
    categoryCode: "AWARENESS",
    title: "Rappels de la direction",
    description:
      "Courts messages de la direction sur les bonnes pratiques renforcent la priorité sécurité sans alourdir la formation.",
    order: 2,
  },
];
