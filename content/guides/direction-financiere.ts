/**
 * Ressource « La direction financière dans Claude » (post du 10/12/2026, mot clé FINANCE, lien df1).
 * Le post promet 6 pôles, 24 agents et 50 ressources (24 agents, 12 prompts, 8 routines,
 * 6 workflows), la fiche entreprise, le guide pour brancher son logiciel et par où commencer.
 *
 * Consigne d'Espoir du 10/12/2026 : partager les prompts et une dizaine d'agents ; les agents
 * qui agissent directement dans les logiciels de production (saisie, lettrage, paiements, envois…)
 * sont présentés sur La Centrale, la plateforme d'IA souveraine d'Althoce, avec une démo à réserver
 * sur la page et sur la page merci. D'où : 10 agents à installer (ils lisent et préparent) et
 * 14 agents sur La Centrale (ils agissent dans les logiciels ou tournent seuls chaque jour).
 *
 * Vérifié le 10/12/2026 :
 * - Compétences Claude : Personnaliser > Compétences, import d'un ZIP, exécution de code activée
 *   (centre d'aide « Using skills in Claude », déjà repris le 04/12/2026) ; nom ≤ 64, description ≤ 200.
 * - Tâches programmées : offres payantes (Pro, Max, Ultra, Team, Enterprise) ; fréquences horaire,
 *   quotidienne, hebdomadaire, jours ouvrés ou manuelle ; elles tournent dans le cloud ; un connecteur
 *   réglé sur « Toujours demander » peut bloquer la tâche (centre d'aide, article 13854387).
 *   Pas de fréquence mensuelle : les routines du mois tournent les jours ouvrés et s'arrêtent seules.
 * - Code de commerce : indemnité forfaitaire de 40 € (art. D441-5, en vigueur) ; la rédaction actuelle
 *   de l'art. L441-10 (délais et pénalités) s'arrête au 1er janvier 2027 : aucun délai légal cité.
 * - La Centrale : textes repris de althoce.com/ia-souveraine et du film validé le 19/11/2026
 *   (hébergement en France ou sur vos serveurs, modèles open source par défaut, accès par agent et
 *   par collaborateur, actions tracées, logiciels sans API, rien ne part sans accord).
 */
import type { IconName } from "@/components/icons/lucide";
import { createZip } from "@/lib/zip";
import { LIVRABLE_ALTHOCE_PY } from "@/content/guides/livrables/livrable-althoce";

/** Typographie française : espaces insécables avant : ; ? ! » % € et après « */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) (\d{3})\b/g, "$1 $2");
}

export const SLUG = "direction-financiere-claude";
const BASE = `/g/${SLUG}`;

export type PoleId = "cloture" | "tresorerie" | "budget" | "reporting" | "relances" | "controle";
export type AgentMode = "installer" | "centrale";

export interface Pole {
  id: PoleId;
  title: string;
  icon: IconName;
}

export interface Skill {
  /** Champ `name` du SKILL.md : minuscules, chiffres et tirets, 64 caractères au plus */
  name: string;
  /** Champ `description` : ce que fait l'agent et quand l'utiliser, 200 caractères au plus */
  description: string;
  /** Corps Markdown du SKILL.md, après l'en-tête */
  body: string;
}

export interface Agent {
  id: string;
  name: string;
  pole: PoleId;
  mode: AgentMode;
  /** Une seule mission, en une phrase */
  mission: string;
  /** Agents à installer : le fichier de compétence */
  skill?: Skill;
}

export interface Prompt {
  number: string;
  pole: PoleId;
  title: string;
  prompt: string;
}

export interface Routine {
  number: string;
  title: string;
  /** Noms des agents utilisés */
  agents: string[];
  /** Quand elle tourne, en clair */
  quand: string;
  /** Option à choisir dans Claude */
  frequence: "Chaque semaine" | "Jours ouvrés";
  prompt: string;
}

export interface WorkflowStep {
  agent: string;
  mode: AgentMode;
  text: string;
}

export interface Workflow {
  number: string;
  pole: PoleId;
  title: string;
  steps: WorkflowStep[];
  prompt: string;
}

/* ─────────────────────────────── Les 6 pôles ─────────────────────────────── */

const POLES: Pole[] = [
  { id: "cloture", title: "Clôture et comptabilité", icon: "folderCheck" },
  { id: "tresorerie", title: "Trésorerie", icon: "landmark" },
  { id: "budget", title: "Budget et prévisions", icon: "trendingUp" },
  { id: "reporting", title: "Reporting", icon: "chartColumn" },
  { id: "relances", title: "Relances et encaissements", icon: "mail" },
  { id: "controle", title: "Contrôle et conformité", icon: "shieldCheck" },
];

/* ─────────────────────── Ce que partagent les 10 compétences ─────────────────────── */

const AVANT = `1. Lis la fiche entreprise si elle est disponible (fichier « fiche-entreprise » du projet ou de la conversation) : seuils d'alerte, plan de comptes, clients clés, règles de validation. Si elle manque, demande seulement ce qui est indispensable à la tâche.
2. Si un connecteur vers le logiciel comptable, la banque ou la facturation est disponible, lis les données avec lui. Sinon, travaille sur les fichiers déposés (exports Excel ou CSV).`;

const LIMITES = `- Tu prépares, une personne valide. Tu n'écris rien dans la comptabilité, tu n'envoies rien et tu ne paies rien.
- N'invente aucun montant, aucune date, aucune référence. Une donnée manquante ou illisible est signalée comme telle.
- Indique toujours la date des données utilisées (date de l'export ou de la lecture).
- Ne recopie pas de données personnelles ou bancaires (IBAN complet, informations sur les salariés) au-delà de ce qu'exige la tâche.`;

function body(titre: string, role: string, donnees: string, procedure: string, sortie: string, limites: string): string {
  return `# ${titre}

## Rôle

${role}

## Avant de commencer

${AVANT}

Données utiles :
${donnees}

## Procédure

${procedure}

## Format de sortie

${sortie}

## Limites

${LIMITES}
${limites}`;
}

/* ───────────────────── Le livrable : un fichier propre, pas du texte brut ─────────────────────
 * Consigne d'Espoir (10/12/2026) : les agents rendent des fichiers travaillés (Excel, Word), propres,
 * avec la signature Althoce discrète. Chaque compétence embarque scripts/livrable_althoce.py, qui met en
 * forme le fichier à partir d'un JSON ; le SKILL.md donne le modèle de JSON propre à l'agent.
 */

export type FormatColonne = "texte" | "euros" | "euros0" | "nombre" | "pourcent" | "date" | "statut" | "lien";

export interface Onglet {
  nom: string;
  colonnes: [string, FormatColonne][];
  total?: string[];
  graphique?: { type: "ligne" | "barres"; titre: string; x: string; series: string[] };
  /** Ce que contiennent les notes sous le tableau */
  notes?: string;
}

export interface Livrable {
  type: "xlsx" | "docx";
  /** Modèle de nom, sans espace */
  fichier: string;
  titre: string;
  /** Ce que contient le fichier, en clair */
  contenu: string;
  chiffres?: [string, FormatColonne][];
  /** Ce que disent les messages de l'onglet Synthèse */
  messages?: string;
  onglets?: Onglet[];
  /** Word : les blocs dans l'ordre, au format du script */
  blocs?: Record<string, unknown>[];
  pdf?: boolean;
}

const EXEMPLE: Record<FormatColonne, string | number> = {
  texte: "…",
  euros: 0,
  euros0: 0,
  nombre: 0,
  pourcent: 0,
  date: "AAAA-MM-JJ",
  statut: "Haute",
  lien: "https://…",
};

/** Modèle de JSON du livrable, tel que Claude le remplit */
function modeleJson(l: Livrable, agent: string): string {
  const base: Record<string, unknown> = {
    type: l.type,
    fichier: l.fichier,
    titre: l.titre,
    sous_titre: "[Entreprise] · [périmètre] · [période]",
    donnees_au: "AAAA-MM-JJ",
    agent,
  };
  if (l.type === "xlsx") {
    if (l.chiffres) base.chiffres = l.chiffres.map(([t, f]) => [t, EXEMPLE[f], f]);
    if (l.messages) base.messages = [l.messages];
    base.onglets = (l.onglets ?? []).map((o) => ({
      nom: o.nom,
      colonnes: o.colonnes,
      lignes: [o.colonnes.map(([, f]) => EXEMPLE[f])],
      ...(o.total ? { total: o.total } : {}),
      ...(o.graphique ? { graphique: o.graphique } : {}),
      ...(o.notes ? { notes: [o.notes] } : {}),
    }));
  } else {
    if (l.pdf) base.pdf = true;
    base.blocs = l.blocs ?? [];
  }
  // les tableaux les plus courts tiennent sur une ligne
  return JSON.stringify(base, null, 2).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, inner: string) => `[${inner.replace(/\s*\n\s*/g, " ")}]`);
}

function sectionLivrable(livrables: Livrable[], agent: string): string {
  const quoi = livrables.map((l) => `${l.type === "xlsx" ? "un fichier Excel" : "un document Word"}${l.pdf ? " (et sa version PDF)" : ""} : ${l.contenu}`);
  const modeles = livrables
    .map((l, i) => `${livrables.length > 1 ? `Fichier ${i + 1}, ${l.type === "xlsx" ? "Excel" : "Word"} :\n\n` : ""}\`\`\`json\n${modeleJson(l, agent)}\n\`\`\``)
    .join("\n\n");
  return `## Livrable

Tu livres ${livrables.length > 1 ? "deux fichiers propres" : "un fichier propre"}, pas un tableau brut dans la conversation : ${quoi.join(" ; et ")}.

1. Rédige le contenu (voir le format de sortie), puis écris-le dans un fichier JSON sur ${livrables.length > 1 ? "ces modèles" : "ce modèle"} : remplace les exemples, une ligne du tableau par élément.

${modeles}

Les montants sont des nombres (1234.5, sans espace ni symbole), les dates au format AAAA-MM-JJ, les pourcentages en fraction (0.12 pour 12 %). Le nom du fichier reprend la période, sans espace.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, montants au format comptable, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision, la date des données. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

/** Les fichiers rendus par chacun des 10 agents à installer */
const LIVRABLES: Record<string, Livrable[]> = {
  "rapprochement-bancaire": [
    {
      type: "xlsx",
      fichier: "Rapprochement-bancaire-AAAA-MM.xlsx",
      titre: "Rapprochement bancaire",
      contenu: "l'état de rapprochement en synthèse, l'onglet des écarts et celui des opérations en suspens depuis plus de 30 jours",
      chiffres: [["Solde du relevé", "euros"], ["Opérations en suspens", "euros"], ["Solde comptable", "euros"], ["Écart résiduel", "euros"]],
      messages: "Ce qu'il faut retenir, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Écarts",
          colonnes: [["Date", "date"], ["Libellé", "texte"], ["Montant", "euros"], ["Côté", "texte"], ["Explication probable", "texte"], ["Action proposée", "texte"], ["Priorité", "statut"]],
          total: ["Montant"],
          notes: "La tolérance de date retenue et toute réserve sur les données",
        },
        { nom: "En suspens +30 j", colonnes: [["Date", "date"], ["Libellé", "texte"], ["Montant", "euros"], ["Jours en suspens", "nombre"], ["Action", "texte"]], total: ["Montant"] },
      ],
    },
  ],
  "revision-avant-cloture": [
    {
      type: "xlsx",
      fichier: "Revision-avant-cloture-AAAA-MM.xlsx",
      titre: "Révision avant la clôture",
      contenu: "la synthèse, les comptes à justifier par priorité et les demandes regroupées par interlocuteur",
      chiffres: [["Points à traiter", "nombre"], ["Dont bloquants pour la clôture", "nombre"]],
      messages: "La synthèse, en 3 lignes au plus",
      onglets: [
        {
          nom: "Points à justifier",
          colonnes: [["Priorité", "statut"], ["Compte", "texte"], ["Libellé", "texte"], ["Solde", "euros"], ["Ce qui pose question", "texte"], ["Pièce ou réponse à obtenir", "texte"]],
        },
        { nom: "Demandes", colonnes: [["Interlocuteur", "texte"], ["Demande", "texte"], ["Comptes concernés", "texte"]] },
      ],
    },
  ],
  "prevision-tresorerie": [
    {
      type: "xlsx",
      fichier: "Prevision-tresorerie-AAAA-MM-JJ.xlsx",
      titre: "Prévision de trésorerie, 13 semaines",
      contenu: "la synthèse (point bas, alertes, leviers), le tableau des 13 semaines avec sa courbe et les hypothèses",
      chiffres: [["Trésorerie du jour", "euros0"], ["Point bas sur 13 semaines", "euros0"], ["Semaine du point bas", "texte"], ["Seuil de la fiche entreprise", "euros0"]],
      messages: "Ce qui a changé depuis la dernière prévision, puis les alertes et les leviers",
      onglets: [
        {
          nom: "13 semaines",
          colonnes: [["Semaine", "texte"], ["Du", "date"], ["Encaissements", "euros0"], ["Décaissements", "euros0"], ["Solde de fin de semaine", "euros0"], ["Sous le seuil ?", "statut"]],
          total: ["Encaissements", "Décaissements"],
          graphique: { type: "ligne", titre: "Solde de fin de semaine", x: "Semaine", series: ["Solde de fin de semaine"] },
          notes: "Les hypothèses retenues (retards clients, factures incertaines hors total)",
        },
      ],
    },
  ],
  "ecarts-budget": [
    {
      type: "xlsx",
      fichier: "Ecarts-budget-AAAA-MM.xlsx",
      titre: "Écarts au budget",
      contenu: "la synthèse des écarts, le tableau du mois et celui du cumul, avec la cause de chaque écart",
      chiffres: [["Résultat du mois", "euros0"], ["Écart au budget du mois", "euros0"], ["Écart au budget en cumul", "euros0"]],
      messages: "Le commentaire de chaque écart retenu, en 2 phrases au plus",
      onglets: [
        {
          nom: "Mois",
          colonnes: [["Ligne", "texte"], ["Réalisé", "euros0"], ["Budget", "euros0"], ["Écart en euros", "euros0"], ["Écart en %", "pourcent"], ["Cause", "texte"], ["Calendrier ou fond", "statut"]],
          notes: "Ce qu'il faut vérifier, et les comptes non rattachés au budget",
        },
        {
          nom: "Cumul",
          colonnes: [["Ligne", "texte"], ["Réalisé", "euros0"], ["Budget", "euros0"], ["Écart en euros", "euros0"], ["Écart en %", "pourcent"], ["Cause", "texte"], ["Calendrier ou fond", "statut"]],
        },
      ],
    },
  ],
  "construction-budget": [
    {
      type: "xlsx",
      fichier: "Budget-AAAA.xlsx",
      titre: "Budget de l'exercice",
      contenu: "les hypothèses à valider, le budget mois par mois et les risques avec leur sensibilité",
      messages: "Les 3 risques principaux et ce que coûtent 10 % de chiffre d'affaires en moins",
      onglets: [
        { nom: "Hypothèses", colonnes: [["N°", "texte"], ["Hypothèse", "texte"], ["Statut", "statut"]], notes: "Statut : « Donnée par la direction » ou « Proposée, à valider »" },
        {
          nom: "Budget mensuel",
          colonnes: [["Poste", "texte"], ["Mois 1", "euros0"], ["Mois 2", "euros0"], ["Mois 3", "euros0"], ["Mois 4", "euros0"], ["Mois 5", "euros0"], ["Mois 6", "euros0"], ["Mois 7", "euros0"], ["Mois 8", "euros0"], ["Mois 9", "euros0"], ["Mois 10", "euros0"], ["Mois 11", "euros0"], ["Mois 12", "euros0"], ["Total", "euros0"]],
          notes: "Remplace « Mois 1 » à « Mois 12 » par les mois de l'exercice (Janv. 2027…)",
        },
        { nom: "Trésorerie", colonnes: [["Mois", "texte"], ["Trésorerie de fin de mois", "euros0"]], graphique: { type: "ligne", titre: "Trésorerie de fin de mois", x: "Mois", series: ["Trésorerie de fin de mois"] } },
      ],
    },
  ],
  "scenarios-financiers": [
    {
      type: "xlsx",
      fichier: "Scenarios-[sujet]-AAAA-MM.xlsx",
      titre: "Scénarios financiers",
      contenu: "la lecture pour la direction, le comparatif des 3 scénarios, la trésorerie mois par mois en courbes et les hypothèses",
      chiffres: [["Point de bascule", "texte"]],
      messages: "Les 5 lignes de lecture pour la direction",
      onglets: [
        { nom: "Comparatif", colonnes: [["Scénario", "texte"], ["Résultat", "euros0"], ["Trésorerie au plus bas", "euros0"], ["Mois du plus bas", "texte"]] },
        {
          nom: "Mois par mois",
          colonnes: [["Mois", "texte"], ["Prudent", "euros0"], ["Central", "euros0"], ["Ambitieux", "euros0"]],
          graphique: { type: "ligne", titre: "Trésorerie de fin de mois", x: "Mois", series: ["Prudent", "Central", "Ambitieux"] },
        },
        { nom: "Hypothèses", colonnes: [["Hypothèse", "texte"], ["Prudent", "texte"], ["Central", "texte"], ["Ambitieux", "texte"], ["Statut", "statut"]] },
      ],
    },
  ],
  "reporting-mensuel": [
    {
      type: "docx",
      pdf: true,
      fichier: "Reporting-AAAA-MM.docx",
      titre: "Reporting de [mois AAAA]",
      contenu: "le reporting du mois, prêt à relire : chiffres clés, commentaire, décisions et points à vérifier",
      blocs: [
        { encadre: "**À vérifier avant l'envoi :** … (seulement si la clôture du mois n'est pas terminée)" },
        {
          titre: "Les chiffres clés",
          tableau: { colonnes: [["Indicateur", "texte"], ["Mois", "euros0"], ["Budget", "euros0"], ["An passé", "euros0"], ["Cumul", "euros0"], ["Budget cumulé", "euros0"]], lignes: [["…", 0, 0, 0, 0, 0]] },
        },
        { titre: "Le commentaire", texte: "…" },
        { titre: "Les décisions à prendre", puces: ["…"] },
        { titre: "À vérifier avant l'envoi", puces: ["…"] },
      ],
    },
  ],
  "synthese-direction": [
    {
      type: "docx",
      pdf: true,
      fichier: "Synthese-[destinataire]-AAAA-MM.docx",
      titre: "Synthèse financière, [période]",
      contenu: "une page pour la direction, les associés ou la banque, prête à imprimer",
      blocs: [
        { titre: "1. [Premier message, en une phrase]", texte: "Le chiffre, ce qu'il veut dire, ce qu'on fait." },
        { titre: "2. [Deuxième message]", texte: "…" },
        { titre: "3. [Troisième message]", texte: "…" },
        { titre: "Les chiffres", tableau: { colonnes: [["Indicateur", "texte"], ["Montant", "euros0"], ["Évolution", "pourcent"]], lignes: [["…", 0, 0]] } },
        { titre: "Les décisions attendues", puces: ["… (avant le JJ/MM)"] },
      ],
    },
  ],
  "relances-clients": [
    {
      type: "xlsx",
      fichier: "Relances-clients-AAAA-MM-JJ.xlsx",
      titre: "Relances clients",
      contenu: "le tableau des relances par client et les factures écartées",
      chiffres: [["Montant en retard", "euros"], ["Clients à relancer", "nombre"]],
      onglets: [
        {
          nom: "Relances",
          colonnes: [["Client", "texte"], ["Factures", "texte"], ["Montant dû", "euros"], ["Retard le plus ancien (jours)", "nombre"], ["Niveau", "statut"], ["Action", "texte"]],
          total: ["Montant dû"],
          notes: "Niveau : Basse (moins de 15 jours), Moyenne (15 à 60 jours), Haute (plus de 60 jours)",
        },
        { nom: "Écartées", colonnes: [["Client", "texte"], ["Facture", "texte"], ["Montant", "euros"], ["Pourquoi", "texte"]] },
      ],
    },
    {
      type: "docx",
      fichier: "Brouillons-relances-AAAA-MM-JJ.docx",
      titre: "Brouillons de relance",
      contenu: "un brouillon de mail par client, prêt à relire et à envoyer",
      blocs: [
        { titre: "[Client 1]", mail: { a: "[adresse du client]", objet: "…", corps: "Bonjour,\n\n…\n\nBien cordialement,\n[Signature]" } },
        { saut_de_page: true, titre: "[Client 2]", mail: { a: "…", objet: "…", corps: "…" } },
      ],
    },
  ],
  "echeances-fiscales-sociales": [
    {
      type: "xlsx",
      fichier: "Echeances-AAAA-MM-JJ.xlsx",
      titre: "Échéances fiscales, sociales et contractuelles",
      contenu: "les 3 actions de la semaine et le tableau des échéances avec le lien officiel de chacune",
      messages: "Les 3 actions de la semaine",
      onglets: [
        {
          nom: "Échéances",
          colonnes: [["Date", "date"], ["Échéance", "texte"], ["Source", "lien"], ["À préparer", "texte"], ["Qui", "texte"], ["Statut", "statut"]],
          notes: "Les échéances qui tombent pendant une clôture ou des congés",
        },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 24 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Clôture et comptabilité */
  {
    id: "rapprochement",
    name: "Rapprochement",
    pole: "cloture",
    mode: "installer",
    mission: "Liste les écarts entre la banque et la compta, et propose l'explication de chacun.",
    skill: {
      name: "rapprochement-bancaire",
      description:
        "Rapproche le relevé bancaire et le compte de banque en comptabilité, et liste les écarts à expliquer. À utiliser chaque semaine ou avant une clôture.",
      body: body(
        "Rapprochement bancaire",
        "Tu rapproches les opérations du relevé bancaire et les écritures du compte de banque dans la comptabilité, et tu listes les écarts à expliquer.",
        `- le relevé bancaire de la période (export de la banque) ;
- le grand livre du compte de banque sur la même période ;
- le dernier état de rapprochement, s'il existe.`,
        `1. Vérifie que les deux fichiers couvrent la même période et le même compte. Compare le solde d'ouverture du relevé au solde du dernier rapprochement.
2. Associe les opérations une à une : même montant, dates proches (5 jours d'écart au plus, ou la tolérance de la fiche entreprise), libellés cohérents.
3. Cherche ensuite les regroupements : une remise de chèques ou un prélèvement groupé qui correspond à plusieurs écritures, et l'inverse.
4. Classe ce qui reste : en banque mais pas en compta (frais, prélèvements, virements reçus non saisis) ; en compta mais pas en banque (chèques émis non encaissés, virements en cours) ; montants différents.
5. Établis l'état de rapprochement : le solde bancaire, corrigé des opérations en suspens, doit donner le solde comptable. Montre l'écart résiduel s'il en reste un.
6. Pour chaque écart, propose l'explication la plus probable et l'action : écriture à passer, pièce à demander, opération à surveiller.`,
        `1. L'état de rapprochement : soldes, opérations en suspens, écart résiduel.
2. Un tableau des écarts : Date | Libellé | Montant | Côté (banque ou compta) | Explication probable | Action proposée | Priorité.
3. À part, les opérations en suspens depuis plus de 30 jours.`,
        `- Tu proposes les écritures, tu ne les passes pas.
- Un écart inexpliqué reste inexpliqué : ne force jamais un rapprochement.`
      ),
    },
  },
  {
    id: "revision",
    name: "Révision",
    pole: "cloture",
    mode: "installer",
    mission: "Passe la balance en revue avant la clôture et liste les comptes à justifier.",
    skill: {
      name: "revision-avant-cloture",
      description:
        "Passe la balance en revue avant la clôture du mois ou de l'exercice, et liste les comptes à justifier et les pièces à demander. À utiliser avec une balance générale.",
      body: body(
        "Révision avant la clôture",
        "Tu passes la balance en revue avant la clôture (du mois ou de l'exercice) et tu listes les comptes à justifier, avec la pièce ou la réponse à obtenir pour chacun.",
        `- la balance générale à la date de clôture ;
- si possible la balance de la période précédente ou de l'an passé ;
- le grand livre, pour les comptes à creuser.`,
        `1. Vérifie la balance : total des débits égal au total des crédits, bonne période, bonne date.
2. Repère les soldes de sens anormal : client créditeur, fournisseur débiteur, caisse créditrice, banque créditrice sans découvert autorisé.
3. Liste les comptes d'attente et transitoires non soldés (comptes 47) et les virements internes non soldés (comptes 58).
4. Compare à la période précédente : les variations au-delà du seuil de la fiche entreprise (à défaut, 20 % et un montant significatif) sans explication évidente.
5. Fais les contrôles de cohérence : TVA collectée et chiffre d'affaires, charges sociales et salaires, dotations aux amortissements et immobilisations, charges à payer et produits à recevoir habituels absents.
6. Pour chaque point : la question à poser et la pièce à demander.`,
        `1. Un tableau : Priorité | Compte | Libellé | Solde | Ce qui pose question | Pièce ou réponse à obtenir. Priorités : Haute (bloquant pour la clôture), Moyenne (à justifier), Basse (à documenter).
2. La liste des demandes à envoyer, regroupées par interlocuteur.
3. Une synthèse de 3 lignes au plus.`,
        `- Ne conclus jamais qu'un compte est faux : tu signales ce qui mérite une vérification.
- Tu ne remplaces pas la révision, tu la prépares.`
      ),
    },
  },
  {
    id: "saisie",
    name: "Saisie",
    pole: "cloture",
    mode: "centrale",
    mission: "Lit les factures et les pièces, propose l'écriture et la passe dans votre logiciel une fois validée.",
  },
  {
    id: "lettrage",
    name: "Lettrage",
    pole: "cloture",
    mode: "centrale",
    mission: "Lettre les comptes clients et fournisseurs dans votre logiciel et vous laisse les cas douteux.",
  },

  /* Trésorerie */
  {
    id: "cash",
    name: "Cash",
    pole: "tresorerie",
    mode: "installer",
    mission: "Met à jour la prévision de trésorerie sur 13 semaines, chaque lundi.",
    skill: {
      name: "prevision-tresorerie",
      description:
        "Met à jour la prévision de trésorerie sur 13 semaines à partir des soldes bancaires et des factures à encaisser et à payer. À utiliser chaque lundi ou avant un paiement important.",
      body: body(
        "Prévision de trésorerie sur 13 semaines",
        "Tu tiens la prévision de trésorerie des 13 prochaines semaines, semaine par semaine, et tu signales les semaines qui passent sous le seuil de la fiche entreprise.",
        `- les soldes bancaires du jour ;
- les factures clients non encaissées, avec leur échéance (balance âgée clients) ;
- les factures fournisseurs non payées, avec leur échéance ;
- les décaissements récurrents (salaires, charges sociales, loyers, emprunts, impôts), dans la fiche entreprise ou le grand livre ;
- la prévision de la semaine précédente, si elle existe.`,
        `1. Pars des soldes bancaires réels du jour, au total et banque par banque.
2. Encaissements : place chaque facture client à sa date probable, pas seulement à son échéance. Applique le retard moyen constaté du client quand tu le connais. Les factures en retard de plus de 60 jours vont dans une ligne « incertain », hors total.
3. Décaissements : les fournisseurs à leur échéance, puis les dépenses récurrentes à leur date habituelle.
4. Calcule le solde de fin de chaque semaine.
5. Compare à la prévision précédente et explique les 3 plus gros écarts.
6. Pour chaque semaine sous le seuil : ce qui la fait baisser et 2 ou 3 leviers (relance ciblée, paiement à décaler à négocier avec le fournisseur, ligne de financement à mobiliser).`,
        `1. Un tableau sur 13 semaines : Semaine | Encaissements | Décaissements | Solde de fin de semaine | Sous le seuil ?
2. Ce qui a changé depuis la dernière prévision.
3. Les alertes et les leviers.
4. Les hypothèses retenues, en fin de document.`,
        `- Tu ne décides d'aucun paiement ni d'aucun décalage : tu les proposes.
- Distingue toujours le certain (signé, facturé) du probable.`
      ),
    },
  },
  {
    id: "banques",
    name: "Banques",
    pole: "tresorerie",
    mode: "centrale",
    mission: "Impute les opérations bancaires au bon compte dans votre logiciel et signale celles sans justificatif.",
  },
  {
    id: "paiements",
    name: "Paiements",
    pole: "tresorerie",
    mode: "centrale",
    mission: "Prépare le lot de virements fournisseurs selon les échéances et la trésorerie, à valider avant tout paiement.",
  },
  {
    id: "emprunts",
    name: "Emprunts",
    pole: "tresorerie",
    mode: "centrale",
    mission: "Passe les échéances d'emprunt et suit les remboursements et les ratios demandés par la banque.",
  },

  /* Budget et prévisions */
  {
    id: "ecarts",
    name: "Écarts",
    pole: "budget",
    mode: "installer",
    mission: "Explique chaque écart au budget, ligne par ligne.",
    skill: {
      name: "ecarts-budget",
      description:
        "Compare le réalisé au budget et explique chaque écart significatif, ligne par ligne. À utiliser chaque mois avec la balance ou le compte de résultat et le fichier budget.",
      body: body(
        "Écarts au budget",
        "Tu compares le réalisé du mois et du cumul au budget, et tu expliques chaque écart significatif, ligne par ligne.",
        `- le compte de résultat ou la balance du mois clos ;
- le budget mensualisé ;
- si possible le réalisé de l'an passé.`,
        `1. Fais correspondre les comptes du réalisé aux lignes du budget. Liste les comptes que tu n'arrives pas à rattacher.
2. Pour chaque ligne : réalisé, budget, écart en euros et en pourcentage, sur le mois et en cumul.
3. Retiens les écarts au-delà du seuil de la fiche entreprise (à défaut, 5 % et un montant significatif).
4. Pour chacun, cherche la cause dans les données : volume, prix, décalage de date (facture arrivée en avance ou en retard), élément exceptionnel, imputation probablement erronée. Va dans le grand livre si nécessaire.
5. Distingue l'écart de calendrier, qui se rattrapera, de l'écart de fond, qui change l'année.`,
        `1. Un tableau : Ligne | Réalisé | Budget | Écart en euros | Écart en % | Cause | Calendrier ou fond.
2. Le commentaire de chaque écart retenu, en 2 phrases au plus.
3. Ce qu'il faut vérifier.`,
        `- Une cause que les données ne démontrent pas s'écrit « hypothèse à confirmer ».`
      ),
    },
  },
  {
    id: "budget",
    name: "Budget",
    pole: "budget",
    mode: "installer",
    mission: "Construit le budget de l'année à partir du réalisé et des hypothèses de la direction.",
    skill: {
      name: "construction-budget",
      description:
        "Construit le budget annuel mois par mois à partir du réalisé et des hypothèses validées par la direction. À utiliser pour préparer ou réviser un budget.",
      body: body(
        "Construction du budget",
        "Tu construis le budget annuel, mois par mois, à partir du réalisé et des hypothèses validées par la direction.",
        `- le réalisé des 12 derniers mois, mois par mois ;
- les hypothèses de la direction : croissance, prix, embauches, investissements ;
- les contrats connus : loyers, abonnements, emprunts.`,
        `1. Commence par la liste des hypothèses à faire valider, avant tout calcul. Une hypothèse que la direction n'a pas donnée est écrite en clair comme une proposition.
2. Construis le chiffre d'affaires par activité ou par client clé, avec la saisonnalité observée sur le réalisé.
3. Les charges variables en pourcentage du chiffre d'affaires, les charges fixes au réel connu (contrats), la masse salariale embauche par embauche.
4. Ajoute les investissements et le financement, puis la trésorerie qui en découle, mois par mois.
5. Vérifie la cohérence : marge, point mort, trésorerie minimale de la fiche entreprise.`,
        `1. Les hypothèses, en liste numérotée, chacune marquée « donnée par la direction » ou « proposée, à valider ».
2. Le budget mois par mois, en tableau.
3. Les 3 risques principaux et la sensibilité : ce que coûtent 10 % de chiffre d'affaires en moins.`,
        `- Le budget reste une proposition tant que la direction n'a pas validé les hypothèses.`
      ),
    },
  },
  {
    id: "scenarios",
    name: "Scénarios",
    pole: "budget",
    mode: "installer",
    mission: "Simule l'effet d'une décision sur le résultat et la trésorerie, en trois scénarios.",
    skill: {
      name: "scenarios-financiers",
      description:
        "Simule l'effet d'une décision ou d'un aléa sur le résultat et la trésorerie, en trois scénarios. À utiliser avant une embauche, un investissement, une hausse de prix ou un financement.",
      body: body(
        "Scénarios financiers",
        "Tu simules l'effet d'une décision ou d'un aléa sur le résultat et la trésorerie, en trois scénarios : prudent, central, ambitieux.",
        `- le budget ou le dernier atterrissage ;
- la décision ou l'aléa à tester : embauche, investissement, hausse de prix, perte d'un client, délai de paiement allongé ;
- la prévision de trésorerie, si elle existe.`,
        `1. Reformule la question en une phrase. Liste les hypothèses de chaque scénario et fais-les valider si elles ne sont pas données.
2. Calcule l'effet sur le chiffre d'affaires, la marge, le résultat et la trésorerie, mois par mois sur 12 mois.
3. Trouve le point de bascule : le niveau à partir duquel la décision devient défavorable, ou la trésorerie passe sous le seuil de la fiche entreprise.
4. Note ce qui ne se chiffre pas : risque social, image, dépendance à un client.`,
        `1. Un tableau comparatif des 3 scénarios : résultat, trésorerie au plus bas, mois du plus bas.
2. Le point de bascule.
3. 5 lignes de lecture pour la direction.`,
        `- Tu éclaires une décision, tu ne la prends pas.
- N'invente aucune hypothèse de marché : demande-la, ou écris-la comme une proposition.`
      ),
    },
  },
  {
    id: "atterrissage",
    name: "Atterrissage",
    pole: "budget",
    mode: "centrale",
    mission: "Relit le réalisé dans votre logiciel chaque mois et met à jour l'atterrissage de l'année dans votre fichier budget.",
  },

  /* Reporting */
  {
    id: "reporting",
    name: "Reporting",
    pole: "reporting",
    mode: "installer",
    mission: "Lit la balance le 1er du mois, la compare au budget et prépare le commentaire des écarts.",
    skill: {
      name: "reporting-mensuel",
      description:
        "Prépare le reporting du mois clos avec les chiffres clés, la comparaison au budget et à l'an passé et le commentaire des écarts à relire. À utiliser en début de mois.",
      body: body(
        "Reporting mensuel",
        "Tu prépares le reporting du mois clos : les chiffres clés, la comparaison au budget et au même mois de l'an passé, et le commentaire des écarts, prêt à relire.",
        `- la balance du mois clos et du cumul de l'exercice ;
- le budget ;
- la balance du même mois de l'an passé ;
- la prévision de trésorerie et la balance âgée clients, si elles sont disponibles.`,
        `1. Vérifie que la balance est bien celle du mois clos et signale ce qui manque : saisie incomplète, rapprochement bancaire non fait.
2. Calcule les chiffres clés, sur le mois et en cumul : chiffre d'affaires, marge brute, charges de personnel, excédent brut d'exploitation, résultat, trésorerie, encours clients et retards.
3. Compare au budget et à l'an passé. Retiens les écarts au-delà du seuil de la fiche entreprise.
4. Rédige le commentaire : ce qui va bien, ce qui décroche, la cause, ce qui est fait ou reste à décider.
5. Liste les points à vérifier avant l'envoi.`,
        `1. Un tableau des chiffres clés : Mois | Budget | An passé | Cumul | Budget cumulé.
2. Le commentaire, en 10 lignes au plus.
3. Les décisions à prendre.
4. Les points à vérifier avant l'envoi.`,
        `- Le reporting part après une relecture humaine : tu n'envoies rien.
- Si la clôture du mois n'est pas terminée, écris-le en tête du document.`
      ),
    },
  },
  {
    id: "synthese",
    name: "Synthèse direction",
    pole: "reporting",
    mode: "installer",
    mission: "Rédige une synthèse d'une page pour la direction, les associés ou la banque, sans jargon.",
    skill: {
      name: "synthese-direction",
      description:
        "Rédige une synthèse financière d'une page pour la direction, les associés ou la banque, sans jargon. À utiliser après le reporting ou avant un comité ou un rendez-vous bancaire.",
      body: body(
        "Synthèse pour la direction",
        "Tu rédiges une synthèse financière d'une page pour la direction, les associés ou la banque, sans jargon.",
        `- le reporting du mois ou les chiffres clés ;
- la prévision de trésorerie ;
- les décisions en cours ;
- le destinataire (direction, associés, banque) et ce qu'il attend.`,
        `1. Adapte-toi au lecteur : un dirigeant veut décider, un associé veut comprendre la tendance, un banquier veut la capacité de remboursement et la trésorerie.
2. Trois messages au plus. Pour chacun : un chiffre, ce qu'il veut dire, ce qu'on fait.
3. Remplace le jargon par des mots simples (« ce qui reste en caisse une fois les charges payées » plutôt que « flux de trésorerie disponible »), sauf pour un banquier.
4. Termine par les décisions attendues, chacune avec une date.`,
        `Une page : un titre avec la période, les 3 messages, un tableau de 5 chiffres au plus, les décisions attendues.`,
        `- N'embellis rien : un chiffre défavorable est dit clairement, avec sa cause.`
      ),
    },
  },
  {
    id: "indicateurs",
    name: "Indicateurs",
    pole: "reporting",
    mode: "centrale",
    mission: "Tient votre tableau de bord à jour chaque jour, à partir de la compta, de la banque et de la facturation.",
  },
  {
    id: "marges",
    name: "Marges",
    pole: "reporting",
    mode: "centrale",
    mission: "Calcule les marges par client, produit ou chantier en croisant la facturation et la comptabilité.",
  },

  /* Relances et encaissements */
  {
    id: "relances",
    name: "Relances",
    pole: "relances",
    mode: "installer",
    mission: "Classe les retards de paiement et prépare les mails de relance, client par client.",
    skill: {
      name: "relances-clients",
      description:
        "Classe les factures clients en retard et prépare les mails de relance, adaptés au retard et au client. À utiliser avec la balance âgée clients. N'envoie rien.",
      body: body(
        "Relances clients",
        "Tu classes les factures clients en retard et tu prépares les mails de relance, adaptés au retard et au client. Tu n'envoies rien.",
        `- la balance âgée clients ou la liste des factures non réglées (client, numéro, date, échéance, montant) ;
- les encaissements reçus depuis cet export ;
- les litiges en cours et les clients clés (fiche entreprise) ;
- les conditions de paiement : conditions générales de vente ou contrat.`,
        `1. Écarte d'abord les factures payées depuis l'export, celles en litige et celles qui ont un échéancier accordé : pas de relance, une ligne « à suivre ».
2. Calcule le retard de chaque facture à la date du jour et classe : moins de 15 jours, 15 à 30 jours, 30 à 60 jours, plus de 60 jours.
3. Regroupe par client : un seul mail par client, qui reprend toutes ses factures en retard.
4. Adapte le ton au retard : courtois et factuel au début, ferme ensuite ; au-delà de 60 jours, un dernier rappel avant mise en demeure, à faire valider par la direction. Pour un client clé, propose un appel avant tout mail ferme.
5. Les pénalités de retard et l'indemnité forfaitaire pour frais de recouvrement (40 €, article D441-5 du Code de commerce) ne sont mentionnées que si elles figurent sur la facture ou dans les conditions de vente, et seulement à partir du ton ferme.
6. Rédige les mails : un objet clair, les numéros et montants, la date d'échéance, le moyen de paiement, l'interlocuteur à contacter.`,
        `1. Un tableau : Client | Factures | Montant dû | Retard le plus ancien | Niveau | Action (mail, appel, mise en demeure à valider).
2. Les brouillons de mails, un par client.
3. Les factures écartées, et pourquoi.`,
        `- Tu n'envoies aucun mail : une personne relit et envoie.
- Ne cite jamais un délai légal de paiement de mémoire : la rédaction actuelle de l'article L441-10 du Code de commerce est remplacée au 1er janvier 2027. Reprends les conditions écrites sur la facture ou le contrat, et fais vérifier le texte en vigueur avant de le citer.`
      ),
    },
  },
  {
    id: "recouvrement",
    name: "Recouvrement",
    pole: "relances",
    mode: "centrale",
    mission: "Envoie les relances que vous avez validées depuis votre boîte mail, au bon moment, et note chaque échange.",
  },
  {
    id: "encaissements",
    name: "Encaissements",
    pole: "relances",
    mode: "centrale",
    mission: "Affecte les paiements reçus aux bonnes factures dans votre logiciel et signale les paiements partiels.",
  },
  {
    id: "litiges",
    name: "Litiges",
    pole: "relances",
    mode: "centrale",
    mission: "Rassemble les échanges et les pièces d'un litige client, et suspend les relances le temps de le régler.",
  },

  /* Contrôle et conformité */
  {
    id: "echeances",
    name: "Échéances",
    pole: "controle",
    mode: "installer",
    mission: "Liste les échéances fiscales, sociales et contractuelles à venir, et ce qu'il faut préparer.",
    skill: {
      name: "echeances-fiscales-sociales",
      description:
        "Liste les échéances fiscales, sociales et contractuelles des prochaines semaines et ce qu'il faut préparer pour chacune. À utiliser chaque lundi ou avant de planifier la clôture.",
      body: body(
        "Échéances fiscales, sociales et contractuelles",
        "Tu listes les échéances fiscales, sociales et contractuelles des prochaines semaines, et ce qu'il faut préparer pour chacune.",
        `- la fiche entreprise : régime de TVA, date de clôture, effectif, emprunts, contrats ;
- la période à couvrir (par défaut, les 15 prochains jours) ;
- un connecteur de sources officielles ou la recherche web, si disponible.`,
        `1. Liste les obligations qui s'appliquent à l'entreprise d'après la fiche : TVA, impôt sur les sociétés et acomptes, cotisation foncière des entreprises, déclarations sociales, échéances d'emprunt, loyers, contrats.
2. Vérifie chaque date fiscale ou sociale sur la source officielle de l'année en cours (calendrier fiscal sur impots.gouv.fr, urssaf.fr, net-entreprises.fr). Jamais de date de mémoire : si tu ne peux pas la vérifier, écris « date à vérifier » avec le lien où la lire.
3. Pour chaque échéance : ce qu'il faut préparer, qui le fait, combien de jours avant.
4. Signale les échéances qui tombent pendant une clôture ou des congés.`,
        `1. Un tableau : Date | Échéance | Source (lien) | À préparer | Qui | Statut.
2. Les 3 actions de la semaine.`,
        `- Tu ne déposes et ne télédéclares rien.
- La date limite exacte peut dépendre du numéro SIREN ou du régime : renvoie toujours au lien officiel.`
      ),
    },
  },
  {
    id: "tva",
    name: "TVA",
    pole: "controle",
    mode: "centrale",
    mission: "Prépare la déclaration de TVA depuis votre logiciel et contrôle sa cohérence avec le chiffre d'affaires, avant votre validation.",
  },
  {
    id: "notes-de-frais",
    name: "Notes de frais",
    pole: "controle",
    mode: "centrale",
    mission: "Contrôle les notes de frais au regard de votre politique et les passe en comptabilité une fois validées.",
  },
  {
    id: "alertes",
    name: "Alertes",
    pole: "controle",
    mode: "centrale",
    mission: "Surveille chaque jour les seuils de votre fiche entreprise (trésorerie, retards, marges) et vous prévient au premier dépassement.",
  },
];

/* ─────────────────────────────── Les 12 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    pole: "cloture",
    title: "Les comptes d'attente à solder avant la clôture",
    prompt: `Voici la balance générale au [date]. Liste les comptes d'attente et transitoires qui ne sont pas soldés (comptes 47 et virements internes 58). Pour chacun : le solde, depuis quand il traîne si le grand livre le montre, l'explication la plus probable et la pièce ou la réponse à obtenir pour le solder. Classe du plus gros au plus petit montant. N'invente aucune explication : écris « inconnue » quand les données ne permettent pas de conclure.`,
  },
  {
    number: "02",
    pole: "cloture",
    title: "Les charges et produits oubliés sur la période",
    prompt: `Clôture au [date]. Voici le grand livre des 12 derniers mois et la liste des factures reçues ou émises depuis le [date]. Repère les charges et les produits qui reviennent chaque mois (loyers, abonnements, honoraires, énergie, prestations récurrentes) et qui n'apparaissent pas sur la période close. Pour chacun : le montant probable d'après l'historique, la pièce à demander et l'écriture de régularisation à proposer. Je valide avant toute saisie.`,
  },
  {
    number: "03",
    pole: "tresorerie",
    title: "Pourquoi la trésorerie a bougé ce mois-ci",
    prompt: `Voici les soldes bancaires au début et à la fin de [mois], le compte de résultat du mois et la variation des comptes clients, fournisseurs et dettes fiscales et sociales. Explique la variation de trésorerie en 4 blocs : l'activité (le résultat), les clients et les fournisseurs, les investissements, les emprunts et les apports. Un tableau, puis 5 lignes en français simple pour un dirigeant. Dis-moi si un montant ne se raccorde pas.`,
  },
  {
    number: "04",
    pole: "tresorerie",
    title: "Le plan si la trésorerie passe sous le seuil",
    prompt: `Ma prévision montre une trésorerie de [montant] la semaine du [date], sous mon seuil de [montant]. Voici la prévision, la balance âgée clients et les factures fournisseurs à payer. Propose un plan en trois temps : cette semaine (relances ciblées sur les plus gros retards, paiements à décaler à négocier), dans le mois, et si cela ne suffit pas (financement court terme à étudier avec la banque). Pour chaque action : l'effet estimé en euros, la date et la personne. Ne propose aucun retard de paiement sans l'accord du fournisseur.`,
  },
  {
    number: "05",
    pole: "budget",
    title: "Les hypothèses du budget à faire valider",
    prompt: `Je prépare le budget [année]. Voici le réalisé mois par mois des 12 derniers mois. Avant tout calcul, liste les hypothèses que la direction doit valider : chiffre d'affaires par activité, prix, saisonnalité, embauches, salaires, investissements, financement. Pour chacune : ce que montre le réalisé, une valeur de départ proposée et la question à poser à la direction. Présente-le comme un questionnaire que je peux envoyer tel quel.`,
  },
  {
    number: "06",
    pole: "budget",
    title: "Comparer deux versions du budget",
    prompt: `Voici deux versions du budget [année] : [version 1] et [version 2]. Fais un tableau des différences ligne par ligne (écart en euros et en pourcentage), puis explique en 5 lignes ce qui change vraiment : les hypothèses modifiées, l'effet sur le résultat et sur la trésorerie au plus bas. Signale les lignes qui ont changé sans hypothèse expliquée.`,
  },
  {
    number: "07",
    pole: "reporting",
    title: "Le résultat du mois expliqué à un non-financier",
    prompt: `Voici le compte de résultat de [mois] et le budget. Explique-le à un dirigeant qui n'est pas financier, en 8 lignes au plus : ce qu'on a vendu, ce que cela a coûté, ce qu'il reste, et pourquoi c'est différent du budget. Pas de jargon, pas de sigle, des chiffres arrondis au millier d'euros. Termine par la seule question qu'il devrait se poser ce mois-ci.`,
  },
  {
    number: "08",
    pole: "reporting",
    title: "Les 5 questions que la direction va poser",
    prompt: `Voici le reporting de [mois] que je vais présenter à [la direction, aux associés ou au conseil]. Mets-toi à la place d'un dirigeant exigeant : quelles sont les 5 questions qu'il va poser ? Pour chacune, la réponse que les données permettent de donner, et ce qu'il me manque pour répondre. Classe-les de la plus probable à la moins probable.`,
  },
  {
    number: "09",
    pole: "relances",
    title: "Les 10 clients à appeler cette semaine",
    prompt: `Voici la balance âgée clients au [date] et la liste des encaissements reçus depuis. Sors les 10 clients à appeler en priorité cette semaine, en tenant compte du montant, de l'ancienneté du retard et de l'historique de paiement. Pour chacun : le montant dû, la facture la plus ancienne, ce qu'il faut obtenir pendant l'appel (une date de paiement, un échéancier ou la raison du blocage) et une phrase pour ouvrir l'appel. Écarte les clients en litige et liste-les à part.`,
  },
  {
    number: "10",
    pole: "relances",
    title: "Répondre à un client qui conteste une facture",
    prompt: `Un client conteste la facture [numéro] de [montant]. Voici son mail, la facture, le devis ou le contrat signé et les échanges utiles. Dis ce qui est fondé et ce qui ne l'est pas, au regard des documents. Puis rédige une réponse courtoise et précise : ce que nous reconnaissons, ce que nous maintenons, notre proposition (avoir partiel, échéancier ou maintien) et la prochaine étape. N'invente aucun engagement qui ne figure pas dans les documents. Je relis avant tout envoi.`,
  },
  {
    number: "11",
    pole: "controle",
    title: "Chiffre d'affaires et TVA collectée : la cohérence",
    prompt: `Voici, pour [période], le chiffre d'affaires par compte de produits et la TVA collectée par compte, ou la déclaration de TVA déposée. Recalcule la TVA attendue à partir du chiffre d'affaires et des taux applicables à chaque activité, compare-la à la TVA collectée et déclarée, et explique chaque écart : opérations exonérées ou autoliquidées, acomptes, avoirs, décalage d'exigibilité (encaissements ou débits), erreur probable. Classe les écarts par montant. Ne conclus pas à une erreur : dis ce qu'il faut vérifier.`,
  },
  {
    number: "12",
    pole: "controle",
    title: "Les notes de frais qui sortent des règles",
    prompt: `Voici les notes de frais de [mois] (date, salarié, nature, montant, justificatif oui ou non) et notre politique de frais : [collez la politique ou les plafonds]. Liste les dépenses qui sortent des règles : sans justificatif, au-dessus des plafonds, en double, le week-end, d'une nature non autorisée. Pour chacune : la règle concernée et la question à poser au salarié, sur un ton neutre. Termine par le total remboursable sans réserve et le total en attente.`,
  },
];

/* ─────────────────────────────── Les 8 routines ─────────────────────────────── */

const ROUTINES: Routine[] = [
  {
    number: "01",
    title: "La trésorerie du lundi",
    agents: ["Cash"],
    quand: "Chaque lundi à 8 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence prevision-tresorerie. Lis les soldes bancaires, les factures clients à encaisser et les factures fournisseurs à payer avec le connecteur [nom de votre logiciel], puis mets à jour la prévision de trésorerie des 13 prochaines semaines. Commence par les semaines sous le seuil de la fiche entreprise et par ce qui a changé depuis lundi dernier. Prépare seulement : ne paie rien et n'envoie rien.`,
  },
  {
    number: "02",
    title: "Le reporting du 1er du mois",
    agents: ["Reporting", "Écarts"],
    quand: "Le premier jour ouvré du mois, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le premier jour ouvré du mois, réponds seulement « Pas de reporting aujourd'hui » et arrête-toi. Sinon : utilise la compétence reporting-mensuel sur le mois qui vient de se terminer, puis la compétence ecarts-budget pour commenter chaque écart au budget. Lis la balance avec le connecteur [nom de votre logiciel] et le budget dans [fichier du budget]. Si la clôture du mois ne paraît pas terminée, écris-le en tête. Prépare le document à relire : n'envoie rien.`,
  },
  {
    number: "03",
    title: "Les relances du mardi",
    agents: ["Relances"],
    quand: "Chaque mardi à 9 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence relances-clients. Lis les factures clients non réglées et les encaissements récents avec le connecteur [nom de votre logiciel]. Classe les retards, écarte les litiges et les factures déjà payées, et prépare un brouillon de mail par client. N'envoie aucun mail : je relis et j'envoie moi-même.`,
  },
  {
    number: "04",
    title: "Le rapprochement du vendredi",
    agents: ["Rapprochement"],
    quand: "Chaque vendredi à 16 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence rapprochement-bancaire sur la semaine écoulée, pour chaque compte bancaire. Lis le relevé et le compte de banque avec le connecteur [nom de votre logiciel]. Donne l'écart résiduel, les opérations à expliquer et les écritures à proposer. Ne passe aucune écriture.`,
  },
  {
    number: "05",
    title: "Les échéances de la semaine",
    agents: ["Échéances"],
    quand: "Chaque lundi à 7 h 30",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence echeances-fiscales-sociales pour les 15 prochains jours. Vérifie chaque date sur la source officielle et donne le lien. Termine par les 3 actions de la semaine et par qui doit les faire.`,
  },
  {
    number: "06",
    title: "La préparation de la clôture",
    agents: ["Révision"],
    quand: "Le lundi de la semaine où le mois se termine, à 8 h",
    frequence: "Chaque semaine",
    prompt: `Si la fin du mois ne tombe pas dans les 7 prochains jours, réponds seulement « Pas de clôture cette semaine » et arrête-toi. Sinon : utilise la compétence revision-avant-cloture sur la balance à date, lue avec le connecteur [nom de votre logiciel]. Prépare la liste des comptes à justifier et des pièces à demander, regroupées par interlocuteur.`,
  },
  {
    number: "07",
    title: "La synthèse du vendredi",
    agents: ["Synthèse direction"],
    quand: "Chaque vendredi à 17 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence synthese-direction pour une note d'une page à [destinataire] : la trésorerie de la semaine, les encaissements reçus, les retards clients qui comptent et les décisions à prendre la semaine prochaine. Lis les chiffres avec le connecteur [nom de votre logiciel]. Prépare la note : n'envoie rien.`,
  },
  {
    number: "08",
    title: "Le point budget du 15",
    agents: ["Écarts"],
    quand: "Le premier jour ouvré à partir du 15, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le premier jour ouvré à partir du 15 du mois, réponds seulement « Pas de point budget aujourd'hui » et arrête-toi. Sinon : utilise la compétence ecarts-budget sur le cumul de l'année à date, lu avec le connecteur [nom de votre logiciel], et le budget dans [fichier du budget]. Dis si l'année reste en ligne avec le budget et quels postes décrochent.`,
  },
];

/* ─────────────────────────────── Les 6 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    pole: "cloture",
    title: "La clôture du mois",
    steps: [
      { agent: "Saisie", mode: "centrale", text: "Les pièces du mois sont saisies et validées." },
      { agent: "Rapprochement", mode: "installer", text: "Chaque banque est rapprochée, les écarts expliqués." },
      { agent: "Lettrage", mode: "centrale", text: "Les comptes clients et fournisseurs sont lettrés." },
      { agent: "Révision", mode: "installer", text: "Les comptes à justifier et les pièces à demander." },
      { agent: "Reporting", mode: "installer", text: "Le reporting du mois, prêt à relire." },
    ],
    prompt: `Lance la clôture de [mois]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Liste les pièces du mois qui ne semblent pas encore saisies.
2. Compétence rapprochement-bancaire, pour chaque compte.
3. Liste les comptes clients et fournisseurs qui restent à lettrer.
4. Compétence revision-avant-cloture.
5. Compétence reporting-mensuel.
N'écris rien dans le logiciel : la saisie et le lettrage se font dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "02",
    pole: "tresorerie",
    title: "La trésorerie de la semaine",
    steps: [
      { agent: "Banques", mode: "centrale", text: "Les opérations bancaires sont imputées." },
      { agent: "Rapprochement", mode: "installer", text: "Les écarts de la semaine sont expliqués." },
      { agent: "Cash", mode: "installer", text: "La prévision sur 13 semaines est à jour." },
      { agent: "Paiements", mode: "centrale", text: "Le lot de virements est prêt, vous le validez." },
    ],
    prompt: `Lance la revue de trésorerie de la semaine, en t'arrêtant après chaque étape :
1. Compétence rapprochement-bancaire sur la semaine.
2. Compétence prevision-tresorerie.
3. À partir de la prévision, propose la liste des factures fournisseurs à payer cette semaine, avec le total et l'effet sur la semaine la plus basse.
Je prépare et je valide les virements moi-même : tu ne paies rien.`,
  },
  {
    number: "03",
    pole: "budget",
    title: "Le budget de l'année",
    steps: [
      { agent: "Budget", mode: "installer", text: "Les hypothèses validées, puis le budget mois par mois." },
      { agent: "Scénarios", mode: "installer", text: "Prudent, central, ambitieux." },
      { agent: "Synthèse direction", mode: "installer", text: "Une page pour présenter le budget." },
      { agent: "Atterrissage", mode: "centrale", text: "Chaque mois, l'atterrissage de l'année mis à jour." },
    ],
    prompt: `Prépare le budget [année], en t'arrêtant après chaque étape :
1. Compétence construction-budget : commence par les hypothèses à faire valider.
2. Après ma validation, compétence scenarios-financiers : prudent, central, ambitieux.
3. Compétence synthese-direction : une page pour présenter le budget et les scénarios à la direction.`,
  },
  {
    number: "04",
    pole: "reporting",
    title: "Le reporting mensuel",
    steps: [
      { agent: "Reporting", mode: "installer", text: "Les chiffres clés et le commentaire." },
      { agent: "Écarts", mode: "installer", text: "Chaque écart au budget expliqué." },
      { agent: "Marges", mode: "centrale", text: "Les marges par client, produit ou chantier." },
      { agent: "Synthèse direction", mode: "installer", text: "Une page pour la direction, que vous envoyez." },
    ],
    prompt: `Prépare le reporting de [mois], en t'arrêtant après chaque étape :
1. Compétence reporting-mensuel.
2. Compétence ecarts-budget sur les écarts retenus.
3. Si les données de facturation sont disponibles, les marges par client ou par activité.
4. Compétence synthese-direction pour [destinataire].
Je relis et j'envoie moi-même.`,
  },
  {
    number: "05",
    pole: "relances",
    title: "Le cycle des relances",
    steps: [
      { agent: "Relances", mode: "installer", text: "Les retards classés, un brouillon par client." },
      { agent: "Recouvrement", mode: "centrale", text: "Les relances validées partent de votre boîte mail." },
      { agent: "Encaissements", mode: "centrale", text: "Les paiements reçus sont affectés aux factures." },
      { agent: "Litiges", mode: "centrale", text: "Les contestations sont suivies, les relances suspendues." },
    ],
    prompt: `Lance le cycle de relances de la semaine :
1. Compétence relances-clients.
2. Arrête-toi : je valide les brouillons et je les envoie moi-même.
3. La semaine suivante, à partir des nouveaux encaissements : liste les factures réglées, celles qui restent dues et les clients qui contestent, pour préparer la série suivante.`,
  },
  {
    number: "06",
    pole: "controle",
    title: "Le contrôle du mois",
    steps: [
      { agent: "Échéances", mode: "installer", text: "Les échéances du mois à venir." },
      { agent: "TVA", mode: "centrale", text: "La déclaration préparée et contrôlée." },
      { agent: "Notes de frais", mode: "centrale", text: "Les notes contrôlées, puis passées en comptabilité." },
      { agent: "Alertes", mode: "centrale", text: "Les seuils surveillés chaque jour." },
    ],
    prompt: `Lance le contrôle du mois de [mois], en t'arrêtant après chaque étape :
1. Compétence echeances-fiscales-sociales sur le mois à venir.
2. Contrôle de cohérence entre le chiffre d'affaires et la TVA collectée du mois (prompt 11).
3. Revue des notes de frais du mois au regard de la politique de la fiche entreprise (prompt 12).
4. Compare les chiffres du mois aux seuils de la fiche entreprise et liste ceux qui sont dépassés.`,
  },
];

/* ─────────────────────────────── La fiche entreprise ─────────────────────────────── */

export const FICHE_ENTREPRISE = `# Fiche entreprise

À remplir une seule fois. Tous les agents la lisent avant de travailler.
Remplacez les [crochets]. N'y mettez ni mot de passe, ni code d'accès, ni coordonnées bancaires complètes.

## L'entreprise

- Raison sociale : [nom]
- Activité : [ce que vous vendez, et à qui]
- Effectif : [nombre de salariés]
- Date de clôture de l'exercice : [jour et mois]
- Régime de TVA : [mensuel, trimestriel ou annuel ; débits ou encaissements]
- Logiciel comptable : [nom] · Banques : [noms] · Facturation : [outil]

## Le plan de comptes

- Comptes de banque : [numéros et banques]
- Clients et fournisseurs : [comptes collectifs ou auxiliaires utilisés]
- Comptes d'attente utilisés : [numéros]
- Sections analytiques : [activités, chantiers, établissements]
- Particularités : [ce qu'un nouveau collaborateur devrait savoir]

## Les seuils d'alerte

- Trésorerie minimale : [montant] €
- Écart au budget à commenter : au-delà de [montant] € ou [pourcentage] %
- Retard client à signaler : au-delà de [nombre] jours ou [montant] €
- Écart de rapprochement toléré : [montant] €
- Marge minimale : [pourcentage] %

## Les clients et fournisseurs clés

| Nom | Ce qu'il représente | Conditions de paiement | Ton des relances |
| --- | --- | --- | --- |
| [client] | [part du chiffre d'affaires] | [délai convenu] | [appel avant tout mail ferme] |
| [fournisseur] | [achats de l'année] | [délai convenu] | |

## Les règles de la maison

- Qui valide quoi : [écritures, paiements, relances, reporting]
- Politique de notes de frais : [plafonds et règles]
- Destinataires du reporting : [direction, associés, banque]
- Échéances récurrentes : [emprunts, loyers, contrats importants]
- Ce que l'IA ne fait jamais seule : écrire en comptabilité, payer, envoyer un mail.
`;

/* ─────────────────────────────── Fichiers à télécharger ─────────────────────────────── */

/** Compétence finale : typographie française, et la section Livrable avant les limites */
function frSkill(s: Skill, agent: string): Skill {
  const livrables = LIVRABLES[s.name];
  if (!livrables) throw new Error(`Livrable manquant pour ${s.name}`);
  return { name: s.name, description: fr(s.description), body: fr(s.body.replace("## Limites", `${sectionLivrable(livrables, agent)}## Limites`)) };
}

/** Les 24 agents, typographie française appliquée (page et fichiers téléchargés identiques) */
const LISTE: Agent[] = AGENTS.map((a) => ({ ...a, name: fr(a.name), mission: fr(a.mission), skill: a.skill ? frSkill(a.skill, a.name) : undefined }));

const SKILL_AGENTS = LISTE.filter((a): a is Agent & { skill: Skill } => a.mode === "installer" && !!a.skill);

/** Texte complet du fichier SKILL.md d'un agent */
export function skillFile(s: Skill): string {
  return `---\nname: ${s.name}\ndescription: ${s.description}\n---\n\n${s.body}\n`;
}

/** ZIP d'un agent, au format attendu par Claude : `<nom>/SKILL.md` et le script de mise en forme du livrable */
export function agentZip(s: Skill): Uint8Array {
  return createZip([
    { path: `${s.name}/SKILL.md`, data: skillFile(s) },
    { path: `${s.name}/scripts/livrable_althoce.py`, data: LIVRABLE_ALTHOCE_PY },
  ]);
}

export function agentFile(s: Skill): string {
  return `${s.name}.zip`;
}

export function agentHref(s: Skill): string {
  return `${BASE}/agents/${agentFile(s)}`;
}

/** Retrouve un agent à installer par le nom de son fichier ZIP */
export function skillByFile(file: string): Skill | undefined {
  return SKILL_AGENTS.find((a) => agentFile(a.skill) === file)?.skill;
}

export function skillFiles(): string[] {
  return SKILL_AGENTS.map((a) => agentFile(a.skill));
}

function poleTitle(id: PoleId): string {
  return POLES.find((p) => p.id === id)!.title;
}

function lisezMoi(): string {
  const installer = SKILL_AGENTS.map((a) => `- ${a.name} (${poleTitle(a.pole)}) : agents/${agentFile(a.skill)}`).join("\n");
  const centrale = LISTE.filter((a) => a.mode === "centrale").map((a) => `- ${a.name} (${poleTitle(a.pole)}) : ${a.mission}`).join("\n");
  return `# La direction financière dans Claude

6 pôles, 24 agents, 50 ressources. Par Espoir Mwami, Althoce.
La page complète : https://guide-gratuit-pi.vercel.app${BASE}

## Par où commencer

1. Remplissez fiche-entreprise.md et ajoutez-la à un projet Claude « Direction financière ».
2. Branchez votre logiciel comptable, ou préparez vos exports (balance, grand livre, relevé bancaire, balance âgée clients).
3. Installez trois agents pour commencer : Rapprochement, Cash et Relances.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 10 agents à installer

${installer}

Chaque agent livre un fichier propre (Excel ou Word) : le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Sur La Centrale : ces 14 agents, et bien d'autres

Ils agissent directement dans vos logiciels. Ils tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce : hébergée en France ou sur vos propres serveurs, avec des modèles open source par défaut. Plus besoin de passer par Claude : tout passe par une seule plateforme.
Démo gratuite de 30 minutes : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

${centrale}

## Le reste du dossier

- prompts.md : les 12 prompts
- routines.md : les 8 routines à programmer dans Claude
- workflows.md : les 6 workflows

L'IA prépare, vous validez. Rien n'entre dans la comptabilité sans votre accord.
`;
}

function promptsMd(): string {
  return `# Les 12 prompts\n\nRemplacez les [crochets], déposez vos fichiers dans la conversation et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${poleTitle(p.pole)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function routinesMd(): string {
  return `# Les 8 routines\n\nDans Claude, demandez une tâche programmée et collez le texte de la routine. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase arrête la tâche les autres jours.\nOffres payantes de Claude uniquement. Les routines tournent dans le cloud, ordinateur éteint.\n\n${ROUTINES.map(
    (r) => `## ${r.number}. ${r.title}\n\nAgents : ${r.agents.join(", ")}\nQuand : ${r.quand}\nFréquence à choisir : ${r.frequence}\n\n${r.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 6 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Les étapes marquées « La Centrale » agissent dans vos logiciels : dans Claude, vous les faites vous-même.\n\n${WORKFLOWS.map(
    (w) =>
      `## ${w.number}. ${w.title} (${poleTitle(w.pole)})\n\n${w.steps
        .map((s, i) => `${i + 1}. ${s.agent}${s.mode === "centrale" ? " (La Centrale)" : ""} : ${s.text}`)
        .join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 10 agents, la fiche entreprise, les prompts, les routines et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: "direction-financiere-claude/LISEZ-MOI.md", data: fr(lisezMoi()) },
    { path: "direction-financiere-claude/fiche-entreprise.md", data: fr(FICHE_ENTREPRISE) },
    ...SKILL_AGENTS.map((a) => ({ path: `direction-financiere-claude/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: "direction-financiere-claude/prompts.md", data: fr(promptsMd()) },
    { path: "direction-financiere-claude/routines.md", data: fr(routinesMd()) },
    { path: "direction-financiere-claude/workflows.md", data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const DIRECTION_FINANCIERE = {
  slug: SLUG,
  metaTitle: fr("La direction financière dans Claude : 6 pôles, 24 agents, 50 ressources"),
  metaDescription: fr(
    "Clôture, trésorerie, budget, reporting, relances, contrôle : 10 agents à installer dans Claude, 12 prompts, 8 routines, 6 workflows et la fiche entreprise. Les 14 agents qui agissent dans vos logiciels tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce."
  ),
  eyebrow: fr("Ressource gratuite · Direction financière"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Votre direction financière dans Claude : <accent>6 pôles, 24 agents.</accent>"),
  subtitle: fr(
    "Pour les DAF, RAF, dirigeants de PME et experts-comptables. 50 ressources : 10 agents à installer dans Claude, 12 prompts, 8 routines et 6 workflows, avec la fiche entreprise que tous les agents lisent. Les 14 agents qui agissent dans vos logiciels (saisie, lettrage, paiements, envoi des relances) tournent sur La Centrale, notre plateforme d'IA souveraine."
  ),
  promises: ["10 agents prêts à installer", "12 prompts, 8 routines, 6 workflows", "La fiche entreprise", "Démo de La Centrale, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo de La Centrale"),
  stats: [
    ["6", "pôles"],
    ["24", "agents"],
    ["50", "ressources"],
  ] as const,

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Remplissez la fiche entreprise"),
        text: fr("Activité, plan de comptes, seuils d'alerte, clients clés : une seule fois. Ajoutez-la à un projet Claude « Direction financière » : tous les agents la lisent."),
      },
      {
        title: fr("Branchez votre logiciel"),
        text: fr("Avec un connecteur, les agents lisent vos vrais chiffres. Sans connecteur, ils travaillent sur vos exports : balance, grand livre, relevé bancaire, balance âgée clients."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Rapprochement, Cash et Relances : ils parlent tout de suite au dirigeant. Ajoutez la routine du lundi, puis les autres agents à votre rythme."),
      },
    ],
  },

  fiche: {
    title: fr("La fiche entreprise, remplie une seule fois"),
    text: fr(
      "C'est elle qui évite de tout réexpliquer à chaque conversation. Les agents y lisent vos seuils (trésorerie minimale, écart à commenter, retard à signaler), votre plan de comptes, vos clients clés et qui valide quoi."
    ),
    steps: [
      fr("Téléchargez la fiche et remplacez les [crochets]."),
      fr("Dans Claude, créez un projet « Direction financière » et ajoutez la fiche à ses connaissances."),
      fr("Installez les agents : dans ce projet, ils la lisent avant de travailler."),
    ],
    href: `${BASE}/fiche-entreprise.md`,
    file: "fiche-entreprise.md",
    contenu: fr(FICHE_ENTREPRISE),
  },

  /** Le pitch, avant les agents (consigne d'Espoir du 10/12 au soir) */
  niveaux: {
    eyebrow: fr("Claude ou La Centrale"),
    title: fr("Dans Claude, vos agents préparent. Sur La Centrale, ils agissent."),
    intro: fr(
      "Les 10 agents de ce guide fonctionnent dans Claude : ils lisent vos chiffres et vous rendent un fichier prêt à relire. Pour aller plus loin, il faut des agents qui écrivent dans vos logiciels : saisir, lettrer, imputer la banque, préparer les paiements, envoyer les relances. Cela demande une solution faite pour ça, avec des accès réglés, vos règles et une trace de chaque action : La Centrale, la solution agentique d'Althoce. Et vos chiffres ne sont pas confiés à Claude : La Centrale est hébergée en France ou sur vos propres serveurs."
    ),
    colonnes: [
      {
        icon: "folderCheck" as IconName,
        title: fr("Dans Claude"),
        sousTitre: fr("Les 10 agents à installer de ce guide"),
        points: [
          fr("Ils lisent vos chiffres et préparent l'analyse"),
          fr("Ils livrent un fichier Excel ou Word propre, prêt à relire"),
          fr("Vous saisissez et vous envoyez vous-même"),
          fr("Vos données sont traitées par Claude : prenez un compte professionnel"),
        ],
      },
      {
        icon: "server" as IconName,
        title: fr("Sur La Centrale"),
        sousTitre: fr("Les 14 agents de ce guide, et bien d'autres"),
        points: [
          fr("Ils saisissent, lettrent, paient et relancent dans vos logiciels, après votre accord"),
          fr("Vos données restent en France ou chez vous, avec des modèles open source par défaut"),
          fr("Chaque accès est réglé, chaque action est tracée"),
          fr("Plus besoin de passer par Claude : tout passe par une seule plateforme"),
        ],
      },
    ],
    note: fr("30 minutes en visio, 100 % gratuit, sans engagement."),
  },

  agents: {
    title: fr("Les 24 agents, une seule mission chacun"),
    intro: fr(
      "Chaque agent a une mission, une méthode et des limites claires. Les 10 agents à installer lisent vos chiffres et vous rendent un fichier propre, Excel ou Word, prêt à relire. Les 14 autres agissent dans vos logiciels : ils saisissent, lettrent, paient, envoient ou surveillent chaque jour. Ceux-là tournent sur La Centrale."
    ),
    pack: {
      title: fr("Les 10 agents, en un seul dossier"),
      text: fr("Les 10 fichiers d'agents, la fiche entreprise, les 12 prompts, les 8 routines et les 6 workflows."),
      href: `${BASE}/direction-financiere-claude.zip`,
      file: "direction-financiere-claude.zip",
    },
    install: [
      fr("Téléchargez le fichier de l'agent, sans l'ouvrir."),
      fr("Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence."),
      fr("Choisissez le fichier : l'agent apparaît dans votre liste. Recommencez pour chaque agent."),
    ],
    prerequisite: fr("Prérequis : l'exécution de code activée (Paramètres > Capacités). Sur Team et Enterprise, un propriétaire l'active d'abord pour tous."),
  },
  poles: POLES.map((p) => ({ ...p, title: fr(p.title) })),
  liste: LISTE,

  centrale: {
    eyebrow: fr("La Centrale by Althoce"),
    title: fr("Ces 14 agents, et bien d'autres, tournent sur La Centrale"),
    intro: fr(
      "Saisir, lettrer, imputer la banque, préparer les paiements, envoyer les relances, surveiller chaque jour : ces agents écrivent dans vos logiciels de production. Nous les installons sur La Centrale, la plateforme d'IA souveraine d'Althoce, où vos agents, vos accès et vos règles sont au même endroit."
    ),
    question: fr("Vous ne voulez pas confier vos chiffres à une IA dont vous ne maîtrisez pas l'hébergement ? C'est pour cela que La Centrale existe."),
    points: [
      {
        icon: "layoutDashboard" as IconName,
        title: fr("Plus besoin de passer par Claude"),
        text: fr("Les agents de ce guide, ceux qui agissent dans vos logiciels, vos routines : tout passe par une seule plateforme."),
      },
      {
        icon: "server" as IconName,
        title: fr("Vos données restent chez vous"),
        text: fr("Hébergée dans un cloud sécurisé en France ou sur vos propres serveurs, avec des modèles open source par défaut."),
      },
      {
        icon: "lock" as IconName,
        title: fr("Vous fixez les règles"),
        text: fr("Ce que chaque agent peut consulter, quel collaborateur accède à quel agent. Chaque action est tracée."),
      },
      {
        icon: "plug" as IconName,
        title: fr("Branchée sur vos logiciels"),
        text: fr("Comptabilité, banque, facturation, boîte mail : même les logiciels qui n'ont pas d'API."),
      },
      {
        icon: "userCheck" as IconName,
        title: fr("Rien ne part sans votre accord"),
        text: fr("Écritures, paiements, envois : les agents préparent, vous validez."),
      },
    ],
    listeTitre: fr("Les 14 agents de ce guide"),
    autres: fr("Et bien d'autres"),
    surMesure: fr("La Centrale propose aussi bien d'autres agents. Chacun est paramétré avec vous, sur vos logiciels et vos règles. On commence par un seul : celui qui vous fait gagner le plus de temps."),
    lien: { label: fr("Découvrir La Centrale"), href: "https://althoce.com/ia-souveraine/" },
    rappel: {
      title: fr("Les 14 autres agents : sur La Centrale"),
      text: fr(
        "Ces 10 agents préparent, vous saisissez et vous envoyez. Pour que la saisie, le lettrage, les paiements et les relances se fassent dans vos logiciels, avec vos données hébergées en France ou chez vous, réservez la démo de La Centrale."
      ),
    },
  },

  demo: {
    eyebrow: fr("Démo de La Centrale · 100 % gratuit"),
    title: fr("Voyez vos agents travailler dans vos logiciels, avec vos données chez vous"),
    text: fr("30 minutes en visio. Venez avec la tâche qui vous coûte le plus de temps : on regarde ensemble ce qu'un agent peut en faire. Sans engagement."),
    apports: [
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Saisie, lettrage, relances : ce qu'ils font dans vos logiciels, et ce que vous validez.") },
      { icon: "server" as IconName, title: fr("L'hébergement de vos données"), text: fr("Un cloud sécurisé en France ou vos propres serveurs : ce qui convient à votre activité.") },
      { icon: "plug" as IconName, title: fr("Vos logiciels"), text: fr("Comptabilité, banque, facturation : comment on les branche, même sans API.") },
      { icon: "route" as IconName, title: fr("Par où commencer"), text: fr("Un premier agent, sur la tâche qui vous coûte le plus de temps.") },
    ],
    rappelEyebrow: fr("La Centrale by Althoce"),
    rappelTitle: fr("Tous vos agents sur une seule plateforme, vos données chez vous"),
    rappelText: fr(
      "Les 10 agents se testent dès aujourd'hui dans Claude. Pour passer à la vitesse supérieure, La Centrale réunit tous vos agents au même endroit, sans passer par Claude : ceux de ce guide, ceux qui agissent dans vos logiciels, et bien d'autres."
    ),
    rappelPoints: [
      fr("Les agents saisissent, lettrent, paient et relancent dans vos logiciels"),
      fr("Hébergée en France ou sur vos serveurs, modèles open source par défaut"),
      fr("Chaque action est tracée, rien ne part sans votre accord"),
      fr("On commence par un agent, sur la tâche qui vous coûte le plus de temps"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsNote: fr("Dans une nouvelle conversation du projet « Direction financière » : remplacez les [crochets], déposez vos fichiers ou activez votre connecteur, puis collez."),

  routines: ROUTINES.map((r) => ({ ...r, title: fr(r.title), agents: r.agents.map(fr), quand: fr(r.quand), prompt: fr(r.prompt) })),
  routinesNote: {
    steps: [
      fr("Dans Claude, demandez une tâche programmée : écrivez la fréquence (« Chaque lundi à 8 h ») puis collez le texte de la routine. Dans Cowork, tapez /schedule."),
      fr("Vérifiez le nom, l'heure et la fréquence proposés, puis confirmez."),
      fr("Remplacez [nom de votre logiciel] par votre connecteur. Sans connecteur, déposez vos exports dans le projet avant l'heure prévue."),
    ],
    mensuel: fr("Claude propose des routines chaque heure, chaque jour, les jours ouvrés ou chaque semaine, pas chaque mois. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase du texte arrête la tâche les autres jours."),
    prerequis: fr(
      "Les routines demandent une offre payante de Claude (Pro, Max, Team ou Enterprise). Elles tournent dans le cloud, ordinateur éteint. Un connecteur réglé sur « Toujours demander » peut bloquer la routine : autorisez la lecture."
    ),
  },

  workflows: WORKFLOWS.map((w) => ({
    ...w,
    title: fr(w.title),
    steps: w.steps.map((s) => ({ ...s, agent: fr(s.agent), text: fr(s.text) })),
    prompt: fr(w.prompt),
  })),
  workflowsNote: fr(
    "Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement : les étapes marquées La Centrale se font à la main dans votre logiciel. Sur La Centrale, elles s'enchaînent seules."
  ),

  brancher: {
    title: fr("Brancher les agents sur votre logiciel"),
    intro: fr("Les agents donnent le meilleur sur vos vrais chiffres, pas sur des copier-coller. Trois cas."),
    cas: [
      {
        icon: "plug" as IconName,
        title: fr("Pennylane"),
        text: fr("Le connecteur officiel suffit aux 10 agents à installer, qui lisent et préparent. Notre guide pour l'ajouter à Claude, pas à pas :"),
        lien: { label: fr("le guide Claude et Pennylane"), href: "/g/claude-pennylane" },
      },
      {
        icon: "building" as IconName,
        title: fr("Sage, ACD, Cegid, MyUnisoft, Tiime, Quadratus et les autres"),
        text: fr("Althoce construit le connecteur de votre logiciel, même s'il n'a pas d'API. Il s'installe sur rendez-vous, en local, sur vos serveurs ou sur un serveur hébergé en France."),
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos exports"),
        text: fr("Balance, grand livre, relevé bancaire, balance âgée clients, fichier budget : déposez-les dans la conversation ou dans le projet. Les agents travaillent dessus de la même façon."),
      },
    ],
  },

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Vos chiffres et ceux de vos clients sont confidentiels : Claude Team ou Enterprise, avec un accord de traitement des données. Ou La Centrale, hébergée chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Pour les 10 agents à installer, un connecteur en lecture suffit : ils ne modifient rien dans vos logiciels.") },
    { icon: "calendar" as IconName, title: fr("La date des chiffres"), text: fr("Chaque agent écrit la date des données qu'il a lues. Un export de la semaine dernière donne une prévision de la semaine dernière.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, vous validez"), text: fr("Rien n'entre dans la comptabilité, rien n'est payé, rien n'est envoyé sans votre accord.") },
  ],

  sources: [
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Centre d'aide Claude : Schedule recurring tasks in Claude Cowork", href: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "Légifrance : Code de commerce, article D441-5", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000043197457" },
    { label: "Légifrance : Code de commerce, article L441-10", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038414392" },
    { label: "Althoce : La Centrale", href: "https://althoce.com/ia-souveraine/" },
  ],
  verifiedOn: "10/12/2026",
  author: "Espoir Mwami",
};
