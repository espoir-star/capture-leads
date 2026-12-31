/**
 * Liens courts de diffusion (LinkedIn) : /l/<code> → page du guide avec ses UTM.
 * Le post affiche un lien propre ; la page lit les UTM dans l'adresse après la
 * redirection (lib/tracking/firstTouch.ts), le suivi est donc identique.
 *
 * Un code = UNE publication (utm_content LI_[CODE]_[AAAAMMJJ]_[NN], voir
 * config/sourceRegistry.ts). Pour un nouveau post : ajouter une entrée.
 */
import { getLeadMagnet } from "@/config/leadMagnets";
import { getRdvPage } from "@/config/rdvPages";
import { getWebinar } from "@/config/webinars";

export interface ShortLink {
  /**
   * Page cible : guide (/r/<slug>, défaut), webinar ouvert (/w/<slug>), rendez-vous (/rdv/<slug>)
   * ou ressource en accès libre, sans formulaire (/g/<slug>, voir OPEN_READERS)
   */
  kind?: "guide" | "webinar" | "rdv" | "lecteur";
  slug: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  /** null réserve un code, sans le diffuser tant que la date du post n'est pas confirmée. */
  utm_content: string | null;
}

export const SHORT_LINKS: Readonly<Record<string, ShortLink>> = {
  db1: {
    slug: "tableaux-de-bord-claude-cabinets",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "guide_claude_dashboards_cabinets",
    // Date de publication confirmée par Espoir : 13/10/2026.
    utm_content: "LI_EC_20261013_01",
  },
  sk1: {
    slug: "12-skills-claude-finance",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "12_skills_claude_finance",
    // Post annoncé par Espoir pour le 16/10/2026 (nouvelle version du guide, lecteur /g/).
    utm_content: "LI_FIN_20261016_01",
  },
  pl1: {
    slug: "guide-claude-pennylane",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "claude_pennylane_10_usages",
    // Post « 10 usages Claude × Pennylane » publié le vendredi 16/10/2026 (date donnée par Espoir).
    utm_content: "LI_EC_20261016_01",
  },
  sv1: {
    slug: "agent-surveillance-cabinets",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "agent_surveillance_cabinets",
    // Post « agent Surveillance » publié le 27/10/2026 (date donnée par Espoir).
    utm_content: "LI_EC_20261027_01",
  },
  ec1: {
    slug: "12-cas-usage-experts-comptables",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "12_cas_usage_experts_comptables",
    utm_content: "LI_EC_20261012_01",
  },
  wb1: {
    kind: "webinar",
    slug: "connecteurs-mcp-cabinets",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "webinar_connecteurs_mcp_20261105",
    // Post « Commentez WEBINAIRE » (webinar du 05/11), publié le 28/10/2026 (date donnée par Espoir) :
    // lien envoyé en message privé.
    utm_content: "LI_EC_20261028_01",
  },
  wb2: {
    kind: "webinar",
    slug: "agents-ia-souverains",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "webinar_agents_souverains_20261217",
    // Post d'annonce « Commentez SOUVERAIN » (webinar du 17/12), publication prévue le 14/12/2026 :
    // lien envoyé en réponse aux commentaires. Changer la date ici si le post part un autre jour.
    utm_content: "LI_FIN_20261214_01",
  },
  au1: {
    kind: "rdv",
    slug: "audit-connecteurs",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "audit_installation_connecteurs",
    // Post « Catégoriser, lettrer, saisir » (audit d'installation gratuit), publié le 29/10/2026 (date donnée par Espoir).
    utm_content: "LI_EC_20261029_01",
  },
  au2: {
    kind: "rdv",
    slug: "audit-connecteurs",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "audit_installation_connecteurs",
    // Même post republié le 02/12/2026 avec Copilot (activity 7533832413114908672, mot clé CONNECTEURS).
    utm_content: "LI_EC_20261202_01",
  },
  pr1: {
    kind: "lecteur",
    slug: "10-prompts-production-cabinet",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "10_prompts_production_cabinet",
    // Post « 10 prompts » (accès libre, sans formulaire), publié le 03/11/2026 (« le post d'aujourd'hui », Espoir le 03/11).
    utm_content: "LI_EC_20261103_01",
  },
  re1: {
    slug: "claude-en-reunion",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "claude_en_reunion",
    // Post « Claude en réunion » (dirigeants, commerciaux), programmé dans Buffer pour le 19/11/2026 (Espoir, 18/11).
    utm_content: "LI_GEN_20261119_01",
  },
  sp1: {
    slug: "saisie-pieces-comptables",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "saisie_pieces_comptables",
    // Post « Saisie des pièces comptables » (experts-comptables), prévu le 20/11/2026.
    utm_content: "LI_EC_20261120_01",
  },
  rv1: {
    slug: "revue-dossier-fec",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "revue_dossier_fec",
    // Post « revue de dossier à partir du FEC » (experts-comptables, mot clé REVUE), date de publication à confirmer par Espoir.
    utm_content: "LI_EC_20261124_01",
  },
  sg1: {
    slug: "claude-sage",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "claude_sage",
    // Post « J'ai connecté Claude à Sage » (experts-comptables, mot clé SAGE), publié par Espoir le 30/11/2026 vers 11 h.
    utm_content: "LI_EC_20261130_01",
  },
  so1: {
    slug: "claude-sources-officielles",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "claude_sources_officielles",
    // Post « J'ai branché Claude sur le BOFiP, le BOSS et Légifrance » (EC, paie, juristes, DAF ; mot clé SOURCES), publié le 04/12/2026 à 11 h 59 par Buffer.
    utm_content: "LI_EC_20261204_01",
  },
  df1: {
    slug: "direction-financiere-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "direction_financiere_claude",
    // Post « 3 jours de clôture et de reporting chaque mois » (DAF, RAF, dirigeants de PME, EC ; mot clé FINANCE), publié par Espoir le 10/12/2026.
    utm_content: "LI_FIN_20261210_01",
  },
  df2: {
    slug: "direction-financiere-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "direction_financiere_claude",
    // Nouveau post « Lundi 8h : la prévision de trésorerie est à jour » (6 pôles, 24 agents, 50 ressources ; mot clé FINANCE), publié par Espoir le 21/12/2026.
    utm_content: "LI_FIN_20261221_01",
  },
  cb1: {
    slug: "cabinet-expertise-comptable-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "cabinet_expertise_comptable_claude",
    // Post « La saison des bilans, c'est 3 mois de rush » (5 pôles, 25 agents ; experts-comptables, dirigeants de cabinet, collaborateurs),
    // transmis par Espoir le 16/12/2026. Mot clé et date de publication à confirmer : changer la date ici si le post part un autre jour.
    utm_content: "LI_EC_20261216_01",
  },
  sl1: {
    // Ancien post SILAE du 17/12, retiré par Espoir le 18/12 : le lien mène à la ressource paie qui le remplace.
    slug: "service-paie-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "claude_silae",
    utm_content: "LI_EC_20261217_01",
  },
  pa1: {
    slug: "service-paie-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "service_paie_claude",
    // Post « La paie de fin de mois : 3 jours de variables, de contrôles et de déclarations » (5 pôles, 20 agents,
    // mot clé PAIE), publié par Espoir le 18/12/2026. Changer la date ici si le post est parti un autre jour.
    utm_content: "LI_EC_20261218_01",
  },
  pa2: {
    slug: "service-paie-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "service_paie_claude",
    // Nouveau post « Une erreur sur un bulletin de paie, c'est un salarié qui appelle » (5 pôles, 20 agents,
    // 40 ressources ; mot clé PAIE), publié par Espoir le 29/12/2026. Même ressource que pa1, mesuré à part.
    utm_content: "LI_EC_20261229_01",
  },
  rc1: {
    slug: "revision-comptable-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "revision_comptable_claude",
    // Post « Réviser un dossier : 2 jours. Avec 12 agents dans Claude, un par cycle : 2 heures » (11 cycles,
    // 12 agents, mot clé RÉVISION), transmis par Espoir le 23/12/2026. Changer la date ici si le post part un autre jour.
    utm_content: "LI_EC_20261223_01",
  },
  mc1: {
    slug: "missions-conseil-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "missions_conseil_claude",
    // Post « Vos clients veulent du conseil. Vos équipes n'ont pas le temps de le produire. » (10 agents,
    // 25 ressources, mot clé CONSEIL), publié par Espoir le 25/12/2026.
    utm_content: "LI_EC_20261225_01",
  },
  av1: {
    slug: "cabinet-avocats-claude",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "cabinet_avocats_claude",
    // Post « Recherche de jurisprudence, relecture de contrats, premier jet de conclusions » (5 pôles,
    // 20 agents, 40 ressources, mot clé AVOCAT), publié par Espoir le 30/12/2026.
    utm_content: "LI_AV_20261230_01",
  },
  ao1: {
    slug: "10-prompts-appels-offres",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "10_prompts_appels_offres",
    // Post « Lire un DCE de 300 pages prenait deux jours » (PME, BE, BTP, ESN ; mot clé APPEL D'OFFRES), publié par Espoir le 01/12/2026 vers 12 h.
    utm_content: "LI_GEN_20261201_01",
  },
  cl1: {
    slug: "10-prompts-cloture-exercice",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "10_prompts_cloture_exercice",
    // Post « Clôture », publié le 18/11/2026 à 11 h (Buffer). Accès par formulaire depuis le 18/11 (demande d'Espoir).
    utm_content: "LI_EC_20261118_01",
  },
  ag1: {
    kind: "rdv",
    slug: "demo-agents-ia",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "demo_plateforme_agents_ia",
    // Post « Saisie, rapprochement, collecte des pièces » (démo de la plateforme d'agents IA, pré-audit offert),
    // publié le 10/11/2026 (« il sera posté aujourd'hui », Espoir le 10/11).
    utm_content: "LI_EC_20261110_01",
  },
  pc1: {
    kind: "rdv",
    slug: "agent-pieces",
    utm_source: "linkedin",
    utm_medium: "organic",
    utm_campaign: "agent_pieces_cabinet",
    // Post « Le vrai temps perdu dans un cabinet […] C'est courir après les pièces », publié le 12/11/2026 (date donnée par Espoir).
    utm_content: "LI_EC_20261112_01",
  },
};

/** Lecteurs /g/<slug> en accès libre (sans page de capture) : seuls ceux-ci acceptent un lien court. */
export const OPEN_READERS: readonly string[] = ["10-prompts-production-cabinet"];

/** Chemin cible (relatif) d'un code, ou null s'il est inconnu */
export function shortLinkTarget(code: string): string | null {
  if (!Object.hasOwn(SHORT_LINKS, code)) return null;
  const l = SHORT_LINKS[code];
  if (!l.utm_content) return null;
  if (!shortLinkPageExists(l)) return null;
  const q = new URLSearchParams({ utm_source: l.utm_source, utm_medium: l.utm_medium, utm_campaign: l.utm_campaign, utm_content: l.utm_content });
  const prefix = l.kind === "webinar" ? "w" : l.kind === "rdv" ? "rdv" : l.kind === "lecteur" ? "g" : "r";
  return `/${prefix}/${l.slug}?${q}`;
}

/** La page visée existe : guide connu, webinar ouvert, page de rendez-vous ou lecteur en accès libre */
export function shortLinkPageExists(l: Pick<ShortLink, "kind" | "slug">): boolean {
  if (l.kind === "webinar") return getWebinar(l.slug)?.status === "open";
  if (l.kind === "rdv") return Boolean(getRdvPage(l.slug));
  if (l.kind === "lecteur") return OPEN_READERS.includes(l.slug);
  return Boolean(getLeadMagnet(l.slug));
}
