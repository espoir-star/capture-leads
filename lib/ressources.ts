/**
 * ═══════════════════════════════════════════════════════════════
 *  CONFIG DES RESSOURCES — 1 bloc = 1 page de capture
 * ═══════════════════════════════════════════════════════════════
 *
 *  Contenu des pages uniquement. Le mapping CRM (liste Brevo, verticale,
 *  sous-secteur) est côté serveur dans config/leadMagnets.ts.
 *
 *  Pour créer une nouvelle ressource :
 *  1. Ajouter un bloc ci-dessous (copier la structure d'un existant)
 *  2. Créer la liste correspondante dans Brevo → noter son ID
 *  3. Ajouter l'entrée dans config/leadMagnets.ts (listId, verticale…)
 *  4. (Optionnel) Ajouter une image de partage dans /public/covers/
 *  5. npm test (vérifie la cohérence) puis git push
 *
 *  ⚠️ RÈGLE ABSOLUE : chaque affirmation factuelle (chiffres, noms
 *  d'outils, méthodes) doit être VÉRIFIÉE avant mise en ligne.
 *  Pas d'extrapolation. Voir incident Pennylane.
 */

import type { MerciAgenda } from "@/config/rdvPages";

export type StylePage = "modal" | "page";

export interface Ressource {
  /** Slug dans l'URL : /r/[slug] */
  slug: string;
  /** Badge au-dessus du titre (ex: "GUIDE GRATUIT") */
  badge: string;
  /** Titre principal. Utiliser <accent> pour la partie en vert. */
  titre: string;
  /** Sous-titre : à qui + ce que contient la ressource, concret */
  sousTitre: string;
  /** 3-4 pills de valeur scannables. Uniquement des faits vérifiés. */
  pills: string[];
  /** Lien vers la ressource (Notion, artifact Claude, PDF...) */
  urlRessource: string;
  /** "modal" = form au centre sur fond flouté / "page" = landing 2 colonnes */
  style: StylePage;
  /** Image OG pour la preview LinkedIn (dans /public/covers/), optionnel */
  cover?: string;
  /** Texte du bouton de soumission */
  cta?: string;

  /* ── Champs optionnels pour un contenu plus riche que pills ──── */

  /** Paragraphe(s) affiché(s) après le sous-titre principal */
  paragraphes?: string[];
  /** Mini-carte "titre du guide" affichée au-dessus du formulaire (ex: durée de lecture) */
  resourceCard?: { titre: string; description?: string; meta: string };
  /** Points détaillés (titre en gras + description). Remplace les pills si présent. */
  points?: { titre: string; description?: string }[];
  /** Encadré d'alerte/insight affiché après les points */
  encadre?: { titre: string; texte: string };
  /** Signature en bas de page (remplace la ligne par défaut) */
  signature?: string;
  /**
   * Personnalisation de la page merci (remplace le titre/texte par défaut).
   * Ne jamais promettre un délai d'email : la page ignore l'état de l'envoi.
   * ctaTitre/ctaTexte personnalisent le second bloc (relance call) ;
   * ctaTexte omis = texte par défaut, ctaTexte: "" = pas de texte sous le titre.
   */
  merci?: {
    titre?: string;
    texte?: string;
    ctaTitre?: string;
    ctaTexte?: string;
    /** Agenda de la page merci (config/rdvPages.ts, MERCI_AGENDAS) : pré-audit par défaut */
    agenda?: MerciAgenda;
  };
}

export const RESSOURCES: Record<string, Ressource> = {
  /* ─────────────────────────────────────────────────────────────
   * Revue de dossier à partir du FEC (post du 22/11/2026, lien rv1, mot clé REVUE),
   * experts-comptables. Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "revue-dossier-fec": {
    slug: "revue-dossier-fec",
    badge: "RESSOURCE GRATUITE",
    titre: "Chargez le FEC, <accent>voyez ce qu'il faut vérifier</accent> sur le dossier.",
    sousTitre:
      "Pour les experts-comptables et leurs collaborateurs. Le skill Claude qui crée un tableau de bord de revue de dossier, avec un onglet pour charger le FEC\u00a0: intégrité des écritures, soldes anormaux, doublons possibles, balance âgée, activité et cohérences.",
    resourceCard: {
      titre: "Revue de dossier : le tableau de bord qui analyse le FEC",
      description: "Le skill Claude, les 6 onglets du tableau de bord et le prompt pour une autre IA.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["1 skill Claude prêt à installer", "6 onglets, plus de 25 contrôles", "Le FEC reste dans votre navigateur", "Pré-audit 100 % gratuit"],
    urlRessource: "/g/revue-dossier-fec",
    style: "modal",
    cta: "Recevoir le tableau de bord",
    signature: "Espoir Mwami · Althoce",
    merci: { titre: "Votre ressource est dans votre boîte mail." },
  },
  "claude-sage": {
    slug: "claude-sage",
    badge: "RESSOURCE GRATUITE",
    titre: "Une matinée de saisie par dossier, <accent>préparée en quelques minutes</accent> dans Sage.",
    sousTitre:
      "Pour les experts-comptables et leurs collaborateurs. Votre IA travaille directement dans Sage via le MCP Sage développé par Althoce, avec Claude, ChatGPT ou Copilot : la démo en live sur un vrai dossier, et les 10 prompts que j'utilise, de la lecture des pièces au contrôle de la TVA.",
    resourceCard: {
      titre: "L'IA dans Sage : la démo en live et les 10 prompts",
      description: "Pièces, comptes de tiers, écritures, lettrage, balance et TVA, via le MCP Sage d'Althoce : la démo à réserver et les 10 prompts.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["Démo en live, 100\u00a0% gratuite", "Claude, ChatGPT ou Copilot", "10 prompts prêts à copier", "Sage 100, Sage 300, Génération Experts"],
    urlRessource: "/g/claude-sage",
    style: "modal",
    cta: "Recevoir les 10 prompts",
    signature: "Espoir Mwami · Althoce",
    // Le post promet une démo : la page merci ouvre l'agenda de la démo des connecteurs (Espoir, 01/12)
    merci: {
      titre: "Votre ressource est dans votre boîte mail.",
      agenda: "demo-connecteurs",
      ctaTitre: "Voir votre IA travailler dans Sage, en live\u00a0?",
      ctaTexte:
        "30 minutes en visio, sur un vrai dossier\u00a0: l'IA lit les pièces, crée les tiers, propose les écritures et lettre dans Sage, via le MCP Sage d'Althoce. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Le cabinet d'expertise comptable dans Claude (post du 16/12/2026 « La saison des bilans,
   * c'est 3 mois de rush »), experts-comptables, dirigeants de cabinet, collaborateurs.
   * 10 agents à installer, 12 prompts, 8 routines, 5 workflows ; les 15 agents qui agissent
   * dans les logiciels sont sur La Centrale (même schéma que la Direction financière) :
   * la page merci ouvre la démo de La Centrale. Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "cabinet-expertise-comptable-claude": {
    slug: "cabinet-expertise-comptable-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre cabinet d'expertise comptable dans Claude\u00a0: <accent>5 pôles, 25 agents.</accent>",
    sousTitre:
      "Pour les experts-comptables, dirigeants de cabinet et collaborateurs. Production, révision, fiscal, social, relation client\u00a0: 10 agents à installer dans Claude, 12 prompts, 8 routines, 5 workflows et la fiche cabinet que tous les agents lisent. Avec la démo de La Centrale, notre plateforme d'IA souveraine, pour les agents qui agissent dans vos logiciels.",
    resourceCard: {
      titre: "Le cabinet d'expertise comptable dans Claude\u00a0: 5 pôles, 25 agents, 50 ressources",
      description: "10 agents prêts à installer, 12 prompts, 8 routines, 5 workflows, la fiche cabinet et le guide pour brancher votre logiciel.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["10 agents prêts à installer", "12 prompts, 8 routines, 5 workflows", "La fiche cabinet à remplir une fois", "Démo de La Centrale, 100\u00a0% gratuite"],
    urlRessource: "/g/cabinet-expertise-comptable-claude",
    style: "modal",
    cta: "Recevoir les 50 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 50 ressources sont dans votre boîte mail.",
      agenda: "demo-centrale",
      ctaTitre: "Voir La Centrale, notre plateforme d'IA souveraine, en démo\u00a0?",
      ctaTexte:
        "30 minutes en visio\u00a0: les agents qui saisissent, lettrent, préparent les déclarations et relancent dans vos logiciels, avec les données de vos clients hébergées en France ou chez vous. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Le service paie dans Claude (post du 18/12/2026 « La paie de fin de mois : 3 jours de variables,
   * de contrôles et de déclarations », lien pa1, mot clé PAIE) : 5 pôles, 20 agents, 40 ressources,
   * la fiche dossier et la méthode RGPD. Même schéma que le Cabinet : démo de La Centrale sur la page
   * merci. Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "service-paie-claude": {
    slug: "service-paie-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre service paie dans Claude\u00a0: <accent>5 pôles, 20 agents.</accent>",
    sousTitre:
      "Pour les experts-comptables, gestionnaires et responsables de paie, RAF. Variables, bulletins, entrées et sorties, déclarations, questions des salariés\u00a0: 10 agents à installer dans Claude, 10 prompts, 6 routines, 4 workflows, la fiche dossier et la méthode RGPD. Avec la démo de La Centrale, notre plateforme d'IA souveraine, pour les agents qui agissent dans vos logiciels.",
    resourceCard: {
      titre: "Le service paie dans Claude\u00a0: 5 pôles, 20 agents, 40 ressources",
      description: "10 agents prêts à installer, 10 prompts, 6 routines, 4 workflows, la fiche dossier et la méthode RGPD pour masquer les données des salariés.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["10 agents prêts à installer", "10 prompts, 6 routines, 4 workflows", "La méthode RGPD pour les données des salariés", "Démo de La Centrale, 100\u00a0% gratuite"],
    urlRessource: "/g/service-paie-claude",
    style: "modal",
    cta: "Recevoir les 40 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 40 ressources sont dans votre boîte mail.",
      agenda: "demo-centrale",
      ctaTitre: "Voir La Centrale, notre plateforme d'IA souveraine, en démo\u00a0?",
      ctaTexte:
        "30 minutes en visio\u00a0: les agents qui saisissent les variables, déposent la DSN et envoient les bulletins dans vos logiciels, avec les données des salariés hébergées en France ou chez vous. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * La révision d'un dossier dans Claude (post du 23/12/2026 « Réviser un dossier : 2 jours. Avec
   * 12 agents dans Claude, un par cycle : 2 heures », lien rc1, mot clé RÉVISION) : 11 cycles,
   * 12 agents à installer, 30 ressources, la méthode du cabinet. Les agents sont « branchés sur votre
   * logiciel comptable » : la page merci ouvre la démo du connecteur (comme Sage et les sources
   * officielles). Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "revision-comptable-claude": {
    slug: "revision-comptable-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Réviser un dossier dans Claude\u00a0: <accent>11 cycles, 12 agents.</accent>",
    sousTitre:
      "Pour les experts-comptables, chefs de mission et collaborateurs. Un agent par cycle, de la trésorerie aux charges et produits, et un pour la note de synthèse\u00a0: 12 agents à installer dans Claude, 10\u00a0prompts, 5 routines, 3 workflows, la méthode du cabinet et le guide pour les brancher sur votre logiciel comptable.",
    resourceCard: {
      titre: "La révision d'un dossier dans Claude\u00a0: 11 cycles, 12 agents, 30\u00a0ressources",
      description: "12 agents prêts à installer, 10 prompts, 5 routines, 3 workflows, la méthode du cabinet à renseigner une fois et le guide pour brancher votre logiciel comptable.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["12 agents prêts à installer", "10 prompts, 5 routines, 3 workflows", "Votre méthode, renseignée une fois", "Démo du connecteur, 100\u00a0% gratuite"],
    urlRessource: "/g/revision-comptable-claude",
    style: "modal",
    cta: "Recevoir les 30 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 30 ressources sont dans votre boîte mail.",
      agenda: "demo-connecteurs",
      ctaTitre: "Voir les agents réviser un dossier, branchés sur un logiciel comptable\u00a0?",
      ctaTexte:
        "30 minutes en visio, sur un dossier de démonstration\u00a0: le connecteur lit la balance et le grand livre, les agents passent les cycles et préparent la note de synthèse. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Les missions de conseil dans Claude (post du 25/12/2026 « Vos clients veulent du conseil. Vos
   * équipes n'ont pas le temps de le produire. », lien mc1, mot clé CONSEIL) : 3 étapes, 10 agents à
   * installer, 25 ressources, l'offre de conseil du cabinet. Les agents sont « branchés sur votre logiciel
   * comptable » : la page merci ouvre la démo du connecteur (comme la révision). Formulaire : entreprise
   * obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "missions-conseil-claude": {
    slug: "missions-conseil-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Vos missions de conseil dans Claude\u00a0: <accent>10 agents, 3 étapes.</accent>",
    sousTitre:
      "Pour les experts-comptables et les dirigeants de cabinets. Repérer les missions, produire le prévisionnel, le dossier de financement ou le plan de trésorerie, puis rédiger la proposition\u00a0: 10\u00a0agents à installer dans Claude, 8\u00a0prompts, 4\u00a0modèles de propositions, 3\u00a0workflows et le guide pour les brancher sur votre logiciel comptable.",
    resourceCard: {
      titre: "Les missions de conseil dans Claude\u00a0: 10 agents, 25\u00a0ressources",
      description: "10\u00a0agents prêts à installer, 8\u00a0prompts, 4\u00a0modèles de propositions, 3\u00a0workflows, votre offre de conseil à renseigner une fois et le guide pour brancher votre logiciel comptable.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["10 agents prêts à installer", "8 prompts, 4 modèles, 3 workflows", "Branchés sur votre logiciel comptable", "Démo du connecteur, 100\u00a0% gratuite"],
    urlRessource: "/g/missions-conseil-claude",
    style: "modal",
    cta: "Recevoir les 25 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 25 ressources sont dans votre boîte mail.",
      agenda: "demo-connecteurs",
      ctaTitre: "Voir les agents préparer une mission de conseil, branchés sur un logiciel comptable\u00a0?",
      ctaTexte:
        "30 minutes en visio, sur un dossier de démonstration\u00a0: le connecteur lit la balance et le grand livre, les agents repèrent la mission, préparent le dossier et rédigent la proposition. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Le cabinet d'avocats dans Claude (post du 30/12/2026 « Recherche de jurisprudence, relecture de
   * contrats, premier jet de conclusions : des heures sur chaque dossier », lien av1, mot clé AVOCAT) :
   * 5 pôles, 20 agents, 40 ressources, la fiche du cabinet et la méthode pour le secret professionnel.
   * Même schéma que le service paie : démo de La Centrale sur la page merci. Formulaire : entreprise
   * obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "cabinet-avocats-claude": {
    slug: "cabinet-avocats-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre cabinet d'avocats dans Claude\u00a0: <accent>5\u00a0pôles, 20\u00a0agents.</accent>",
    sousTitre:
      "Pour les avocats, les juristes et les dirigeants de cabinets. Recherche juridique, contrats, contentieux, conseil et veille, relation client\u00a0: 10\u00a0agents à installer dans Claude, 12\u00a0prompts, 5\u00a0routines, 3\u00a0workflows, la fiche du cabinet et la méthode pour le secret professionnel. Des agents qui lisent les codes, le Journal officiel et la jurisprudence, avec le lien de chaque décision.",
    resourceCard: {
      titre: "Le cabinet d'avocats dans Claude\u00a0: 5\u00a0pôles, 20\u00a0agents, 40\u00a0ressources",
      description: "10\u00a0agents prêts à installer, 12\u00a0prompts, 5\u00a0routines, 3\u00a0workflows, la fiche du cabinet et la méthode pour masquer les données des clients avant l'envoi.",
      meta: "Lecture estimée\u00a0: 10\u00a0minutes",
    },
    pills: ["10\u00a0agents prêts à installer", "12\u00a0prompts, 5\u00a0routines, 3\u00a0workflows", "La méthode pour le secret professionnel", "Démo de La Centrale, 100\u00a0% gratuite"],
    urlRessource: "/g/cabinet-avocats-claude",
    style: "modal",
    cta: "Recevoir les 40\u00a0ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 40\u00a0ressources sont dans votre boîte mail.",
      agenda: "demo-centrale",
      ctaTitre: "Voir La Centrale, notre plateforme d'agents IA souveraine, en démo\u00a0?",
      ctaTexte:
        "30\u00a0minutes en visio\u00a0: les agents qui rangent les pièces, établissent les bordereaux et suivent les délais dans vos outils, avec les dossiers de vos clients hébergés en France ou chez vous. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Ancienne ressource Claude dans Silae (post du 17/12 retiré par Espoir le 18/12, remplacée par
   * le service paie le 19/12). /r/claude-silae et /g/claude-silae redirigent vers la ressource paie
   * (next.config.mjs). L'entrée reste pour les inscrits du 17 et du 18/12 : leurs emails (relance J+2)
   * reprennent ce titre et ce lien, ceux du service paie. Plus aucune mention de Silae.
   * ──────────────────────────────────────────────────────────── */
  "claude-silae": {
    slug: "claude-silae",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre service paie dans Claude\u00a0: <accent>5 pôles, 20 agents.</accent>",
    sousTitre:
      "Pour les experts-comptables, gestionnaires et responsables de paie, RAF. Variables, bulletins, entrées et sorties, déclarations, questions des salariés\u00a0: 10 agents à installer dans Claude, 10 prompts, 6 routines, 4 workflows, la fiche dossier et la méthode RGPD. Avec la démo de La Centrale, notre plateforme d'IA souveraine, pour les agents qui agissent dans vos logiciels.",
    resourceCard: {
      titre: "Le service paie dans Claude\u00a0: 5 pôles, 20 agents, 40 ressources",
      description: "10 agents prêts à installer, 10 prompts, 6 routines, 4 workflows, la fiche dossier et la méthode RGPD pour masquer les données des salariés.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["10 agents prêts à installer", "10 prompts, 6 routines, 4 workflows", "La méthode RGPD pour les données des salariés", "Démo de La Centrale, 100\u00a0% gratuite"],
    urlRessource: "/g/service-paie-claude",
    style: "modal",
    cta: "Recevoir les 40 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 40 ressources sont dans votre boîte mail.",
      agenda: "demo-centrale",
      ctaTitre: "Voir La Centrale, notre plateforme d'IA souveraine, en démo\u00a0?",
      ctaTexte:
        "30 minutes en visio\u00a0: les agents qui saisissent les variables, déposent la DSN et envoient les bulletins dans vos logiciels, avec les données des salariés hébergées en France ou chez vous. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * La direction financière dans Claude (post du 10/12/2026, lien df1, mot clé FINANCE),
   * DAF, RAF, dirigeants de PME, experts-comptables. 10 agents à installer, 12 prompts,
   * 8 routines, 6 workflows ; les 14 agents qui agissent dans les logiciels sont sur La Centrale
   * (consigne d'Espoir du 10/12) : la page merci ouvre la démo de La Centrale.
   * Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "direction-financiere-claude": {
    slug: "direction-financiere-claude",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre direction financière dans Claude\u00a0: <accent>6 pôles, 24 agents.</accent>",
    sousTitre:
      "Pour les DAF, RAF, dirigeants de PME et experts-comptables. Clôture, trésorerie, budget, reporting, relances, contrôle\u00a0: 10 agents à installer dans Claude, 12 prompts, 8 routines, 6 workflows et la fiche entreprise que tous les agents lisent. Avec la démo de La Centrale, notre plateforme d'IA souveraine, pour les agents qui agissent dans vos logiciels.",
    resourceCard: {
      titre: "La direction financière dans Claude\u00a0: 6 pôles, 24 agents, 50 ressources",
      description: "10 agents prêts à installer, 12 prompts, 8 routines, 6 workflows, la fiche entreprise et le guide pour brancher votre logiciel.",
      meta: "Lecture estimée\u00a0: 10 minutes",
    },
    pills: ["10 agents prêts à installer", "12 prompts, 8 routines, 6 workflows", "La fiche entreprise à remplir une fois", "Démo de La Centrale, 100\u00a0% gratuite"],
    urlRessource: "/g/direction-financiere-claude",
    style: "modal",
    cta: "Recevoir les 50 ressources",
    signature: "Espoir Mwami · Althoce",
    merci: {
      titre: "Vos 50 ressources sont dans votre boîte mail.",
      agenda: "demo-centrale",
      ctaTitre: "Voir La Centrale, notre plateforme d'IA souveraine, en démo\u00a0?",
      ctaTexte:
        "30 minutes en visio\u00a0: les agents qui saisissent, lettrent et relancent dans vos logiciels, avec vos données hébergées en France ou chez vous. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Claude et les sources officielles (post du 04/12/2026, lien so1, mot clé SOURCES),
   * experts-comptables, paie, juristes, DAF. Objectif : la démo du connecteur Sources
   * officielles d'Althoce (Espoir, 04/12). Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "claude-sources-officielles": {
    slug: "claude-sources-officielles",
    badge: "RESSOURCE GRATUITE",
    titre: "Votre IA lit le BOFiP, le BOSS et Légifrance <accent>avant de vous répondre.</accent>",
    sousTitre:
      "Pour les experts-comptables, collaborateurs, gestionnaires de paie, juristes et DAF. La démarche pour brancher Claude aux sources officielles, étape par étape, le skill qui l'oblige à citer ses sources et les 10 questions à tester. Avec la démo du connecteur Sources officielles d'Althoce.",
    resourceCard: {
      titre: "Claude et les sources officielles : la démarche et les 10 questions",
      description: "BOFiP, BOSS, Légifrance, conventions collectives, registres d'entreprises : la démarche pas à pas, le skill offert et les 10 questions à tester.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["Démarche étape par étape", "Skill Claude offert", "10 questions à tester", "Démo en live, 100 % gratuite"],
    urlRessource: "/g/claude-sources-officielles",
    style: "modal",
    cta: "Recevoir la démarche",
    signature: "Espoir Mwami · Althoce",
    // Le post mène à la démo du connecteur : la page merci ouvre l'agenda de la démo des connecteurs
    merci: {
      titre: "Votre ressource est dans votre boîte mail.",
      agenda: "demo-connecteurs",
      ctaTitre: "Voir Claude interroger les sources officielles, en live ?",
      ctaTexte:
        "30 minutes en visio : vos questions de la semaine posées en direct, avec la référence, le lien et la date. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * 10 prompts pour les appels d'offres (post du 01/12/2026, lien ao1), PME, BE, BTP, ESN.
   * Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "10-prompts-appels-offres": {
    slug: "10-prompts-appels-offres",
    badge: "RESSOURCE GRATUITE",
    titre: "Un DCE de 300 pages, <accent>la synthèse en 10 minutes.</accent>",
    sousTitre:
      "Pour les dirigeants de PME, bureaux d'études, entreprises du BTP et ESN qui répondent aux marchés publics. Les 10 prompts que j'utilise, du DCE au contrôle final : analyser le dossier, préparer la réponse, contrôler avant l'envoi.",
    resourceCard: {
      titre: "10 prompts pour répondre aux appels d'offres",
      description: "Synthèse du DCE, clauses à risque, exigences du CCTP, mémoire technique et contrôles avant l'envoi.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["10 prompts prêts à copier", "Du DCE au dépôt", "Claude, ChatGPT ou une autre IA", "Pré-audit 100\u00a0% gratuit"],
    urlRessource: "/g/10-prompts-appels-offres",
    style: "modal",
    cta: "Recevoir les 10 prompts",
    signature: "Espoir Mwami · Althoce",
    // Espoir, 01/12 : pousser au rendez-vous avec la préparation 100 % automatisée
    merci: {
      titre: "Votre ressource est dans votre boîte mail.",
      ctaTitre: "Et si vos appels d'offres se préparaient tout seuls\u00a0?",
      ctaTexte:
        "30 minutes pour voir comment automatiser à 100\u00a0% la préparation de vos réponses, de la veille au contrôle final. Vous gardez la décision et la signature. Sans engagement.",
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * Saisie des pièces comptables (post du 20/11/2026, lien sp1), experts-comptables.
   * Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "saisie-pieces-comptables": {
    slug: "saisie-pieces-comptables",
    badge: "RESSOURCE GRATUITE",
    titre: "Saisie des pièces comptables\u00a0: <accent>1\u00a0heure → quelques minutes</accent> de relecture.",
    sousTitre:
      "Pour les experts-comptables et leurs collaborateurs. Les 10 prompts et le skill Claude qui les regroupe pour saisir vos pièces, même scannées : factures d'achat et de vente, tickets, relevés bancaires, échéanciers. Contrôles avant saisie, écritures à valider, fichier d'import.",
    resourceCard: {
      titre: "Saisie des pièces comptables : de la pièce à l'écriture",
      description: "Les 10 prompts, le skill qui les regroupe et les contrôles avant saisie.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["10 prompts prêts à copier", "1 skill qui regroupe tout", "Factures, tickets, relevés, échéanciers", "Pré-audit 100 % gratuit"],
    urlRessource: "/g/saisie-pieces-comptables",
    style: "modal",
    cta: "Recevoir les 10 prompts",
    signature: "Espoir Mwami · Althoce",
    merci: { titre: "Votre ressource est dans votre boîte mail." },
  },
  /* ─────────────────────────────────────────────────────────────
   * Claude en réunion : la fiche pratique (post du 19/11/2026, lien re1)
   * Dirigeants et commerciaux. Formulaire : entreprise obligatoire, sans horizon.
   * ──────────────────────────────────────────────────────────── */
  "claude-en-reunion": {
    slug: "claude-en-reunion",
    badge: "FICHE GRATUITE",
    titre: "5 skills pour automatiser vos comptes rendus avec <accent>Claude et Google Meet.</accent>",
    sousTitre:
      "Pour les dirigeants et les commerciaux. Compte rendu client, mail de suivi, actions, fiche prospect, prochain rendez-vous : 5 skills Claude à installer en une fois, avec les réglages de Claude dans Google Meet et l'accord des participants.",
    resourceCard: {
      titre: "5 skills Claude pour vos comptes rendus de réunion",
      description: "Les 5 skills en un fichier, les réglages Google Meet et l'accord des participants.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["5 skills à installer en une fois", "Réglages pas à pas", "Message d'accord prêt à copier", "Pré-audit 100 % gratuit"],
    urlRessource: "/g/claude-en-reunion",
    style: "modal",
    cta: "Recevoir la fiche",
    signature: "Espoir Mwami · Althoce",
    merci: { titre: "Votre fiche est dans votre boîte mail." },
  },
  /* ─────────────────────────────────────────────────────────────
   * 10 prompts pour préparer la clôture (post du 18/11/2026, lien cl1)
   * Formulaire : entreprise obligatoire, sans horizon (config/leadMagnets.ts)
   * ──────────────────────────────────────────────────────────── */
  "10-prompts-cloture-exercice": {
    slug: "10-prompts-cloture-exercice",
    badge: "RESSOURCE GRATUITE",
    titre: "Contrôles de clôture : <accent>1 journée → 30 minutes</accent> de relecture.",
    sousTitre:
      "Pour les experts-comptables, collaborateurs et dirigeants de cabinets. Les 10 prompts pour préparer la clôture d'un dossier : la liste des travaux, les pièces à demander, les contrôles de fin d'exercice et le point avec le dirigeant.",
    resourceCard: {
      titre: "10 prompts pour préparer la clôture",
      description: "Préparer, contrôler, conclure : les prompts prêts à copier.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["10 prompts prêts à copier", "Préparer, contrôler, conclure", "Claude, ChatGPT ou une autre IA", "Audit d'installation 100 % gratuit"],
    urlRessource: "/g/10-prompts-cloture-exercice",
    style: "modal",
    cta: "Recevoir les 10 prompts",
    signature: "Espoir Mwami · Althoce",
  },
  "tableaux-de-bord-claude-cabinets": {
    slug: "tableaux-de-bord-claude-cabinets",
    badge: "GUIDE GRATUIT",
    titre: "3 tableaux de bord <accent>Claude</accent> pour piloter votre cabinet",
    sousTitre: "Pour les experts-comptables et dirigeants de cabinets. Un tutoriel court et trois prompts prêts à adapter, avec sources officielles et précautions sur les données clients.",
    resourceCard: {
      titre: "3 tableaux de bord Claude pour piloter votre cabinet",
      description: "Portefeuille, rendez-vous client et radar sectoriel.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: ["3 prompts prêts à adapter", "Portefeuille, rendez-vous, secteur", "Sources vérifiables"],
    // Route interne : reste dans la Preview lors de la recette, en production après activation.
    urlRessource: "/g/tableaux-de-bord-claude-cabinets",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },
  /* ─────────────────────────────────────────────────────────────
   * Claude × Pennylane : 10 usages (refait le 19/10/2026, connecteur officiel)
   * ──────────────────────────────────────────────────────────── */
  "guide-claude-pennylane": {
    slug: "guide-claude-pennylane",
    badge: "GUIDE GRATUIT",
    titre: "Claude est branché sur <accent>Pennylane</accent>.\nVoici 10 usages qui changent le quotidien.",
    sousTitre:
      "Pour les experts-comptables, collaborateurs et DAF. Production, analyse, relation client et pilotage du cabinet : chaque usage avec son prompt prêt à copier, avec Claude, ChatGPT ou Mistral.",
    resourceCard: {
      titre: "Claude × Pennylane : 10 usages",
      description: "Les 10 prompts prêts à copier et le paramétrage du connecteur.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: [
      "Connecteur officiel Pennylane",
      "10 prompts prêts à copier",
      "Claude, ChatGPT, Mistral…",
      "Lecture seule : rien n'est modifié",
    ],
    // Lecteur interne depuis le 19/10/2026 (l'ancienne page Notion reste en ligne pour les premiers inscrits).
    urlRessource: "/g/claude-pennylane",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },

  /* ─────────────────────────────────────────────────────────────
   * Agent Surveillance : la fiche complète (proposition Althoce, 27/10/2026)
   * ──────────────────────────────────────────────────────────── */
  "agent-surveillance-cabinets": {
    slug: "agent-surveillance-cabinets",
    badge: "FICHE GRATUITE",
    titre: "Vos clients relevés <accent>chaque nuit</accent>,\nsans que personne ne se connecte.",
    sousTitre:
      "Pour les experts-comptables et dirigeants de cabinets. La checklist des portails de vos clients, le tableau de suivi de la facturation électronique, puis la fiche complète de l'agent qui l'applique chaque nuit.",
    resourceCard: {
      titre: "Agent Surveillance : la fiche complète",
      description: "La checklist portail par portail, le tableau de suivi à copier et l'agent.",
      meta: "Lecture estimée : 5 minutes",
    },
    pills: [
      "Checklist impôts, URSSAF, BODACC",
      "Tableau facturation électronique",
      "Déjà en service en cabinet",
      "Lecture seule, serveur en France",
    ],
    urlRessource: "/g/agent-surveillance",
    style: "modal",
    cta: "Recevoir la fiche",
    signature: "Espoir Mwami — Althoce",
    merci: {
      titre: "Votre fiche est dans votre boîte mail.",
      ctaTitre: "Voir l'agent sur votre cabinet ?",
    },
  },

  /* ─────────────────────────────────────────────────────────────
   * EXEMPLE 2 — Guide Claude × Meta Ads (guide existant)
   * ──────────────────────────────────────────────────────────── */
  "guide-claude-meta-ads": {
    slug: "guide-claude-meta-ads",
    badge: "GUIDE GRATUIT",
    titre: "Piloter vos <accent>Meta Ads</accent> avec Claude",
    sousTitre:
      "Pour les PME et agences qui gèrent leurs campagnes Meta. Méthode complète pour analyser et optimiser vos campagnes avec Claude, sans dépendre d'un consultant.",
    pills: [
      "Méthode d'analyse complète",
      "Prompts prêts à copier",
      "Applicable dès aujourd'hui",
    ],
    urlRessource:
      "https://espoir-metareglage.notion.site/Claude-Meta-Ads-le-guide-pour-piloter-tes-campagnes-en-langage-naturel-388c7d01a0e88188bf67fb196260b017",
    style: "page",
    cta: "Recevoir le guide",
  },

  /* ─────────────────────────────────────────────────────────────
   * 15 cas d'usage Claude pour experts-comptables (slug « 12-cas » conservé)
   * ──────────────────────────────────────────────────────────── */
  "12-cas-usage-experts-comptables": {
    slug: "12-cas-usage-experts-comptables",
    badge: "GUIDE GRATUIT",
    titre:
      "15 cas d'usage concrets de <accent>Claude</accent> pour les experts-comptables",
    sousTitre:
      "Pour les experts-comptables, collaborateurs et dirigeants de cabinets. 15 cas d'usage testés sur le terrain, de la saisie à la relation client, en passant par la révision, l'organisation interne et le conseil. Le principe : Claude propose, vous validez. Aucune écriture, aucun mail, aucune note sans votre accord.",
    pills: [
      "15 cas d'usage concrets",
      "Testés sur le terrain",
      "Claude propose, vous validez",
      "Compatible responsabilité pro",
    ],
    // Page du site (15 cas, 28/11/2026) plutôt que l'ancien guide Notion à 12 cas :
    // c'est le lien de l'email de livraison (GUIDE_URL) et du bouton de secours de la page merci.
    urlRessource: "/g/12-cas-usage-experts-comptables",
    style: "modal",
    cta: "Recevoir le guide",
  },

  /* ─────────────────────────────────────────────────────────────
   * Guide Copilot — 8 cas d'usage
   * ──────────────────────────────────────────────────────────── */
  "copilot-8-cas-usage": {
    slug: "copilot-8-cas-usage",
    badge: "GUIDE GRATUIT",
    titre:
      "Le mode agent change tout depuis avril 2026. Personne ne vous a montré ce que ça change.",
    sousTitre: "",
    points: [
      { titre: "8 cas d'usage concrets, prompts à copier-coller inclus" },
      { titre: "Votre premier agent créé pas à pas, sans une ligne de code" },
      { titre: "La checklist de gouvernance avant tout déploiement" },
      { titre: "Les 4 niveaux de licence 2026, et le piège à éviter" },
    ],
    pills: [],
    urlRessource:
      "https://espoir-metareglage.notion.site/Copilot-8-cas-d-usage-ton-premier-agent-et-la-checklist-de-gouvernance-3b1c7d01a0e8812b994ae14f8ce79bf9",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Guide rédigé par Espoir Mwami — Althoce",
  },

  /* ─────────────────────────────────────────────────────────────
   * Guide Claude pour le droit — 10 cas d'usage
   * ──────────────────────────────────────────────────────────── */
  "claude-droit-10-cas-usage": {
    slug: "claude-droit-10-cas-usage",
    badge: "GUIDE GRATUIT",
    titre:
      "Vous passez plus de temps à lire des contrats qu'à les négocier.",
    sousTitre: "Et la partie qui a de la valeur pour votre client, c'est la seconde.",
    resourceCard: {
      titre: "10 cas d'usage de Claude en droit",
      description:
        "Les prompts, le paramétrage du compte, les précautions liées au secret professionnel.",
      meta: "Guide gratuit · aucun connecteur, aucune compétence technique",
    },
    points: [
      {
        titre: "Analyse et comparaison de contrats",
        description: "les prompts à copier tels quels",
      },
      {
        titre: "Rédaction à partir de vos propres modèles",
        description: "sans qu'ils soient réécrits",
      },
      {
        titre: "Le paramétrage à faire avant de charger un document client",
        description: "entraînement, DPA, rétention",
      },
      {
        titre: "Ce qu'on ne charge jamais",
        description: "et comment anonymiser en amont",
      },
    ],
    pills: [],
    urlRessource:
      "https://espoir-metareglage.notion.site/10-cas-d-usage-de-Claude-en-droit-le-param-trage-et-les-pr-cautions-3bec7d01a0e881898436ea4809c4049a",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Guide rédigé par Espoir Mwami — Althoce",
    merci: {
      ctaTitre:
        "Une question sur le paramétrage de votre compte ou sur le cadre RGPD ?",
      ctaTexte: "",
    },
  },

  /* ─────────────────────────────────────────────────────────────
   * 12 skills Claude pour la finance
   * ──────────────────────────────────────────────────────────── */
  "12-skills-claude-finance": {
    slug: "12-skills-claude-finance",
    badge: "GUIDE GRATUIT",
    titre:
      "Un prompt, vous le collez.\nUn skill, vous l'installez une fois.",
    sousTitre:
      "Vous chargez votre balance. Claude reconnaît la situation et applique votre procédure, sans que vous ayez à lui demander.",
    resourceCard: {
      titre: "12 skills Claude pour la finance",
      description: "Les 12 fichiers à copier, l'installation et la méthode.",
      meta: "Lecture estimée : 3 minutes",
    },
    pills: [],
    // Lecteur interne depuis le 15/10/2026 (l'ancienne page Notion reste en ligne pour les premiers inscrits).
    urlRessource: "/g/12-skills-claude-finance",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },

  /* ─────────────────────────────────────────────────────────────
   * Claude × data.gouv — 20 prompts
   * ──────────────────────────────────────────────────────────── */
  "claude-data-gouv-20-prompts": {
    slug: "claude-data-gouv-20-prompts",
    badge: "GUIDE GRATUIT",
    titre:
      "Les données sont publiques depuis des années.\nLe problème, c'est de savoir où chercher.",
    sousTitre:
      "Ratios sectoriels, bilans déposés, valeurs foncières, registre des entreprises. Tout est sur data.gouv.fr, gratuitement. Encore faut-il connaître le catalogue.",
    resourceCard: {
      titre: "Claude × data.gouv : 20 prompts pour exploiter les données publiques",
      description:
        "Le connecteur officiel, l'installation en 2 minutes, et les prompts prêts à copier.",
      meta: "Guide gratuit",
    },
    pills: [],
    urlRessource:
      "https://espoir-metareglage.notion.site/Claude-data-gouv-20-prompts-pour-exploiter-les-donn-es-publiques-3ccc7d01a0e881098c94f3a4e67310a0",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },

  /* ─────────────────────────────────────────────────────────────
   * 12 agents IA pour la direction financière
   * ──────────────────────────────────────────────────────────── */
  "12-agents-ia-direction-financiere": {
    slug: "12-agents-ia-direction-financiere",
    badge: "GUIDE GRATUIT",
    titre:
      "Vos données sortent déjà de votre ERP.\nC'est tout ce dont vous avez besoin.",
    sousTitre:
      "Pas de projet d'intégration. Pas de ticket DSI.\nVous exportez, vous chargez, l'agent s'active.",
    resourceCard: {
      titre: "12 agents IA pour votre direction financière",
      description: "Les fichiers, le paramétrage, la conformité.",
      meta: "Guide gratuit",
    },
    pills: [],
    urlRessource:
      "https://espoir-metareglage.notion.site/12-agents-IA-pour-votre-direction-financi-re-les-fichiers-le-param-trage-et-la-conformit-3cfc7d01a0e8817281a3c36a0c8e7f5e",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },

  /* ─────────────────────────────────────────────────────────────
   * Les 7 chantiers — intégrer l'IA dans un cabinet
   * ──────────────────────────────────────────────────────────── */
  "7-chantiers-ia-cabinet": {
    slug: "7-chantiers-ia-cabinet",
    badge: "GUIDE GRATUIT",
    titre: "L'outil n'est jamais le problème.\nC'est ce qu'on met autour.",
    sousTitre:
      "Trois collaborateurs, trois méthodes, trois comptes.\nDes gains individuels, rien au niveau du cabinet.",
    resourceCard: {
      titre: "Intégrer l'IA dans un cabinet : les 7 chantiers, dans l'ordre",
      description: "Aucun n'est technique. Tous relèvent de l'organisation.",
      meta: "Guide gratuit",
    },
    pills: [],
    urlRessource:
      "https://espoir-metareglage.notion.site/Int-grer-l-IA-dans-un-cabinet-les-7-chantiers-dans-l-ordre-3d8c7d01a0e8812ba6e2ffcdee9c7dc0",
    style: "modal",
    cta: "Recevoir le guide",
    signature: "Espoir Mwami — Althoce",
  },
};

export function getRessource(slug: string): Ressource | undefined {
  return RESSOURCES[slug];
}

export function getAllSlugs(): string[] {
  return Object.keys(RESSOURCES);
}
