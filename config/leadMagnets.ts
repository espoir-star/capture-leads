/** Mapping serveur des guides : liste, métier et séquence.
 * Une identité de séquence par ressource, un moteur n8n et des modèles partagés.
 * Les correspondances métier inconnues restent null ; ne pas les deviner.
 */
import type { SequenceId } from "@/config/sequences";
import type { Subsector, Vertical } from "@/config/taxonomy";

export interface LegacyAutomation {
  automationId: number;
  deliveryTemplateId: number;
  followupTemplateIds: number[];
}
/** Variante du formulaire guide, propre à une ressource (défaut : formulaire standard). */
export interface GuideFormOptions {
  /** Nom de l'entreprise demandé et obligatoire */
  entrepriseRequise?: boolean;
  /** Horizon du projet ni demandé ni enregistré */
  sansHorizon?: boolean;
}
export interface LeadMagnetConfig {
  slug: string;
  resource: string;
  brevoListId: number;
  brevoListName: string;
  vertical: Vertical | null;
  subsector: Subsector | null;
  note: string;
  sequence: SequenceId;
  legacy: LegacyAutomation;
  form?: GuideFormOptions;
  /**
   * Public professionnel sans verticale métier (GENERAL) : la capture compte quand même comme
   * une capture B2B informée (mention et opposition sur le formulaire, entreprise demandée),
   * donc B2B_ELIGIBLE et relance J+2. Sans cette option, une capture GENERAL reste TO_REVIEW.
   */
  captureB2b?: boolean;
}

export const LEAD_MAGNETS = {
  "tableaux-de-bord-claude-cabinets": {
    slug: "tableaux-de-bord-claude-cabinets", resource: "tableaux-de-bord-claude-cabinets",
    brevoListId: 19, brevoListName: "LM - Claude Dashboards cabinets",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 19 et champs MG_*_19 créés et relus via API le 13/10/2026. Cible explicite : cabinets comptables.",
    sequence: "guide-claude-dashboards-cabinets-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
  },
  "12-cas-usage-experts-comptables": {
    slug: "12-cas-usage-experts-comptables", resource: "12-cas-usage-experts-comptables",
    brevoListId: 10, brevoListName: "LM - 12 cas d'usage experts-comptables",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Page pilote. Mapping fourni dans le cahier des charges.",
    sequence: "guide-12-cas-ec-v1",
    legacy: { automationId: 4, deliveryTemplateId: 9, followupTemplateIds: [8] },
  },
  "guide-claude-pennylane": {
    slug: "guide-claude-pennylane", resource: "guide-claude-pennylane",
    brevoListId: 6, brevoListName: "LM - Guide Claude Pennylane",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Sous-titre de la page : « Pour les experts-comptables et cabinets ».",
    sequence: "guide-claude-pennylane-v1",
    legacy: { automationId: 2, deliveryTemplateId: 1, followupTemplateIds: [2] },
  },
  "agent-surveillance-cabinets": {
    slug: "agent-surveillance-cabinets", resource: "agent-surveillance-cabinets",
    brevoListId: 24, brevoListName: "LM - Agent Surveillance cabinets",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 24 et champs MG_*_24 créés et relus via API (npm run brevo:guide) le 27/10/2026. Cible du post : experts-comptables et dirigeants de cabinets.",
    sequence: "guide-agent-surveillance-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
  },
  "guide-claude-meta-ads": {
    slug: "guide-claude-meta-ads", resource: "guide-claude-meta-ads",
    brevoListId: 7, brevoListName: "LM - Guide Claude Meta Ads",
    vertical: "MARKETING", subsector: null,
    note: "TODO sous-secteur : la page vise « PME et agences » (AGENCE_MARKETING ne couvre qu'une partie).",
    sequence: "guide-claude-meta-ads-v1",
    legacy: { automationId: 3, deliveryTemplateId: 6, followupTemplateIds: [5] },
  },
  "copilot-8-cas-usage": {
    slug: "copilot-8-cas-usage", resource: "copilot-8-cas-usage",
    brevoListId: 11, brevoListName: "LM - Guide Copilot 8 cas d'usage",
    vertical: "GENERAL", subsector: null,
    note: "Guide Microsoft Copilot sans cible métier (licences, gouvernance, agents). GENERAL confirmé par Espoir le 12/10/2026.",
    sequence: "guide-copilot-8-cas-v1",
    legacy: { automationId: 6, deliveryTemplateId: 11, followupTemplateIds: [12] },
  },
  "claude-droit-10-cas-usage": {
    slug: "claude-droit-10-cas-usage", resource: "claude-droit-10-cas-usage",
    brevoListId: 12, brevoListName: "LM - Guide Claude Droit",
    vertical: "LEGAL", subsector: null,
    note: "TODO sous-secteur : avocats et juristes d'entreprise mélangés, aucun code SUBSECTOR juridique défini.",
    sequence: "guide-claude-droit-v1",
    legacy: { automationId: 7, deliveryTemplateId: 16, followupTemplateIds: [15] },
  },
  "12-skills-claude-finance": {
    slug: "12-skills-claude-finance", resource: "12-skills-claude-finance",
    brevoListId: 13, brevoListName: "LM - 12 skills Claude finance",
    vertical: "FINANCE", subsector: null,
    note: "TODO sous-secteur : « charger votre balance » vaut pour cabinets comme pour DAF.",
    sequence: "guide-claude-finance-skills-v1",
    legacy: { automationId: 8, deliveryTemplateId: 19, followupTemplateIds: [21] },
  },
  "claude-data-gouv-20-prompts": {
    slug: "claude-data-gouv-20-prompts", resource: "claude-data-gouv-20-prompts",
    brevoListId: 14, brevoListName: "LM - Claude data.gouv",
    vertical: "FINANCE", subsector: null,
    note: "Verticale FINANCE fixée par Espoir le 12/10/2026. TODO sous-secteur : non précisé (ratios, bilans, foncier, registre).",
    sequence: "guide-claude-data-gouv-v1",
    legacy: { automationId: 9, deliveryTemplateId: 26, followupTemplateIds: [25] },
  },
  "12-agents-ia-direction-financiere": {
    slug: "12-agents-ia-direction-financiere", resource: "12-agents-ia-direction-financiere",
    brevoListId: 15, brevoListName: "LM - 12 agents IA direction financiere",
    vertical: "FINANCE", subsector: "DAF_FINANCE",
    note: "Titre : « pour votre direction financière ».",
    sequence: "guide-agents-direction-financiere-v1",
    legacy: { automationId: 10, deliveryTemplateId: 29, followupTemplateIds: [30] },
  },
  "7-chantiers-ia-cabinet": {
    slug: "7-chantiers-ia-cabinet", resource: "7-chantiers-ia-cabinet",
    brevoListId: 16, brevoListName: "LM - 7 chantiers IA cabinet",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Cible cabinets comptables, fixée par Espoir le 12/10/2026.",
    sequence: "guide-7-chantiers-cabinet-v1",
    legacy: { automationId: 11, deliveryTemplateId: 34, followupTemplateIds: [33] },
  },
  "10-prompts-cloture-exercice": {
    slug: "10-prompts-cloture-exercice", resource: "10-prompts-cloture-exercice",
    brevoListId: 25, brevoListName: "LM - 10 prompts clôture",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 25 et champs MG_*_25 créés et relus via API (npm run brevo:guide) le 18/11/2026. Post du 18/11 : experts-comptables. Formulaire demandé par Espoir le 18/11 : entreprise obligatoire, sans horizon du projet.",
    sequence: "guide-10-prompts-cloture-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "claude-en-reunion": {
    slug: "claude-en-reunion", resource: "claude-en-reunion",
    brevoListId: 26, brevoListName: "LM - Claude en réunion",
    vertical: "GENERAL", subsector: null,
    note: "Liste 26 et champs MG_*_26 créés et relus via API (npm run brevo:guide) le 18/11/2026. Post du 19/11 pour les dirigeants et les commerciaux : sans cible métier précise (aucun sous-secteur de la taxonomie ne correspond). Formulaire comme la clôture : entreprise obligatoire, sans horizon.",
    sequence: "guide-claude-reunion-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "saisie-pieces-comptables": {
    slug: "saisie-pieces-comptables", resource: "saisie-pieces-comptables",
    brevoListId: 28, brevoListName: "LM - Saisie des pièces comptables",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 28 et champs MG_*_28 créés et relus via API (npm run brevo:guide) le 19/11/2026, liste renommée le même soir (sujet élargi du relevé bancaire à la saisie des pièces). Post du 20/11 : experts-comptables. Formulaire comme la clôture : entreprise obligatoire, sans horizon.",
    sequence: "guide-saisie-pieces-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "revue-dossier-fec": {
    slug: "revue-dossier-fec", resource: "revue-dossier-fec",
    brevoListId: 29, brevoListName: "LM - Revue de dossier FEC",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 29 et champs MG_*_29 créés via API (npm run brevo:guide) le 22/11/2026. Post « revue de dossier à partir du FEC » (experts-comptables, mot clé REVUE). Formulaire comme la saisie : entreprise obligatoire, sans horizon.",
    sequence: "guide-revue-fec-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "claude-sage": {
    slug: "claude-sage", resource: "claude-sage",
    brevoListId: 30, brevoListName: "LM - Claude dans Sage",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 30 et champs MG_*_30 créés et relus via API (npm run brevo:guide) le 30/11/2026. Post « J'ai connecté Claude à Sage » (experts-comptables, mot clé SAGE). Formulaire comme la saisie : entreprise obligatoire, sans horizon.",
    sequence: "guide-claude-sage-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "claude-sources-officielles": {
    slug: "claude-sources-officielles", resource: "claude-sources-officielles",
    brevoListId: 32, brevoListName: "LM - Claude sources officielles",
    vertical: "FINANCE", subsector: null,
    note: "Liste 32 et champs MG_*_32 créés et relus via API (npm run brevo:guide) le 04/12/2026. Post du 04/12 « J'ai branché Claude sur le BOFiP, le BOSS et Légifrance » (mot clé SOURCES) : experts-comptables, collaborateurs, paie, juristes, DAF : finance, sans cible métier unique. Formulaire comme Sage : entreprise obligatoire, sans horizon.",
    sequence: "guide-sources-officielles-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "direction-financiere-claude": {
    slug: "direction-financiere-claude", resource: "direction-financiere-claude",
    brevoListId: 33, brevoListName: "LM - Direction financière Claude",
    vertical: "FINANCE", subsector: "DAF_FINANCE",
    note: "Liste 33 et champs MG_*_33 créés et relus via API (npm run brevo:guide) le 10/12/2026. Post du 10/12 « 3 jours de clôture et de reporting chaque mois » (mot clé FINANCE) : DAF, RAF, dirigeants de PME, experts-comptables ; cible principale direction financière, d'où DAF_FINANCE. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-direction-financiere-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "cabinet-expertise-comptable-claude": {
    slug: "cabinet-expertise-comptable-claude", resource: "cabinet-expertise-comptable-claude",
    brevoListId: 35, brevoListName: "LM - Cabinet expertise comptable Claude",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 35 et champs MG_*_35 créés et relus via API (npm run brevo:guide) le 16/12/2026. Post « La saison des bilans, c'est 3 mois de rush » (5 pôles, 25 agents) : experts-comptables, dirigeants de cabinet, collaborateurs. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-cabinet-expertise-comptable-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "service-paie-claude": {
    slug: "service-paie-claude", resource: "service-paie-claude",
    brevoListId: 37, brevoListName: "LM - Service paie dans Claude",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 37 et champs MG_*_37 créés et relus via API (npm run brevo:guide) le 19/12/2026. Post du 18/12 « La paie de fin de mois : 3 jours de variables, de contrôles et de déclarations » (5 pôles, 20 agents, mot clé PAIE) : experts-comptables, gestionnaires et responsables de paie, RAF. Remplace la ressource Claude dans Silae. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-service-paie-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "revision-comptable-claude": {
    slug: "revision-comptable-claude", resource: "revision-comptable-claude",
    brevoListId: 38, brevoListName: "LM - Révision comptable dans Claude",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 38 et champs MG_*_38 créés et relus via API (npm run brevo:guide) le 23/12/2026. Post « Réviser un dossier : 2 jours. Avec 12 agents dans Claude, un par cycle : 2 heures » (11 cycles, 12 agents, 30 ressources, mot clé RÉVISION) : experts-comptables, chefs de mission, collaborateurs. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-revision-comptable-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "missions-conseil-claude": {
    slug: "missions-conseil-claude", resource: "missions-conseil-claude",
    brevoListId: 39, brevoListName: "LM - Missions de conseil dans Claude",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 39 et champs MG_*_39 créés et relus via API (npm run brevo:guide) le 26/12/2026. Post « Vos clients veulent du conseil. Vos équipes n'ont pas le temps de le produire. » (3 étapes, 10 agents, 25 ressources, mot clé CONSEIL) : experts-comptables, dirigeants de cabinets. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-missions-conseil-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "cabinet-avocats-claude": {
    slug: "cabinet-avocats-claude", resource: "cabinet-avocats-claude",
    brevoListId: 40, brevoListName: "LM - Le cabinet d'avocats dans Claude",
    vertical: "LEGAL", subsector: null,
    note: "TODO sous-secteur : la taxonomie n'a pas encore de sous-secteur pour les avocats. Liste 40 et champs MG_*_40 créés le 31/12/2026. Post du 30/12 « Recherche de jurisprudence, relecture de contrats, premier jet de conclusions : des heures sur chaque dossier » (5 pôles, 20 agents, 40 ressources, mot clé AVOCAT) : avocats, juristes, dirigeants de cabinets. Formulaire comme les dernières ressources : entreprise obligatoire, sans horizon.",
    sequence: "guide-cabinet-avocats-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "claude-silae": {
    slug: "claude-silae", resource: "claude-silae",
    brevoListId: 36, brevoListName: "LM - Claude dans Silae",
    vertical: "FINANCE", subsector: "EXPERTISE_COMPTABLE",
    note: "Liste 36 et champs MG_*_36 créés et relus via API le 16/12/2026. Post SILAE du 17/12 retiré par Espoir le 18/12 ; la ressource est remplacée par le service paie le 19/12 (/r/claude-silae redirige vers /r/service-paie-claude). Mapping gardé pour les inscrits du 17 et du 18/12 et leur relance J+2.",
    sequence: "guide-claude-silae-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
  },
  "10-prompts-appels-offres": {
    slug: "10-prompts-appels-offres", resource: "10-prompts-appels-offres",
    brevoListId: 31, brevoListName: "LM - 10 prompts appels d'offres",
    vertical: "GENERAL", subsector: null,
    note: "Liste 31 et champs MG_*_31 créés et relus via API (npm run brevo:guide) le 01/12/2026. Post du 01/12 pour les dirigeants de PME, bureaux d'études, BTP et ESN qui répondent aux marchés publics : sans cible métier de la taxonomie (comme Claude en réunion). Formulaire comme Sage : entreprise obligatoire, sans horizon.",
    sequence: "guide-appels-offres-v1",
    legacy: { automationId: 0, deliveryTemplateId: 0, followupTemplateIds: [] },
    form: { entrepriseRequise: true, sansHorizon: true },
    // Espoir, 01/12/2026 : ces inscrits reçoivent la relance J+2 (B2B_ELIGIBLE), sans entrer dans les segments finance.
    captureB2b: true,
  },
} as const satisfies Record<string, LeadMagnetConfig>;

export type LeadMagnetSlug = keyof typeof LEAD_MAGNETS;
export function getLeadMagnet(slug: string): LeadMagnetConfig | undefined {
  return Object.prototype.hasOwnProperty.call(LEAD_MAGNETS, slug) ? LEAD_MAGNETS[slug as LeadMagnetSlug] : undefined;
}
/** Variante du formulaire d'un guide (objet vide = formulaire standard) */
export function guideFormOptions(slug: string): GuideFormOptions {
  return getLeadMagnet(slug)?.form ?? {};
}
export function getLeadMagnetByListId(listId: number): LeadMagnetConfig | undefined {
  return Object.values(LEAD_MAGNETS).find((lm) => lm.brevoListId === listId);
}
export const LEAD_MAGNET_SLUGS = Object.keys(LEAD_MAGNETS) as LeadMagnetSlug[];
