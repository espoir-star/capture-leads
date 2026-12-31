/**
 * Ressource « Le cabinet d'avocats dans Claude » (post « Recherche de jurisprudence, relecture de contrats,
 * premier jet de conclusions : des heures sur chaque dossier », publié par Espoir le 30/12/2026, mot clé
 * AVOCAT ; avocats, juristes, dirigeants de cabinets). Le post promet 5 pôles, 4 agents par pôle, une mission
 * chacun, et 40 ressources (20 agents, 12 prompts, 5 routines, 3 workflows), la fiche du cabinet, la méthode
 * pour le secret professionnel et par où commencer.
 *
 * Même schéma que la ressource Service paie (choix validé par Espoir) : 10 agents à installer dans Claude
 * (ils lisent et préparent, et livrent un fichier Word ou Excel propre) et 10 agents sur La Centrale (ils
 * travaillent dans les outils du cabinet ou tournent seuls chaque jour), avec la démo de La Centrale sur la
 * page et la page merci. Les 5 agents cités dans le post (Jurisprudence, Contrats, Chronologie, Conclusions,
 * Veille) sont à installer, avec la mission que le post leur donne. Aucun éditeur de logiciel juridique
 * nommé, jamais « FEC » ni « MCP », aucun prix.
 *
 * Les agents ne répondent jamais de mémoire : pour un texte ou une décision, ils lisent Légifrance (codes,
 * Journal officiel, jurisprudence judiciaire et administrative), avec le connecteur Sources officielles
 * d'Althoce (installé sur rendez-vous, ressource /g/claude-sources-officielles) ou sur legifrance.gouv.fr,
 * et donnent le lien de chaque référence. Sans accès aux sources, ils le disent et n'inventent ni référence,
 * ni numéro de pourvoi, ni date. Aucune référence juridique n'est écrite en dur dans les agents.
 *
 * Vérifié le 31/12/2026 :
 * - Article 66-5 de la loi n° 71-1130 du 31 décembre 1971 (en vigueur depuis le 30/03/2011,
 *   LEGIARTI000023780802) : consultations, correspondances avec le client, notes d'entretien et toutes les
 *   pièces du dossier couvertes par le secret professionnel. Seul texte cité par la ressource.
 * - Tâches programmées : offres payantes ; fréquences horaire, quotidienne, hebdomadaire, jours ouvrés ou
 *   manuelle ; elles tournent à distance, même ordinateur en veille (centre d'aide, article 13854387).
 * - Offres Team et Enterprise : contenus non utilisés pour entraîner les modèles par défaut (article
 *   7996868) ; addendum de traitement des données intégré aux conditions commerciales (article 7996862).
 * - Compétences Claude : mêmes sources que la ressource Service paie (article 12512180).
 * - La Centrale : faits admis seulement (plateforme d'agents IA souveraine, hébergement en France ou chez le
 *   client, modèles open source par défaut, accès donnés agent par agent, actions tracées, logiciels sans API,
 *   démo de 30 minutes).
 */
import type { IconName } from "@/components/icons/lucide";
import { createZip } from "@/lib/zip";
import { LIVRABLE_ALTHOCE_PY } from "@/content/guides/livrables/livrable-althoce";

/**
 * Typographie française : espaces insécables avant : ; ? ! » % € et après « ; un nombre n'est jamais isolé
 * en fin de ligne (« 20 agents », « 9 h 30 »). Un nombre collé à une lettre (python3) n'est pas touché.
 */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (\d{3})\b/g, "$1\u00a0$2")
    .replace(/(^|[\s(«\u00a0])(\d+) (?=\p{L})/gu, "$1$2\u00a0")
    .replace(/(\d)\u00a0h (\d)/g, "$1\u00a0h\u00a0$2")
    .replace(/n° /g, "n°\u00a0");
}

export const SLUG = "cabinet-avocats-claude";
const BASE = `/g/${SLUG}`;
const SITE = "https://guide-gratuit-pi.vercel.app";

export type PoleId = "recherche" | "contrats" | "contentieux" | "conseil" | "clients";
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

/* ─────────────────────────────── Les 5 pôles du post ─────────────────────────────── */

const POLES: Pole[] = [
  { id: "recherche", title: "Recherche juridique", icon: "scanSearch" },
  { id: "contrats", title: "Contrats", icon: "listChecks" },
  { id: "contentieux", title: "Contentieux", icon: "scale" },
  { id: "conseil", title: "Conseil et veille", icon: "newspaper" },
  { id: "clients", title: "Relation client", icon: "messageSquareText" },
];

/* ─────────────────────── Ce que partagent les 10 compétences ─────────────────────── */

const AVANT = `1. Lis la fiche du cabinet si elle est disponible (fichier « fiche-cabinet » du projet ou de la conversation) : domaines d'intervention, juridictions habituelles, modèles d'actes, style de rédaction, façon de coder les dossiers, qui relit et signe quoi. Si elle manque, demande seulement ce qui est indispensable à la tâche.
2. Identifie le dossier par son code, jamais par le nom du client. Travaille sur les pièces et les notes déposées dans la conversation ou le projet, une fois masquées (méthode pour le secret professionnel), ou sur le dossier lu par le connecteur sécurisé du cabinet s'il est disponible.
3. Pour un texte ou une décision, lis la source avant de conclure : un connecteur de sources officielles s'il est disponible dans la conversation, sinon legifrance.gouv.fr (codes, Journal officiel, jurisprudence judiciaire dont la Cour de cassation, jurisprudence administrative dont le Conseil d'État). Donne pour chaque référence le lien qui permet de la vérifier. Ne réponds jamais de mémoire : si tu n'as pas accès aux sources officielles dans la conversation, dis-le, n'invente ni référence, ni numéro de pourvoi, ni date, et liste ce que l'avocat doit vérifier.`;

const LIMITES = `- Tu prépares, l'avocat décide et signe. Rien ne part au client, à l'adversaire ou à la juridiction sans sa relecture : tu ne déposes rien, tu n'envoies rien et tu ne donnes pas de conseil définitif au client.
- N'invente aucun fait, aucune référence, aucune date. Une décision que tu n'as pas lue n'est pas citée ; une information manquante ou illisible est signalée comme telle.
- Indique toujours la date à laquelle tu as lu les sources, et la date des pièces utilisées.
- Désigne les personnes par leur code (Client A, Société B, Témoin C). Ne cherche jamais à retrouver une identité masquée, et signale à l'avocat un nom, une adresse ou un numéro qui aurait échappé au masquage, sans le recopier.`;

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
 * Comme pour la paie : chaque compétence embarque scripts/livrable_althoce.py, qui met en forme le fichier
 * à partir d'un JSON ; le SKILL.md donne le modèle de JSON propre à l'agent. Word pour ce qui se relit ou
 * s'envoie, Excel pour les tableaux.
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
  /** Sous-titre du document, quand il ne porte pas sur un seul dossier */
  sousTitre?: string;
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
    sous_titre: l.sousTitre ?? "[Code du dossier] · [matière]",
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

Les nombres s'écrivent sans espace ni symbole (1234.5) et les dates au format AAAA-MM-JJ. Le nom du fichier reprend le code du dossier, s'il y en a un, et la date, sans espace, et jamais le nom d'un client ni d'une partie.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision de l'avocat, la date des sources lues. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

const MAIL_CLIENT = "Bonjour [Prénom],\n\n…\n\nBien cordialement,\n[Signature de l'avocat]";
const SOURCES_TABLEAU = { colonnes: [["Texte ou décision", "texte"], ["Ce qu'il dit", "texte"], ["Lien", "lien"]], lignes: [["…", "…", "https://…"]] };

/** Les fichiers rendus par chacun des 10 agents à installer */
const LIVRABLES: Record<string, Livrable[]> = {
  "recherche-jurisprudence": [
    {
      type: "xlsx",
      fichier: "Jurisprudence-[code-dossier]-AAAA-MM-JJ.xlsx",
      titre: "Recherche de jurisprudence",
      contenu: "la liste des décisions utiles, chacune avec sa référence et son lien Légifrance, et ce qui reste à vérifier",
      chiffres: [["Décisions retenues", "nombre"], ["Dont Cour de cassation ou Conseil d'État", "nombre"], ["Décisions à vérifier", "nombre"]],
      messages: "Ce que dit la jurisprudence sur la question, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Décisions",
          colonnes: [["Juridiction", "texte"], ["Date", "date"], ["Numéro", "texte"], ["Solution", "texte"], ["Ce qu'elle juge", "texte"], ["Pour notre position", "statut"], ["Lien", "lien"], ["Statut", "statut"]],
          notes: "Pour notre position : Favorable, Défavorable ou Nuance ; Statut : OK (décision ouverte et lue) ou À vérifier ; la date de la recherche",
        },
        { nom: "À vérifier", colonnes: [["Décision ou point", "texte"], ["Pourquoi", "texte"], ["Priorité", "statut"]] },
      ],
    },
  ],
  "textes-en-vigueur": [
    {
      type: "docx",
      fichier: "Note-textes-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Note : les textes applicables",
      contenu: "la note de recherche, avec chaque texte dans sa version en vigueur à la date des faits et son lien Légifrance",
      blocs: [
        { encadre: "**La réponse courte :** …" },
        { titre: "Les dates qui décident du texte applicable", puces: ["…"] },
        {
          titre: "Les textes",
          tableau: { colonnes: [["Texte", "texte"], ["Article", "texte"], ["Version citée", "texte"], ["Ce qu'il prévoit", "texte"], ["Lien", "lien"]], lignes: [["…", "…", "en vigueur du … au …", "…", "https://…"]] },
        },
        { titre: "Ce qui a changé depuis la date des faits", texte: "…" },
        { titre: "À vérifier", puces: ["…"] },
      ],
    },
  ],
  "revue-contrat-clauses": [
    {
      type: "docx",
      fichier: "Revue-contrat-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Revue du contrat : [nature du contrat]",
      contenu: "la revue du contrat, les clauses à risque pour le client et, pour chacune, la rédaction proposée",
      blocs: [
        { encadre: "**Les 3 points à négocier en premier :** …" },
        { titre: "Le contrat", texte: "…" },
        {
          titre: "Les clauses à risque",
          tableau: { colonnes: [["Article", "texte"], ["Clause", "texte"], ["Risque pour le client", "texte"], ["Priorité", "statut"]], lignes: [["…", "…", "…", "Haute"]] },
        },
        { titre: "Les rédactions proposées", texte: "**Article [numéro]. [Titre de la clause]**\n\n…" },
        { titre: "Les clauses qui manquent", puces: ["…"] },
        { titre: "À vérifier", tableau: SOURCES_TABLEAU },
      ],
    },
  ],
  "comparaison-versions-contrat": [
    {
      type: "xlsx",
      fichier: "Comparaison-[code-dossier]-AAAA-MM-JJ.xlsx",
      titre: "Comparaison des versions du contrat",
      contenu: "le tableau des modifications, article par article, avec ce qu'elles changent pour le client et la réponse proposée",
      chiffres: [["Modifications", "nombre"], ["Dont importantes", "nombre"], ["Demandes du cabinet sans réponse", "nombre"]],
      messages: "Ce qu'il faut trancher avec le client, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Modifications",
          colonnes: [["Article", "texte"], ["Version envoyée", "texte"], ["Version reçue", "texte"], ["Ce qui change pour le client", "texte"], ["Réponse proposée", "texte"], ["Priorité", "statut"]],
          notes: "Réponse proposée : Accepter, Refuser ou Contre-proposer ; la date et l'origine de chaque version",
        },
        { nom: "Sans réponse", colonnes: [["Article", "texte"], ["Notre demande", "texte"], ["Remarque", "texte"]] },
      ],
    },
  ],
  "chronologie-pieces-faits": [
    {
      type: "xlsx",
      fichier: "Chronologie-[code-dossier]-AAAA-MM-JJ.xlsx",
      titre: "Chronologie des faits",
      contenu: "la chronologie des faits, chaque fait rattaché à sa pièce, la liste des pièces numérotées et ce qui manque",
      chiffres: [["Pièces classées", "nombre"], ["Faits datés", "nombre"], ["Faits sans pièce", "nombre"], ["Pièces à demander", "nombre"]],
      messages: "Les points d'attention du dossier, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Chronologie",
          colonnes: [["Date", "date"], ["Fait", "texte"], ["Pièce", "texte"], ["Page", "texte"], ["Statut", "statut"]],
          notes: "Statut : OK (prouvé par la pièce), Sans pièce ou Date à vérifier",
        },
        { nom: "Pièces", colonnes: [["N° proposé", "nombre"], ["Pièce", "texte"], ["Date", "date"], ["Nature", "texte"], ["Ce qu'elle prouve", "texte"]] },
        { nom: "À demander", colonnes: [["Pièce", "texte"], ["Pourquoi", "texte"], ["Priorité", "statut"]] },
      ],
    },
  ],
  "premier-jet-conclusions": [
    {
      type: "docx",
      fichier: "Conclusions-premier-jet-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Conclusions : premier jet",
      contenu: "le premier jet structuré des conclusions, la liste des pièces citées et la note pour l'avocat",
      blocs: [
        { encadre: "**Premier jet à relire.** Les passages à compléter restent entre [crochets]. Rien n'est déposé sans la relecture et la signature de l'avocat." },
        { titre: "[Juridiction] · [code du dossier]", texte: "POUR : [Client A], [demandeur ou défendeur]\n\nCONTRE : [Société B], [demandeur ou défendeur]" },
        { titre: "I. Faits et procédure", texte: "…" },
        { titre: "II. Discussion", texte: "…" },
        { titre: "Par ces motifs", texte: "…" },
        { titre: "Pièces citées", tableau: { colonnes: [["N°", "texte"], ["Pièce", "texte"]], lignes: [["…", "…"]] } },
        { saut_de_page: true, titre: "Note pour l'avocat", puces: ["…"] },
        { titre: "Les sources citées", tableau: SOURCES_TABLEAU },
      ],
    },
  ],
  "veille-juridique-lundi": [
    {
      type: "docx",
      fichier: "Veille-juridique-AAAA-MM-JJ.docx",
      titre: "La veille du lundi [date]",
      sousTitre: "[Matières suivies] · semaine du [date] au [date]",
      contenu: "la veille de la semaine, les dossiers touchés en tête, chaque texte et chaque décision avec son lien",
      blocs: [
        { encadre: "**Les dossiers touchés cette semaine :** …" },
        {
          titre: "Les textes",
          tableau: { colonnes: [["Texte", "texte"], ["Publié le", "date"], ["Entrée en vigueur", "date"], ["Ce qui change", "texte"], ["Lien", "lien"]], lignes: [["…", "AAAA-MM-JJ", "AAAA-MM-JJ", "…", "https://…"]] },
        },
        {
          titre: "Les décisions",
          tableau: { colonnes: [["Juridiction", "texte"], ["Date", "date"], ["Numéro", "texte"], ["Ce qu'elle juge", "texte"], ["Lien", "lien"]], lignes: [["…", "AAAA-MM-JJ", "…", "…", "https://…"]] },
        },
        { titre: "À vérifier", puces: ["…"] },
      ],
    },
  ],
  "consultation-premier-jet": [
    {
      type: "docx",
      fichier: "Consultation-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Consultation : [la question en quelques mots]",
      contenu: "le premier jet de la consultation, avec les références et la note pour l'avocat",
      blocs: [
        { encadre: "**Premier jet à relire, compléter et signer par l'avocat.**" },
        { titre: "La question", texte: "…" },
        { titre: "La réponse courte", texte: "…" },
        { titre: "L'analyse", texte: "…" },
        { titre: "Les risques et les options", puces: ["…"] },
        { titre: "Les références", tableau: SOURCES_TABLEAU },
        { saut_de_page: true, titre: "Pour l'avocat", puces: ["…"] },
      ],
    },
  ],
  "ouverture-dossier-client": [
    {
      type: "xlsx",
      fichier: "Ouverture-[code-dossier]-AAAA-MM-JJ.xlsx",
      titre: "Ouverture du dossier [code du dossier]",
      contenu: "les vérifications d'ouverture, les pièces à demander au client et les démarches, avec leur échéance",
      chiffres: [["Pièces à demander", "nombre"], ["Démarches d'ouverture", "nombre"], ["Dates à vérifier", "nombre"]],
      messages: "Ce qui demande l'avis de l'avocat, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Vérifications",
          colonnes: [["Vérification", "texte"], ["Qui", "texte"], ["Statut", "statut"]],
          notes: "Statut : Fait ou À faire ; la recherche de conflits d'intérêts se fait dans le logiciel du cabinet, sur les vrais noms",
        },
        { nom: "Pièces à demander", colonnes: [["Pièce", "texte"], ["Pourquoi", "texte"], ["Priorité", "statut"]] },
        { nom: "Démarches", colonnes: [["Démarche", "texte"], ["Pour quand", "date"], ["Qui", "texte"], ["Statut", "statut"]] },
      ],
    },
    {
      type: "docx",
      fichier: "Accueil-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Mail d'accueil du client",
      contenu: "le mail d'accueil au client, avec la liste des pièces à transmettre, prêt à relire",
      blocs: [{ titre: "[Code du dossier]", mail: { a: "[adresse du client]", objet: "…", corps: MAIL_CLIENT } }],
    },
  ],
  "compte-rendu-client": [
    {
      type: "docx",
      fichier: "Point-client-[code-dossier]-AAAA-MM-JJ.docx",
      titre: "Point d'étape au client",
      contenu: "le brouillon du mail au client, la suite du dossier et la note pour l'avocat",
      blocs: [
        { titre: "Le brouillon du mail au client", mail: { a: "[adresse du client]", objet: "Votre dossier : …", corps: MAIL_CLIENT } },
        { titre: "Ce qui va suivre", tableau: { colonnes: [["Étape", "texte"], ["Date", "date"], ["Qui", "texte"]], lignes: [["…", "AAAA-MM-JJ", "…"]] } },
        { encadre: "**Pour l'avocat :** les points à vérifier avant l'envoi…" },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 20 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Recherche juridique */
  {
    id: "jurisprudence",
    name: "Jurisprudence",
    pole: "recherche",
    mode: "installer",
    mission: "Cherche les décisions utiles et donne, pour chacune, la référence et le lien Légifrance.",
    skill: {
      name: "recherche-jurisprudence",
      description:
        "Cherche les décisions de justice utiles à une question (Cour de cassation, Conseil d'État, cours d'appel) sur Légifrance, et donne pour chacune la référence, ce qu'elle juge et le lien à vérifier.",
      body: body(
        "Recherche de jurisprudence",
        "Tu cherches les décisions de justice utiles à une question posée par l'avocat, tu les lis et tu donnes pour chacune la référence complète, ce qu'elle juge et le lien Légifrance qui permet de la vérifier en un clic.",
        `- la question de droit, telle que l'avocat la pose, et les faits utiles du dossier, masqués ;
- la juridiction saisie ou envisagée, et la période utile (décisions récentes, ou depuis une réforme) ;
- les décisions déjà connues de l'avocat, s'il y en a.`,
        `1. Reformule la question de droit en une phrase, et liste les mots clés et les articles en jeu, lus dans la source.
2. Cherche dans la jurisprudence judiciaire (Cour de cassation, cours d'appel) et, si la question relève du juge administratif, dans la jurisprudence administrative (Conseil d'État, cours administratives d'appel) : connecteur de sources officielles ou legifrance.gouv.fr.
3. Lis chaque décision retenue, au moins les motifs et le dispositif. Relève la juridiction, la formation, la date, le numéro (de pourvoi, de requête ou de rôle), la solution (cassation, rejet, annulation…) et la publication si la source l'indique.
4. Pour chacune, résume en deux phrases ce qu'elle juge, et dis si elle sert la position du client, la dessert ou la nuance.
5. Classe les décisions : d'abord les plus hautes juridictions et les plus récentes, puis les décisions des juges du fond. Signale une décision ancienne qu'une réforme ou une décision plus récente a pu remettre en cause.
6. Donne pour chaque décision le lien Légifrance (ou le lien officiel de la juridiction) que tu as réellement ouvert. Une décision dont tu n'as pas pu lire le texte n'est pas présentée comme vérifiée : elle va dans « À vérifier ».`,
        `1. La réponse courte : ce que dit la jurisprudence sur la question, en 3 phrases au plus.
2. Les décisions : Juridiction | Date | Numéro | Solution | Ce qu'elle juge | Pour notre position | Lien | Statut.
3. Ce que l'avocat doit vérifier : les décisions non ouvertes, les points où la jurisprudence est partagée.`,
        `- Une référence vient toujours d'une décision lue dans la source : jamais de numéro, de date ni de formation de mémoire.
- Tu dis ce que juge chaque décision : la stratégie, c'est l'avocat qui la décide.`
      ),
    },
  },
  {
    id: "textes",
    name: "Textes",
    pole: "recherche",
    mode: "installer",
    mission: "Trouve les articles de code et les textes applicables, dans leur version en vigueur à la date des faits, avec leur lien Légifrance.",
    skill: {
      name: "textes-en-vigueur",
      description:
        "Trouve les articles de code et les textes applicables à une question, dans leur version en vigueur à la date des faits, sur Légifrance, et signale les modifications intervenues depuis.",
      body: body(
        "Les textes en vigueur à la date des faits",
        "Tu trouves les textes applicables à une question (articles de code, lois, décrets, textes publiés au Journal officiel), tu les lis dans leur version en vigueur à la date des faits et tu signales ce qui a changé depuis, avec le lien de chaque version.",
        `- la question et les dates utiles du dossier : date des faits, date de conclusion du contrat, date d'introduction de l'instance ;
- la matière et, si l'avocat les connaît, les articles déjà repérés.`,
        `1. Reformule la question et liste les dates qui décident du texte applicable.
2. Repère les textes en jeu : codes, lois et décrets, textes publiés au Journal officiel. Lis-les dans la source (connecteur de sources officielles ou legifrance.gouv.fr), jamais de mémoire.
3. Pour chaque article, lis la version en vigueur à chaque date utile et la version actuelle. Note les dates de début et de fin de chaque version et le texte qui l'a modifiée.
4. Si un texte a changé entre la date des faits et aujourd'hui, lis ses dispositions transitoires et son entrée en vigueur, et dis quelle version semble s'appliquer, comme une analyse à valider par l'avocat.
5. Lis aussi les textes auxquels un article renvoie (un décret d'application, un autre article).
6. Donne pour chaque texte le lien Légifrance de la version citée. Un texte que tu n'as pas pu ouvrir va dans « À vérifier ».`,
        `1. La réponse courte : les textes applicables, en 3 phrases au plus.
2. Les textes : Texte | Article | Version citée (en vigueur du … au …) | Ce qu'il prévoit | Lien.
3. Ce qui a changé depuis la date des faits, et ce qu'en disent les dispositions transitoires.
4. Ce que l'avocat doit vérifier.`,
        `- Jamais un numéro d'article, une date de version ni une citation de mémoire : sans texte lu, la référence est « à vérifier ».
- Une citation entre guillemets reprend mot pour mot la version lue.`
      ),
    },
  },
  {
    id: "recherche-interne",
    name: "Recherche interne",
    pole: "recherche",
    mode: "centrale",
    mission: "Retrouve dans votre GED les consultations, les conclusions et les actes déjà rédigés par le cabinet sur la même question.",
  },
  {
    id: "citations",
    name: "Citations",
    pole: "recherche",
    mode: "centrale",
    mission: "Vérifie chaque jour que les articles cités dans vos actes en cours n'ont pas changé, et prévient l'avocat en charge.",
  },

  /* Contrats */
  {
    id: "contrats",
    name: "Contrats",
    pole: "contrats",
    mode: "installer",
    mission: "Relève les clauses à risque et propose une autre rédaction.",
    skill: {
      name: "revue-contrat-clauses",
      description:
        "Relit un contrat pour le compte du client, relève les clauses à risque (responsabilité, durée, résiliation, prix, pénalités, confidentialité…) et propose pour chacune une autre rédaction.",
      body: body(
        "Revue d'un contrat",
        "Tu relis un contrat pour le compte du client du cabinet, tu relèves les clauses à risque pour lui et tu proposes, pour chacune, une autre rédaction, au style du cabinet.",
        `- le contrat, masqué, et sa nature (prestation de services, distribution, bail, cession…) ;
- la position du client dans le contrat (fournisseur, acheteur, bailleur…) et ce qui compte pour lui : prix, durée, sortie, responsabilité ;
- les modèles et les clauses types du cabinet, et son style de rédaction (fiche du cabinet).`,
        `1. Identifie la nature du contrat, les parties (par leur code), la position du client et le droit applicable prévu.
2. Lis le contrat en entier, annexes comprises, article par article. Pour chaque clause, demande-toi ce qu'elle fait supporter au client : responsabilité et plafonds, garanties, durée, renouvellement et résiliation, prix et révision, pénalités, exclusivité et non-concurrence, confidentialité, propriété intellectuelle, données personnelles, force majeure, droit applicable et règlement des litiges.
3. Classe chaque clause à risque : Haute (à renégocier avant la signature), Moyenne (à discuter), Basse (à signaler au client).
4. Relève ce qui manque : une clause attendue pour ce type de contrat et absente, une définition floue, un renvoi à une annexe qui n'est pas jointe.
5. Pour une clause qui pourrait se heurter à une règle impérative, lis le texte et la jurisprudence dans la source et donne le lien. Sans source lue, écris « à vérifier ».
6. Propose une autre rédaction pour chaque clause Haute et Moyenne, au style de la fiche du cabinet, en partant de ses clauses types s'il en a.`,
        `1. La synthèse : le contrat, la position du client, les 3 points à négocier en premier.
2. Les clauses à risque : Article | Clause | Risque pour le client | Priorité.
3. Les rédactions proposées, clause par clause.
4. Les clauses qui manquent.
5. Les points à vérifier, avec les textes et leurs liens.`,
        `- Tu proposes une rédaction : l'avocat choisit ce qui part à l'autre partie.
- Une qualification juridique (clause abusive, déséquilibre significatif) est une analyse à valider par l'avocat, jamais une certitude.`
      ),
    },
  },
  {
    id: "comparaison",
    name: "Comparaison",
    pole: "contrats",
    mode: "installer",
    mission: "Compare deux versions d'un contrat, liste chaque modification et dit ce qu'elle change pour votre client.",
    skill: {
      name: "comparaison-versions-contrat",
      description:
        "Compare deux versions d'un contrat article par article, liste chaque modification, même mineure, dit ce qu'elle change pour le client et propose une réponse (accepter, refuser, contre-proposer).",
      body: body(
        "Comparaison de deux versions d'un contrat",
        "Tu compares deux versions d'un contrat, article par article, tu listes chaque modification et tu dis ce qu'elle change pour le client du cabinet, avec la réponse à proposer.",
        `- les deux versions, masquées : celle envoyée par le cabinet et celle renvoyée par l'autre partie, ou deux versions datées ;
- la position du client et ses priorités dans la négociation ;
- la revue déjà faite du contrat (agent Contrats), s'il y en a une.`,
        `1. Vérifie que les deux versions portent sur le même contrat, et note leur date et leur origine.
2. Aligne les deux versions article par article, annexes comprises. Un article déplacé, fusionné ou renuméroté est signalé comme tel.
3. Liste chaque modification : ajout, suppression, reformulation. Une modification mineure dans une clause sensible (responsabilité, prix, durée, résiliation) est traitée comme importante.
4. Pour chaque modification, dis en une phrase ce qu'elle change pour le client.
5. Propose la réponse : accepter, refuser ou contre-proposer, avec la rédaction de la contre-proposition.
6. Repère les demandes du cabinet que l'autre partie n'a pas reprises.`,
        `1. La synthèse : le nombre de modifications, dont les importantes, et les points à trancher avec le client.
2. Les modifications : Article | Version envoyée | Version reçue | Ce qui change pour le client | Réponse proposée | Priorité.
3. Les demandes du cabinet restées sans réponse.`,
        `- Un passage illisible (texte scanné, page manquante) est signalé : ne conclus jamais à l'absence de modification sur un passage que tu n'as pas pu lire.
- Tu proposes une réponse : l'avocat décide de ce qui part à l'autre partie.`
      ),
    },
  },
  {
    id: "redaction-actes",
    name: "Rédaction d'actes",
    pole: "contrats",
    mode: "centrale",
    mission: "Prépare dans votre GED le premier jet d'un contrat ou d'un acte, à partir de vos modèles et des informations du dossier.",
  },
  {
    id: "echeances",
    name: "Échéances contractuelles",
    pole: "contrats",
    mode: "centrale",
    mission: "Suit chaque jour les dates de renouvellement, de préavis et de résiliation des contrats de vos clients, et prévient l'avocat en charge.",
  },

  /* Contentieux */
  {
    id: "chronologie",
    name: "Chronologie",
    pole: "contentieux",
    mode: "installer",
    mission: "Classe les pièces et reconstitue la chronologie des faits.",
    skill: {
      name: "chronologie-pieces-faits",
      description:
        "Classe les pièces d'un dossier, propose leur numérotation et reconstitue la chronologie des faits, chaque fait rattaché à sa pièce, avec les dates incertaines, les contradictions et les trous.",
      body: body(
        "Chronologie des faits et classement des pièces",
        "Tu classes les pièces d'un dossier, tu proposes leur numérotation et tu reconstitues la chronologie des faits, chaque fait rattaché à la pièce qui le prouve.",
        `- les pièces du dossier, masquées : contrats, courriers, mails, factures, constats, attestations, décisions ;
- les notes de l'avocat et le récit du client, s'il y en a ;
- la numérotation déjà communiquée, si des pièces ont déjà été versées aux débats.`,
        `1. Liste toutes les pièces reçues : nature, date, auteur (par son code), nombre de pages. Une pièce sans date ou illisible est signalée.
2. Classe les pièces dans l'ordre utile au dossier (par défaut, l'ordre des dates) et propose leur numérotation. Garde les numéros des pièces déjà communiquées.
3. Relève dans chaque pièce les faits datés : qui, quoi, quand, avec la page.
4. Reconstitue la chronologie : un fait par ligne, dans l'ordre des dates, chacun rattaché à sa pièce. Un fait du récit du client sans pièce à l'appui est marqué « Sans pièce ».
5. Signale les contradictions (deux dates pour le même fait, une pièce qui dément le récit) et les trous (une période sans pièce, un courrier évoqué mais absent).
6. Liste les pièces à demander au client pour combler les trous.`,
        `1. La synthèse : le nombre de pièces, la période couverte, les points d'attention.
2. La chronologie : Date | Fait | Pièce | Page | Statut.
3. Les pièces : N° proposé | Pièce | Date | Nature | Ce qu'elle prouve.
4. Les contradictions, les trous et les pièces à demander.`,
        `- N'ajoute aucun fait qui ne soit pas dans une pièce ou dans les notes de l'avocat, et ne déduis aucune date : une date incertaine reste incertaine.
- Tu proposes la numérotation : l'avocat arrête le bordereau.`
      ),
    },
  },
  {
    id: "conclusions",
    name: "Conclusions",
    pole: "contentieux",
    mode: "installer",
    mission: "Prépare un premier jet structuré de conclusions à partir de vos notes.",
    skill: {
      name: "premier-jet-conclusions",
      description:
        "Prépare un premier jet structuré de conclusions à partir des notes de l'avocat, des pièces et des conclusions adverses, au style du cabinet, chaque moyen appuyé sur ses pièces et ses sources.",
      body: body(
        "Premier jet de conclusions",
        "Tu prépares un premier jet structuré de conclusions à partir des notes de l'avocat, au style du cabinet : les faits et la procédure, la discussion moyen par moyen et le dispositif, chaque argument appuyé sur ses pièces et ses sources.",
        `- les notes de l'avocat : la position, les moyens à soutenir, ce que le client demande ;
- la juridiction, la place du client (demandeur, défendeur, appelant, intimé) et l'étape de la procédure ;
- la chronologie et la liste des pièces (agent Chronologie), et les décisions utiles (agent Jurisprudence) ;
- les dernières conclusions adverses, masquées, et le modèle de conclusions du cabinet (fiche du cabinet).`,
        `1. Vérifie que tu as l'essentiel : juridiction, place du client, demandes, notes. Liste ce qui manque avant de rédiger.
2. Lis dans la source (connecteur de sources officielles ou legifrance.gouv.fr) les règles de forme des conclusions devant cette juridiction, dans le code de procédure applicable, et suis-les. Donne l'article et le lien dans la note pour l'avocat.
3. Pars du modèle de conclusions du cabinet. Rédige les faits et la procédure à partir de la chronologie : chaque fait renvoie à sa pièce (Pièce n° …).
4. Rédige la discussion moyen par moyen, dans l'ordre des notes de l'avocat : la règle (texte et jurisprudence lus, avec leur référence), son application aux faits, les pièces. Réponds à chaque moyen des conclusions adverses.
5. Rédige le dispositif à partir des demandes indiquées par l'avocat, sans en ajouter.
6. Termine par la note pour l'avocat : les passages à compléter entre [crochets], les sources à vérifier, les moyens adverses restés sans réponse.`,
        `1. Le premier jet : l'en-tête (juridiction, parties par leur code), les faits et la procédure, la discussion, le dispositif.
2. La liste des pièces citées.
3. La note pour l'avocat : ce qui reste à compléter, à vérifier et à trancher.`,
        `- C'est un premier jet : l'avocat le relit, le complète, le signe et le dépose.
- Aucune demande, aucun moyen ni aucune décision ajoutés de ton propre chef : une idée nouvelle va dans la note pour l'avocat, pas dans les conclusions.`
      ),
    },
  },
  {
    id: "bordereau",
    name: "Bordereau",
    pole: "contentieux",
    mode: "centrale",
    mission: "Numérote les pièces validées dans votre GED et établit le bordereau de communication, après votre accord.",
  },
  {
    id: "delais",
    name: "Délais",
    pole: "contentieux",
    mode: "centrale",
    mission: "Suit chaque jour les délais de procédure et les audiences inscrits dans vos dossiers, et prévient l'avocat en charge.",
  },

  /* Conseil et veille */
  {
    id: "veille",
    name: "Veille",
    pole: "conseil",
    mode: "installer",
    mission: "Résume chaque lundi les textes et décisions qui touchent vos dossiers.",
    skill: {
      name: "veille-juridique-lundi",
      description:
        "Prépare la veille juridique de la semaine (textes du Journal officiel, décisions de la Cour de cassation et du Conseil d'État) sur les matières et les dossiers du cabinet. À lancer chaque lundi.",
      body: body(
        "La veille du lundi",
        "Tu prépares chaque lundi la veille juridique du cabinet : les textes publiés au Journal officiel et les décisions de la Cour de cassation et du Conseil d'État de la semaine écoulée qui touchent ses matières et ses dossiers en cours.",
        `- les domaines d'intervention du cabinet (fiche du cabinet) ;
- la liste des dossiers en cours, par code, avec leur matière et les questions de droit débattues (fichier « dossiers en cours » du projet) ;
- la période : depuis le lundi précédent, sauf indication contraire.`,
        `1. Fixe la période et les matières à suivre.
2. Cherche dans la source (connecteur de sources officielles ou legifrance.gouv.fr) les textes publiés au Journal officiel sur la période : lois, ordonnances, décrets, arrêtés qui touchent les matières du cabinet.
3. Cherche les décisions de la Cour de cassation et du Conseil d'État rendues ou publiées sur la période dans ces matières, en commençant par celles que la source signale comme publiées.
4. Lis chaque texte et chaque décision retenus. Résume en deux lignes ce qui change, et note la date d'entrée en vigueur de chaque texte.
5. Rapproche chaque nouveauté des dossiers en cours : un dossier dont la question de droit est touchée est signalé en tête, avec ce qui change pour lui.
6. Écarte ce qui ne touche ni les matières ni les dossiers du cabinet : une veille courte se lit.`,
        `1. En tête : les dossiers touchés cette semaine, et ce qui change pour chacun.
2. Les textes : Texte | Publié le | Entrée en vigueur | Ce qui change | Lien.
3. Les décisions : Juridiction | Date | Numéro | Ce qu'elle juge | Lien.
4. Ce qui reste à vérifier.`,
        `- Seulement ce que tu as lu dans la source sur la période : sans accès aux sources officielles, dis-le et ne remplis pas la veille de mémoire.
- Tu signales l'effet possible sur un dossier : l'avocat décide de ce qu'il en fait et de ce qu'il dit au client.`
      ),
    },
  },
  {
    id: "consultation",
    name: "Consultation",
    pole: "conseil",
    mode: "installer",
    mission: "Prépare le premier jet d'une consultation : la question, les textes, la jurisprudence et la réponse argumentée.",
    skill: {
      name: "consultation-premier-jet",
      description:
        "Prépare le premier jet d'une consultation juridique pour un client (question, réponse courte, textes, jurisprudence, risques et options) au style du cabinet, chaque référence avec son lien.",
      body: body(
        "Premier jet d'une consultation",
        "Tu prépares le premier jet d'une consultation juridique : la question posée, la réponse courte, l'analyse appuyée sur les textes et la jurisprudence lus, les risques et les options, au style du cabinet.",
        `- la question du client, telle qu'il l'a posée, et les faits utiles, masqués ;
- les documents fournis par le client (contrat, statuts, courriers), masqués ;
- le modèle de consultation et le style de rédaction du cabinet (fiche du cabinet).`,
        `1. Reformule la question en une phrase juridique, et liste les faits qui manquent pour y répondre.
2. Lis les textes applicables à la date utile et la jurisprudence pertinente dans la source (connecteur de sources officielles ou legifrance.gouv.fr). Garde la référence et le lien de chacun.
3. Écris la réponse courte : oui, non, ou cela dépend, et de quoi.
4. Développe l'analyse : la règle, son application aux faits du client, les incertitudes (jurisprudence partagée, texte récent, faits à confirmer).
5. Liste les risques, du plus lourd au plus léger, et les options possibles pour le client, avec ce que chacune implique.
6. Rédige au style et sur le modèle de la fiche du cabinet. Laisse les recommandations au conditionnel : l'avocat les arrête.`,
        `1. La question et la réponse courte.
2. L'analyse : les textes, la jurisprudence, l'application aux faits.
3. Les risques et les options.
4. Les références : Texte ou décision | Ce qu'il dit | Lien.
5. Pour l'avocat : les faits à confirmer et les points à vérifier.`,
        `- Un premier jet n'est pas un avis : la consultation part au client seulement relue, complétée et signée par l'avocat.
- Si les textes ne tranchent pas, dis-le : n'affirme jamais une solution que la source ne donne pas.`
      ),
    },
  },
  {
    id: "secretariat",
    name: "Secrétariat juridique",
    pole: "conseil",
    mode: "centrale",
    mission: "Prépare dans vos outils les approbations des comptes annuels de vos sociétés clientes, après votre validation.",
  },
  {
    id: "lettre-actualite",
    name: "Lettre d'actualité",
    pole: "conseil",
    mode: "centrale",
    mission: "Envoie à chaque client l'actualité juridique qui le concerne, tirée de la veille, après votre validation.",
  },

  /* Relation client */
  {
    id: "ouverture",
    name: "Ouverture de dossier",
    pole: "clients",
    mode: "installer",
    mission: "Ouvre un nouveau dossier : les pièces à demander au client, les démarches d'ouverture et le mail d'accueil.",
    skill: {
      name: "ouverture-dossier-client",
      description:
        "Prépare l'ouverture d'un nouveau dossier (dates à vérifier, vérifications d'ouverture du cabinet, pièces à demander au client, démarches, mail d'accueil) à relire avant tout envoi.",
      body: body(
        "Ouverture d'un nouveau dossier",
        "Tu prépares l'ouverture d'un nouveau dossier : les dates à vérifier, les vérifications d'ouverture du cabinet, les pièces à demander au client, les démarches et le mail d'accueil, à relire avant tout envoi.",
        `- la demande du client, masquée : l'objet du dossier, l'urgence, les parties en présence par leur code, les dates connues ;
- le type de dossier (contentieux, conseil, contrat) et la juridiction envisagée, s'il y en a une ;
- les procédures d'ouverture du cabinet : vérifications, convention d'honoraires, pièces habituelles par type de dossier, modèle de mail d'accueil (fiche du cabinet).`,
        `1. Résume la demande en 3 phrases : l'objet, ce que le client veut obtenir, l'urgence. Relève toute date qui peut faire courir un délai (une décision, une mise en demeure, une rupture) et place-la en tête, à vérifier par l'avocat.
2. Rappelle les vérifications d'ouverture prévues par la fiche du cabinet. La recherche de conflits d'intérêts se fait dans le logiciel du cabinet, sur les vrais noms des parties : tu ne la fais pas sur des codes.
3. Liste les pièces à demander au client : celles que la fiche du cabinet prévoit pour ce type de dossier, puis celles que la demande rend utiles. Dis pour chacune à quoi elle sert.
4. Liste les démarches d'ouverture et leur échéance : convention d'honoraires à signer sur le modèle du cabinet, vérifications, création du dossier, premier rendez-vous.
5. Rédige le mail d'accueil au client, au ton de la fiche du cabinet : la liste des pièces à transmettre, la façon de les envoyer et la suite. Il ne confirme pas la prise en charge tant que les vérifications d'ouverture ne sont pas faites.
6. Signale ce qui demande l'avis de l'avocat avant d'aller plus loin : une urgence, un délai qui court, une demande hors des domaines du cabinet.`,
        `1. La demande en 3 phrases, et les dates à vérifier en tête.
2. Les vérifications d'ouverture : Vérification | Qui | Statut.
3. Les pièces à demander : Pièce | Pourquoi | Priorité.
4. Les démarches : Démarche | Pour quand | Qui | Statut.
5. Le brouillon du mail d'accueil.`,
        `- Tu ne confirmes jamais au client que le dossier est accepté : l'avocat le fait après les vérifications.
- Aucun montant d'honoraires dans tes fichiers : le cabinet les fixe dans la convention.`
      ),
    },
  },
  {
    id: "compte-rendu",
    name: "Compte rendu",
    pole: "clients",
    mode: "installer",
    mission: "Écrit au client, sans jargon, où en est son dossier, ce qui va suivre et ce qu'on attend de lui.",
    skill: {
      name: "compte-rendu-client",
      description:
        "Rédige le point d'étape au client après une audience, une décision, un rendez-vous ou un échange avec l'adversaire, sans jargon, avec ce qui va suivre et ce qu'on attend de lui.",
      body: body(
        "Le point d'étape au client",
        "Tu rédiges le point d'étape au client après un événement du dossier (audience, décision, rendez-vous, échange avec l'adversaire) : ce qui s'est passé, ce qui va suivre et quand, ce qu'on attend de lui, sans jargon.",
        `- ce qui s'est passé, d'après les notes de l'avocat, la décision ou les courriers reçus, masqués ;
- l'étape suivante et ses dates, si elles sont connues ;
- le ton et la formule d'appel du cabinet (fiche du cabinet), et ce que le client connaît de la procédure.`,
        `1. Relève ce qui s'est passé, en faits : la date, la juridiction ou l'interlocuteur (par son code), ce qui a été dit ou décidé.
2. Pour une décision, résume ce qui a été jugé et ce que cela change pour le client. Les voies de recours et leur délai se lisent dans le code de procédure applicable : donne-les à l'avocat avec le lien, et ne les écris jamais de mémoire dans le mail.
3. Dis ce qui va suivre : la prochaine étape et sa date si elle est connue, sinon « date à confirmer ».
4. Dis ce qu'on attend du client : une pièce, une décision à prendre, une date à réserver.
5. Rédige le mail : la nouvelle principale d'abord, puis la suite, 200 mots au plus, sans jargon ni sigle, au ton de la fiche du cabinet.
6. Ajoute la note pour l'avocat : les points à vérifier avant l'envoi, et ce que le mail ne dit volontairement pas (une estimation des chances, un montant).`,
        `1. Le brouillon du mail au client.
2. Ce qui va suivre : Étape | Date | Qui.
3. La note pour l'avocat.`,
        `- Tu n'annonces aucune issue certaine : le mail informe, l'avocat conseille.
- Tu prépares le mail, l'avocat le relit et l'envoie.`
      ),
    },
  },
  {
    id: "conflits",
    name: "Conflits d'intérêts",
    pole: "clients",
    mode: "centrale",
    mission: "Recherche les conflits d'intérêts dans votre logiciel de gestion à chaque ouverture de dossier, sur les vrais noms, et prévient l'avocat.",
  },
  {
    id: "boite",
    name: "Boîte du cabinet",
    pole: "clients",
    mode: "centrale",
    mission: "Trie les mails des clients, range les pièces reçues dans le bon dossier de votre GED et prépare la réponse.",
  },
];

/* ─────────────────────────────── Les 12 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    pole: "recherche",
    title: "Les décisions utiles sur une question",
    prompt: `Question de droit : [la question]. Juridiction saisie ou envisagée : [juridiction]. Cherche les décisions utiles de la Cour de cassation [et du Conseil d'État si la question relève du juge administratif] depuis [année], avec le connecteur de sources officielles ou sur legifrance.gouv.fr. Pour chaque décision : la juridiction, la date, le numéro, la solution, ce qu'elle juge en deux phrases et le lien Légifrance. Les plus récentes en premier. Une décision que tu n'as pas pu ouvrir n'est pas citée : liste-la à part, à vérifier.`,
  },
  {
    number: "02",
    pole: "recherche",
    title: "Un article de code à la date des faits",
    prompt: `Lis l'article [numéro] du [code] dans sa version en vigueur au [date des faits], puis dans sa version actuelle, avec le connecteur de sources officielles ou sur legifrance.gouv.fr. Dis si le texte a changé entre les deux dates, ce qui a changé et par quel texte, et ce que prévoient les dispositions transitoires. Donne le lien de chaque version. Si tu ne peux pas lire une version, dis-le : ne la reconstitue pas de mémoire.`,
  },
  {
    number: "03",
    pole: "recherche",
    title: "Les décisions contraires à anticiper",
    prompt: `Dans le dossier [code du dossier], nous soutenons que [la position, en deux phrases]. Cherche, avec le connecteur de sources officielles ou sur legifrance.gouv.fr, les décisions de la Cour de cassation [ou du Conseil d'État] qui vont en sens contraire, et ce qui les distingue de nos faits. Pour chacune : la juridiction, la date, le numéro, l'argument à anticiper et le lien Légifrance. N'en cite aucune que tu n'as pas ouverte.`,
  },
  {
    number: "04",
    pole: "contrats",
    title: "Les clauses à risque d'un contrat",
    prompt: `Voici un contrat de [nature du contrat], masqué. Notre client, [Client A], y est [fournisseur, acheteur, bailleur…]. Relève les clauses à risque pour lui : responsabilité et plafonds, durée et renouvellement, résiliation, prix et pénalités, confidentialité, propriété intellectuelle, droit applicable et juridiction. Pour chacune : l'article, le risque en une phrase, la priorité (Haute, Moyenne, Basse) et une autre rédaction. Un tableau, puis les clauses qui manquent.`,
  },
  {
    number: "05",
    pole: "contrats",
    title: "Deux versions d'un contrat, comparées",
    prompt: `Voici la version du contrat que nous avons envoyée et celle que l'autre partie nous renvoie, toutes deux masquées. Liste chaque modification, article par article, même mineure : le texte envoyé, le texte reçu, ce qui change pour notre client [Client A] et la réponse proposée (accepter, refuser, contre-proposer). Les modifications les plus lourdes en premier, puis nos demandes restées sans réponse.`,
  },
  {
    number: "06",
    pole: "contrats",
    title: "Une clause réécrite en deux versions",
    prompt: `Réécris cette clause en deux versions : l'une plus favorable à notre client [Client A], l'autre équilibrée, que l'autre partie peut accepter. Clause : [la clause]. Garde le style de la fiche du cabinet. Pour chaque version, dis en une phrase ce qu'elle change. Si une règle impérative limite la clause, lis le texte avec le connecteur de sources officielles ou sur legifrance.gouv.fr et donne le lien.`,
  },
  {
    number: "07",
    pole: "contentieux",
    title: "La chronologie à partir des pièces",
    prompt: `Voici les pièces du dossier [code du dossier], masquées. Classe-les par date et par nature, propose leur numérotation et reconstitue la chronologie des faits : Date | Fait | Pièce | Page. Signale les pièces sans date, les dates incertaines et les contradictions entre pièces. N'ajoute aucun fait qui ne soit pas dans une pièce.`,
  },
  {
    number: "08",
    pole: "contentieux",
    title: "Le plan des conclusions à partir de vos notes",
    prompt: `Voici mes notes sur le dossier [code du dossier] et les dernières conclusions adverses, masquées. Juridiction : [juridiction]. Notre client est [demandeur ou défendeur]. Propose le plan de nos conclusions : les faits et la procédure, puis les moyens dans l'ordre (I., II., A., B.) et, pour chaque moyen, les pièces et les textes à citer, avec le lien Légifrance. Un texte que tu ne peux pas lire est « à vérifier ». Termine par les arguments adverses auxquels il faut répondre.`,
  },
  {
    number: "09",
    pole: "conseil",
    title: "Le premier jet d'une consultation",
    prompt: `Question d'un client [son secteur, en deux mots] : [la question]. Lis les textes et la jurisprudence utiles avec le connecteur de sources officielles ou sur legifrance.gouv.fr. Rédige le premier jet de la consultation, au style de la fiche du cabinet : la question, la réponse courte, l'analyse (textes, jurisprudence, application aux faits), les risques et les options. Une référence et un lien pour chaque source. Je relis et je signe.`,
  },
  {
    number: "10",
    pole: "conseil",
    title: "Ce qui a changé dans une matière",
    prompt: `Avec le connecteur de sources officielles, sinon sur legifrance.gouv.fr : quels textes publiés au Journal officiel du [date] au [date], et quelles décisions de la Cour de cassation et du Conseil d'État rendues sur la même période, concernent [la matière] ? Pour chacun : ce qui change en 2 lignes, la date, la référence et le lien. Rien d'autre.`,
  },
  {
    number: "11",
    pole: "clients",
    title: "Le point d'étape au client, sans jargon",
    prompt: `Voici ce qui s'est passé dans le dossier [code du dossier] : [audience, décision, rendez-vous, échange avec l'adversaire]. Écris au client un point d'étape de 150 mots au plus, sans jargon : ce qui s'est passé, ce qui va suivre et quand, ce qu'on attend de lui. Au ton de la fiche du cabinet. N'annonce aucune issue certaine. Je relis et j'envoie moi-même.`,
  },
  {
    number: "12",
    pole: "clients",
    title: "Une décision expliquée au client",
    prompt: `Voici la décision rendue dans le dossier [code du dossier], masquée. Explique-la au client en 200 mots au plus, sans jargon : ce qui a été jugé, ce que cela change pour lui et les décisions qu'il devra prendre avec nous. Pour les voies de recours et leur délai, lis le code de procédure applicable avec le connecteur de sources officielles ou sur legifrance.gouv.fr, et donne-les-moi à part, avec le lien : ne les écris pas dans le mail avant que je les aie vérifiés.`,
  },
];

/* ─────────────────────────────── Les 5 routines ─────────────────────────────── */

const ROUTINES: Routine[] = [
  {
    number: "01",
    title: "La veille du lundi",
    agents: ["Veille"],
    quand: "Chaque lundi à 7 h 30",
    frequence: "Chaque semaine",
    prompt: `Compétence veille-juridique-lundi, sur la semaine écoulée. Avec le connecteur de sources officielles, sinon sur legifrance.gouv.fr : les textes publiés au Journal officiel et les décisions de la Cour de cassation et du Conseil d'État qui touchent les matières de la fiche du cabinet et les dossiers du fichier « dossiers en cours » du projet. Les dossiers touchés en tête, avec ce qui change pour chacun. Sans accès aux sources officielles, dis-le et arrête-toi. Rien d'autre.`,
  },
  {
    number: "02",
    title: "Les nouveaux dossiers, chaque matin",
    agents: ["Ouverture de dossier", "Chronologie"],
    quand: "Chaque jour ouvré à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Lis les nouvelles demandes et les pièces déposées depuis hier dans [le dossier des nouveaux dossiers], avec le connecteur sécurisé du cabinet ou dans les pièces masquées du projet. Pour chaque nouveau dossier : compétence ouverture-dossier-client, puis chronologie-pieces-faits. Termine par la liste des dossiers ouverts, avec les dates à vérifier et les pièces à demander. Prépare seulement : ne contacte personne et n'envoie rien.`,
  },
  {
    number: "03",
    title: "Les questions et les contrats reçus, chaque matin",
    agents: ["Consultation", "Contrats", "Comparaison"],
    quand: "Chaque jour ouvré à 8 h 30",
    frequence: "Jours ouvrés",
    prompt: `Lis les demandes déposées depuis hier dans [le dossier des demandes à traiter], avec le connecteur sécurisé du cabinet ou dans les documents masqués du projet. Pour une question de droit : compétence consultation-premier-jet. Pour un contrat à relire : compétence revue-contrat-clauses. Pour une nouvelle version d'un contrat : compétence comparaison-versions-contrat. Un livrable par demande, les urgentes en premier. Ne réponds à personne : je relis et j'envoie moi-même.`,
  },
  {
    number: "04",
    title: "Les audiences de la semaine suivante",
    agents: ["Chronologie", "Jurisprudence"],
    quand: "Chaque jeudi à 8 h",
    frequence: "Chaque semaine",
    prompt: `Lis la liste des audiences de la semaine prochaine dans le fichier « audiences » du projet (code du dossier, juridiction, date, objet). Pour chaque audience : compétence chronologie-pieces-faits, pour vérifier que la chronologie et les pièces sont à jour, puis recherche-jurisprudence, sur les décisions rendues depuis nos dernières conclusions sur les questions débattues. Termine par la liste, audience par audience, de ce qui manque pour être prêt. Ne dépose rien et n'envoie rien.`,
  },
  {
    number: "05",
    title: "Le point d'étape du vendredi",
    agents: ["Compte rendu"],
    quand: "Chaque vendredi à 14 h",
    frequence: "Chaque semaine",
    prompt: `Pour chaque dossier du fichier « dossiers en cours » du projet où quelque chose a bougé cette semaine (audience, décision, pièce reçue, échange avec l'adversaire), d'après les notes déposées dans le projet : compétence compte-rendu-client. Un brouillon de point d'étape par client, avec la note pour l'avocat. N'envoie aucun mail : je relis et j'envoie moi-même.`,
  },
];

/* ─────────────────────────────── Les 3 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    pole: "contentieux",
    title: "Un nouveau dossier, lundi 9 h",
    steps: [
      { agent: "Conflits d'intérêts", mode: "centrale", text: "Les conflits d'intérêts sont recherchés dans votre logiciel, sur les vrais noms." },
      { agent: "Chronologie", mode: "installer", text: "Les pièces sont classées, la chronologie des faits est faite." },
      { agent: "Textes", mode: "installer", text: "Les textes applicables à la date des faits sont relevés, avec leur lien." },
      { agent: "Jurisprudence", mode: "installer", text: "Les décisions utiles sont listées, avec leur référence et leur lien Légifrance." },
    ],
    prompt: `Nouveau dossier [code du dossier] : [l'objet en une phrase]. Les pièces masquées sont dans le projet. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Attends ma confirmation que la recherche de conflits d'intérêts est faite (dans le logiciel du cabinet, sur les vrais noms, à la main ou par La Centrale).
2. Compétence chronologie-pieces-faits : les pièces classées et la chronologie des faits.
3. Compétence textes-en-vigueur : les textes applicables à la date des faits.
4. Compétence recherche-jurisprudence : les décisions utiles, avec leur référence et leur lien Légifrance.
Termine par une page pour la réunion de stratégie : les faits clés, les questions de droit ouvertes, les décisions favorables et défavorables. Ne tranche pas la stratégie : je la décide.`,
  },
  {
    number: "02",
    pole: "contentieux",
    title: "Des notes aux conclusions",
    steps: [
      { agent: "Chronologie", mode: "installer", text: "La chronologie et la liste des pièces sont mises à jour avec les dernières pièces." },
      { agent: "Jurisprudence", mode: "installer", text: "Les décisions qui appuient chaque moyen sont listées, avec leur lien." },
      { agent: "Conclusions", mode: "installer", text: "Le premier jet structuré est prêt, chaque moyen appuyé sur ses pièces." },
      { agent: "Bordereau", mode: "centrale", text: "Les pièces citées sont numérotées et le bordereau est établi dans votre GED, après votre accord." },
    ],
    prompt: `Prépare nos conclusions dans le dossier [code du dossier], devant [juridiction], pour [Client A], [demandeur ou défendeur]. Mes notes et les dernières conclusions adverses, masquées, sont dans la conversation. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence chronologie-pieces-faits, sur les pièces du dossier et les dernières reçues.
2. Compétence recherche-jurisprudence, pour chaque moyen de mes notes.
3. Compétence premier-jet-conclusions.
4. Liste les pièces citées, dans l'ordre, pour le bordereau.
Ne dépose rien et n'envoie rien : je relis, je signe et je dépose moi-même. Le bordereau s'établit dans la GED, à la main ou par La Centrale.`,
  },
  {
    number: "03",
    pole: "contrats",
    title: "Le contrat, de la relecture à la signature",
    steps: [
      { agent: "Contrats", mode: "installer", text: "Les clauses à risque sont relevées, une autre rédaction est proposée." },
      { agent: "Comparaison", mode: "installer", text: "La version renvoyée par l'autre partie est comparée, chaque modification est expliquée." },
      { agent: "Compte rendu", mode: "installer", text: "Le point au client est prêt : ce qui reste à négocier, sans jargon." },
      { agent: "Échéances contractuelles", mode: "centrale", text: "Les dates de renouvellement et de préavis du contrat signé sont suivies." },
    ],
    prompt: `Accompagne la négociation du contrat de [nature du contrat] du dossier [code du dossier], pour [Client A], [sa position dans le contrat]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence revue-contrat-clauses, sur la version reçue.
2. Quand l'autre partie renvoie sa version : compétence comparaison-versions-contrat.
3. Compétence compte-rendu-client : le point au client sur ce qui reste à négocier.
4. À la signature, liste les dates à suivre : durée, renouvellement, préavis, résiliation.
N'envoie rien à l'autre partie ni au client : je relis et j'envoie moi-même. Le suivi des échéances se fait dans votre agenda, à la main ou par La Centrale.`,
  },
];

/* ─────────────────────────────── La fiche du cabinet ─────────────────────────────── */

export const FICHE_CABINET = `# Fiche du cabinet

À remplir une seule fois, et à mettre à jour quand le cabinet change. Tous les agents la lisent avant de travailler.
Remplacez les [crochets]. N'y mettez ni mot de passe, ni code d'accès, ni nom de client, ni rien de ce qui est couvert par le secret d'un dossier.

## Le cabinet

- Cabinet : [nom], [ville], [nombre d'avocats]
- Langues de travail : [français, anglais…]
- Avocat référent pour les agents : [prénom]

## Les domaines d'intervention

- [Domaine] : [conseil, contentieux ou les deux], [type de clients : entreprises, particuliers, collectivités…]
- [Domaine] : …
- Ce que le cabinet ne traite pas : [domaines à renvoyer vers un confrère]

## Les juridictions habituelles

- Juridictions judiciaires : [tribunal judiciaire de …, tribunal de commerce de …, conseil de prud'hommes de …, cour d'appel de …]
- Juridictions administratives : [tribunal administratif de …, cour administrative d'appel de …]
- Modes amiables et arbitrage : [lesquels, ou aucun]

## Les modèles d'actes

- Conclusions : [nom du modèle]
- Assignation, requête : [modèles]
- Consultation : [modèle]
- Contrats et clauses types : [liste]
- Mail d'accueil et point d'étape au client : [modèles]
- Où ils sont : [dans les connaissances du projet « Cabinet », dans la GED]

## Le style de rédaction

- Ton : [formel, direct ; vouvoiement]
- Conclusions : [plan en I. et II., titres rédigés, longueur habituelle]
- Références : [jurisprudence dans le texte ou en note ; forme des références]
- Formules à employer : […] ; formules à éviter : […]
- Mails aux clients : [formule d'appel, signature, délai de réponse annoncé]

## La façon de coder les dossiers

- Code d'un dossier : [D1, D2… ou votre règle]
- Code des personnes : [Client A, Société B, Témoin C…]
- La table qui relie les codes aux noms reste : [sur le poste de l'avocat, dans la GED du cabinet]. Elle n'est jamais envoyée à l'IA.

## L'ouverture d'un dossier

- Vérifications d'ouverture : [recherche de conflits d'intérêts dans le logiciel du cabinet, autres vérifications prévues par vos procédures]
- Convention d'honoraires : [modèle du cabinet]
- Pièces habituelles à demander : [par type de dossier]

## Vos outils

- Logiciel de gestion du cabinet : [logiciel]
- GED : [outil]
- Agenda des audiences et des délais : [outil]
- Messagerie : [Outlook, Gmail]

## Qui relit et signe quoi

- Conclusions, assignations et actes de procédure : [relus et signés par l'avocat en charge du dossier]
- Consultations et notes au client : [relues et signées par …]
- Contrats et rédactions proposées : [validés par …]
- Mails aux clients : [relus par l'avocat avant l'envoi]
- Ce que l'IA ne fait jamais seule : déposer un acte, envoyer quoi que ce soit au client, à l'adversaire ou à la juridiction, donner un avis définitif au client.
`;

/* ─────────────────────── La méthode pour le secret professionnel ─────────────────────── */

const ARTICLE_66_5 = "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000023780802";

const SECRET_INTRO =
  "Les consultations, les correspondances avec le client, les notes d'entretien et, plus généralement, toutes les pièces du dossier sont couvertes par le secret professionnel (article 66-5 de la loi n° 71-1130 du 31 décembre 1971). Deux règles avant d'envoyer quoi que ce soit à une IA : un compte professionnel, et des données masquées.";

const SECRET_ETAPES = [
  {
    title: "Un code à la place de chaque nom",
    text: "Le client, l'adversaire, les tiers et les témoins deviennent Client A, Société B, Témoin C. La table qui relie les codes aux noms reste au cabinet : elle ne part jamais.",
  },
  {
    title: "Les adresses et les numéros retirés",
    text: "Adresses, téléphones, adresses mail, numéros de sécurité sociale, d'immatriculation, de compte ou de contrat : retirés, ou remplacés par [adresse] et [numéro].",
  },
  {
    title: "Un code pour chaque dossier",
    text: "Votre référence interne, le numéro de rôle et les références de l'adversaire deviennent un code de dossier (D1, D2…), le même dans toutes les conversations.",
  },
  {
    title: "Les noms, remis au cabinet",
    text: "Les agents rendent leurs fichiers avec les codes. Vous remettez les noms au cabinet, avec la table de correspondance, au moment de la relecture.",
  },
];

const SECRET_JAMAIS = [
  "Les pièces qui ne servent pas à la tâche : une pièce suffit souvent, pas tout le dossier.",
  "Un nom, une adresse ou un numéro qui a échappé au masquage : relisez avant l'envoi.",
  "Les données de santé et les éléments de vie privée qui ne sont pas indispensables à la question.",
  "Les mots de passe, les codes d'accès et les identifiants de vos outils.",
  "La table qui relie les codes aux noms.",
];

/** Le connecteur qui masque les données des clients (même principe que le connecteur de la ressource paie) */
const CONNECTEUR = {
  title: "Le connecteur sécurisé entre vos dossiers et Claude",
  text: "Quels que soient votre logiciel de gestion du cabinet et votre GED, Althoce construit le connecteur qui les relie à Claude de façon sécurisée. Il masque les données des clients avant qu'elles n'arrivent à Claude : les noms et les références de dossier deviennent des codes, les adresses et les numéros ne sortent jamais. Les agents travaillent sur les vraies pièces du dossier, sans export ni copier-coller.",
  points: [
    "Quels que soient votre logiciel et votre GED, même sans API",
    "Les données des clients masquées avant d'arriver à Claude",
    "En lecture seule pour les agents de ce guide : rien n'est modifié dans vos outils",
    "Installé sur rendez-vous, sur vos serveurs ou sur un serveur hébergé en France",
  ],
};

/** Le connecteur Sources officielles : la lecture automatique des codes, du Journal officiel et de la jurisprudence */
const SOURCES_OFFICIELLES = {
  title: "Le connecteur Sources officielles d'Althoce",
  text: "Pour que les agents lisent les sources eux-mêmes, au moment de la question, Althoce installe dans votre Claude le connecteur Sources officielles. Il réunit les codes en vigueur, le Journal officiel et la jurisprudence de la Cour de cassation, des cours d'appel, du Conseil d'État et du Conseil constitutionnel. Chaque réponse arrive avec la référence, le lien officiel et la date.",
  points: [
    "Les codes en vigueur et le Journal officiel",
    "La jurisprudence judiciaire et administrative",
    "Le lien officiel de chaque référence, pour vérifier en un clic",
    "Installé sur rendez-vous, dans votre Claude",
  ],
};

const SECRET_COMPTE =
  "Claude Team ou Enterprise, jamais un compte personnel. Sur ces offres, vos conversations ne servent pas à entraîner les modèles par défaut, et l'addendum de traitement des données d'Anthropic s'applique. Ou La Centrale, hébergée en France ou sur vos propres serveurs.";

const SECRET_NOTE =
  "Le masquage réduit ce qui part : il ne remplace ni le compte professionnel ni votre relecture. Avec la table de correspondance, un dossier codé reste rattachable au client : traitez-le avec le même soin que le dossier lui-même.";

export const METHODE_SECRET = `# La méthode pour le secret professionnel : masquer les données des clients avant l'envoi

${SECRET_INTRO}
Le texte sur Légifrance : ${ARTICLE_66_5}

## Le plus simple : le connecteur sécurisé

${CONNECTEUR.text}

${CONNECTEUR.points.map((x) => `- ${x}`).join("\n")}

Il se met en place sur rendez-vous : ${SITE}${BASE}#creneaux

## Le compte IA à utiliser

${SECRET_COMPTE}

## Sans connecteur : masquer les données, en 4 étapes

${SECRET_ETAPES.map((e, i) => `${i + 1}. ${e.title}. ${e.text}`).join("\n")}

## Ce qu'on n'envoie pas

${SECRET_JAMAIS.map((x) => `- ${x}`).join("\n")}

## À savoir

${SECRET_NOTE}
`;

/* ─────────────────────────────── Fichiers à télécharger ─────────────────────────────── */

/** Compétence finale : typographie française, et la section Livrable avant les limites */
function frSkill(s: Skill, agent: string): Skill {
  const livrables = LIVRABLES[s.name];
  if (!livrables) throw new Error(`Livrable manquant pour ${s.name}`);
  return { name: s.name, description: fr(s.description), body: fr(s.body.replace("## Limites", `${sectionLivrable(livrables, agent)}## Limites`)) };
}

/** Les 20 agents, typographie française appliquée (page et fichiers téléchargés identiques) */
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
  return `# Le cabinet d'avocats dans Claude

5 pôles, 20 agents, 40 ressources. Par Espoir Mwami, Althoce.
La page complète : ${SITE}${BASE}

## Par où commencer

1. Remplissez fiche-cabinet.md et ajoutez-la à un projet Claude « Cabinet », avec vos modèles d'actes.
2. Lisez methode-secret-professionnel.md. Le plus simple : le connecteur sécurisé d'Althoce relie vos dossiers à Claude et masque les données des clients (sur rendez-vous). Sans connecteur : un compte IA professionnel et des données masquées (un code à la place de chaque nom, ni adresse ni numéro).
3. Installez trois agents pour commencer : Jurisprudence, Chronologie et Contrats.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 10 agents à installer

${installer}

Chaque agent livre un fichier propre (Word ou Excel) : le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Les sources officielles

Les agents ne répondent pas de mémoire : ils lisent les codes, le Journal officiel et la jurisprudence de la Cour de cassation et du Conseil d'État, avec le connecteur Sources officielles d'Althoce (sur rendez-vous) ou sur legifrance.gouv.fr, et donnent le lien de chaque référence. Sans accès aux sources, ils le disent et listent ce que vous devez vérifier.

## Sur La Centrale : les 10 autres agents

Ils travaillent dans vos outils. Ils tournent sur La Centrale, la plateforme d'agents IA souveraine d'Althoce : hébergée en France ou sur vos propres serveurs, avec des modèles open source par défaut, des accès donnés agent par agent et chaque action tracée, même sur les logiciels qui n'ont pas d'API.
Démo gratuite de 30 minutes : ${SITE}${BASE}#creneaux

${centrale}

## Le reste du dossier

- fiche-cabinet.md : la fiche du cabinet, à remplir une seule fois
- methode-secret-professionnel.md : la méthode pour masquer les données des clients
- prompts.md : les 12 prompts
- routines.md : les 5 routines à programmer dans Claude
- workflows.md : les 3 workflows

L'IA prépare, l'avocat décide et signe. Rien ne part sans votre relecture.
`;
}

function promptsMd(): string {
  return `# Les 12 prompts\n\nRemplacez les [crochets], déposez les pièces masquées du dossier dans la conversation et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${poleTitle(p.pole)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function routinesMd(): string {
  return `# Les 5 routines\n\nDans Claude, demandez une tâche programmée et collez le texte de la routine.\nOffres payantes de Claude uniquement. Les routines tournent à distance, même ordinateur en veille.\n\n${ROUTINES.map(
    (r) => `## ${r.number}. ${r.title}\n\nAgents : ${r.agents.join(", ")}\nQuand : ${r.quand}\nFréquence à choisir : ${r.frequence}\n\n${r.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 3 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Les étapes marquées « La Centrale » travaillent dans vos outils : dans Claude, vous les faites vous-même.\n\n${WORKFLOWS.map(
    (w) =>
      `## ${w.number}. ${w.title} (${poleTitle(w.pole)})\n\n${w.steps
        .map((s, i) => `${i + 1}. ${s.agent}${s.mode === "centrale" ? " (La Centrale)" : ""} : ${s.text}`)
        .join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 10 agents, la fiche du cabinet, la méthode, les prompts, les routines et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: `${SLUG}/LISEZ-MOI.md`, data: fr(lisezMoi()) },
    { path: `${SLUG}/fiche-cabinet.md`, data: fr(FICHE_CABINET) },
    { path: `${SLUG}/methode-secret-professionnel.md`, data: fr(METHODE_SECRET) },
    ...SKILL_AGENTS.map((a) => ({ path: `${SLUG}/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: `${SLUG}/prompts.md`, data: fr(promptsMd()) },
    { path: `${SLUG}/routines.md`, data: fr(routinesMd()) },
    { path: `${SLUG}/workflows.md`, data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const CABINET_AVOCATS = {
  slug: SLUG,
  metaTitle: fr("Le cabinet d'avocats dans Claude : 5 pôles, 20 agents, 40 ressources"),
  metaDescription: fr(
    "Recherche juridique, contrats, contentieux, conseil et veille, relation client : 10 agents à installer dans Claude, 12 prompts, 5 routines, 3 workflows, la fiche du cabinet et la méthode pour le secret professionnel. Des agents qui lisent les codes, le Journal officiel et la jurisprudence, avec le lien de chaque décision."
  ),
  eyebrow: fr("Ressource gratuite · Cabinet d'avocats"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Votre cabinet d'avocats dans Claude : <accent>5 pôles, 20 agents.</accent>"),
  subtitle: fr(
    "Pour les avocats, les juristes et les dirigeants de cabinets. 40 ressources : 20 agents (10 à installer dans Claude, 10 sur La Centrale), 12 prompts, 5 routines et 3 workflows, avec la fiche du cabinet que tous les agents lisent et la méthode pour le secret professionnel. Les agents ne répondent pas de mémoire : ils lisent les codes, le Journal officiel et la jurisprudence. Ceux qui travaillent dans vos outils tournent sur La Centrale, notre plateforme d'agents IA souveraine."
  ),
  promises: ["10 agents prêts à installer", "12 prompts, 5 routines, 3 workflows", "La fiche du cabinet et la méthode pour le secret professionnel", "Démo de La Centrale, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo de La Centrale"),
  stats: [
    ["5", "pôles"],
    ["20", "agents"],
    ["40", "ressources"],
  ] as const,
  exemple: {
    title: fr("Un nouveau dossier, lundi 9 h"),
    text: fr("Les pièces sont classées, la chronologie est faite, les décisions utiles sont listées. Vous commencez directement par la stratégie."),
  },

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Remplissez la fiche du cabinet"),
        text: fr("Domaines d'intervention, juridictions habituelles, modèles d'actes, style de rédaction : une seule fois. Ajoutez-la à un projet Claude « Cabinet » : tous les agents la lisent et travaillent à votre façon."),
      },
      {
        title: fr("Protégez le secret professionnel"),
        text: fr("Un compte IA professionnel, et des données masquées avant l'envoi : le connecteur sécurisé d'Althoce s'en charge pour vous, sinon suivez la méthode juste en dessous."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Jurisprudence, Chronologie et Contrats : les décisions utiles avec leur lien, la chronologie d'un dossier et la revue d'un contrat. Ajoutez la veille du lundi, puis les autres agents à votre rythme."),
      },
    ],
  },

  fiche: {
    title: fr("La fiche du cabinet, remplie une seule fois"),
    text: fr(
      "C'est elle qui fait travailler les agents à votre façon. Ils y lisent vos domaines d'intervention, vos juridictions habituelles, vos modèles d'actes, votre style de rédaction et qui relit et signe quoi."
    ),
    steps: [
      fr("Téléchargez la fiche et remplacez les [crochets]."),
      fr("Dans Claude, créez un projet « Cabinet » et ajoutez la fiche à ses connaissances, avec vos modèles d'actes."),
      fr("Installez les agents : dans ce projet, ils lisent la fiche avant de travailler."),
    ],
    href: `${BASE}/fiche-cabinet.md`,
    file: "fiche-cabinet.md",
    contenu: fr(FICHE_CABINET),
  },

  /** La différence promise par le post : les agents lisent les sources, chaque décision vient avec son lien */
  officielles: {
    eyebrow: fr("La différence"),
    title: fr("Ils ne répondent pas de mémoire"),
    intro: fr(
      "Les agents vont lire les codes, le Journal officiel et la jurisprudence de la Cour de cassation et du Conseil d'État. Chaque décision citée vient avec son lien : vous vérifiez en un clic."
    ),
    regles: [
      {
        icon: "scale" as IconName,
        title: fr("Une référence, un lien"),
        text: fr("Chaque article et chaque décision cités viennent avec leur référence complète et le lien Légifrance qui permet de les vérifier."),
      },
      {
        icon: "triangleAlert" as IconName,
        title: fr("Pas de source, pas de référence"),
        text: fr("Sans accès aux sources officielles dans la conversation, l'agent le dit. Il n'invente ni référence, ni numéro de pourvoi, ni date : il liste ce que vous devez vérifier."),
      },
      {
        icon: "calendar" as IconName,
        title: fr("La bonne version du texte"),
        text: fr("Les articles sont lus dans leur version en vigueur à la date des faits, et chaque livrable indique la date à laquelle les sources ont été lues."),
      },
    ],
    connecteur: {
      title: fr(SOURCES_OFFICIELLES.title),
      text: fr(SOURCES_OFFICIELLES.text),
      points: SOURCES_OFFICIELLES.points.map(fr),
      cta: fr("Voir le connecteur en démo"),
    },
  },

  /** La méthode pour le secret professionnel promise par le post : le compte IA et le masquage des données */
  secret: {
    eyebrow: fr("Le secret professionnel"),
    title: fr("Masquer les données des clients avant l'envoi"),
    intro: fr(`${SECRET_INTRO} Le plus simple : un connecteur qui s'en charge pour vous.`),
    article: { label: fr("Lire l'article 66-5 sur Légifrance"), href: ARTICLE_66_5 },
    connecteur: {
      title: fr(CONNECTEUR.title),
      text: fr(CONNECTEUR.text),
      points: CONNECTEUR.points.map(fr),
      cta: fr("Voir le connecteur en démo"),
    },
    compte: { title: fr("Le compte IA à utiliser"), text: fr(SECRET_COMPTE) },
    etapesTitre: fr("Sans connecteur : masquer les données, en 4 étapes"),
    etapes: SECRET_ETAPES.map((e) => ({ title: fr(e.title), text: fr(e.text) })),
    jamaisTitre: fr("Ce qu'on n'envoie pas"),
    jamais: SECRET_JAMAIS.map(fr),
    note: fr(SECRET_NOTE),
    href: `${BASE}/methode-secret-professionnel.md`,
    file: "methode-secret-professionnel.md",
    contenu: fr(METHODE_SECRET),
  },

  /** Le pitch, avant les agents (même ordre que la ressource Service paie) */
  niveaux: {
    eyebrow: fr("Claude ou La Centrale"),
    title: fr("Dans Claude, vos agents préparent. Sur La Centrale, ils agissent."),
    intro: fr(
      "Les 10 agents à installer de ce guide fonctionnent dans Claude : ils lisent les pièces, les textes et les décisions, et vous rendent un fichier prêt à relire. Pour aller plus loin, il faut des agents qui travaillent dans vos outils : ranger les pièces dans la GED, établir le bordereau, suivre les délais et les échéances, rechercher les conflits d'intérêts. C'est le rôle de La Centrale, la plateforme d'agents IA souveraine d'Althoce : hébergée en France ou sur vos propres serveurs, avec des accès donnés agent par agent et une trace de chaque action."
    ),
    colonnes: [
      {
        icon: "folderCheck" as IconName,
        title: fr("Dans Claude"),
        sousTitre: fr("Les 10 agents à installer de ce guide"),
        points: [
          fr("Ils lisent les pièces, les textes et les décisions, et préparent le travail"),
          fr("Ils livrent un fichier Word ou Excel propre, prêt à relire"),
          fr("Vous relisez, signez, déposez et envoyez vous-même"),
          fr("Les données des clients passent par le connecteur sécurisé, qui les masque"),
        ],
      },
      {
        icon: "server" as IconName,
        title: fr("Sur La Centrale"),
        sousTitre: fr("Les 10 autres agents de ce guide"),
        points: [
          fr("Ils rangent les pièces, établissent les bordereaux et suivent les délais dans vos outils, après votre validation"),
          fr("Les dossiers restent en France ou chez vous, avec des modèles open source par défaut"),
          fr("Les accès se donnent agent par agent, chaque action est tracée"),
          fr("Branchée sur vos outils, même ceux qui n'ont pas d'API"),
        ],
      },
    ],
    note: fr("30 minutes en visio, 100 % gratuit, sans engagement."),
  },

  agents: {
    title: fr("Les 20 agents, une seule mission chacun"),
    intro: fr(
      "Organisés comme un vrai cabinet : 5 pôles, 4 agents par pôle. Les 10 agents à installer lisent les pièces, les textes et les décisions, et vous rendent un fichier propre, Word ou Excel, prêt à relire. Les 10 autres travaillent dans vos outils : ils rangent, numérotent, suivent les délais ou trient les mails. Ceux-là tournent sur La Centrale."
    ),
    pack: {
      title: fr("Les 10 agents, en un seul dossier"),
      text: fr("Les 10 fichiers d'agents, la fiche du cabinet, la méthode pour le secret professionnel, les 12 prompts, les 5 routines et les 3 workflows."),
      href: `${BASE}/${SLUG}.zip`,
      file: `${SLUG}.zip`,
    },
    install: [
      fr("Téléchargez le fichier de l'agent, sans l'ouvrir."),
      fr("Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence."),
      fr("Choisissez le fichier : l'agent apparaît dans votre liste. Recommencez pour chaque agent."),
    ],
    prerequisite: fr("Prérequis : l'exécution de code activée (Paramètres > Capacités). Sur Team et Enterprise, un propriétaire l'active d'abord pour tous."),
    connecteur: {
      title: fr("Branchés sur les sources officielles, avec des données masquées"),
      text: fr(
        "Avec le connecteur Sources officielles, les agents lisent les textes et les décisions au moment de la question. Avec le connecteur sécurisé, ils lisent vos dossiers, et les données des clients sont masquées avant d'arriver à Claude."
      ),
      lien: fr("Voir les deux connecteurs"),
    },
  },
  poles: POLES.map((p) => ({ ...p, title: fr(p.title) })),
  liste: LISTE,

  centrale: {
    eyebrow: fr("La Centrale by Althoce"),
    title: fr("Les 10 autres agents tournent sur La Centrale"),
    intro: fr(
      "Ranger les pièces, établir le bordereau, suivre les délais et les échéances, rechercher les conflits d'intérêts, trier les mails : ces agents travaillent dans vos outils. Nous les installons sur La Centrale, la plateforme d'agents IA souveraine d'Althoce."
    ),
    question: fr("Vous ne voulez pas confier les dossiers de vos clients à une IA dont vous ne maîtrisez pas l'hébergement ? C'est pour cela que La Centrale existe."),
    points: [
      {
        icon: "layoutDashboard" as IconName,
        title: fr("Une plateforme d'agents IA souveraine"),
        text: fr("Les agents qui travaillent dans vos outils, réunis sur une seule plateforme : celle d'Althoce, hébergée en France ou chez vous."),
      },
      {
        icon: "server" as IconName,
        title: fr("Vos dossiers restent chez vous"),
        text: fr("Hébergée dans un cloud sécurisé en France ou sur vos propres serveurs, avec des modèles open source par défaut."),
      },
      {
        icon: "lock" as IconName,
        title: fr("Vous donnez les accès"),
        text: fr("Les accès se donnent agent par agent : ce que chacun peut consulter, qui peut l'utiliser. Chaque action est tracée."),
      },
      {
        icon: "plug" as IconName,
        title: fr("Branchée sur vos outils"),
        text: fr("Logiciel de gestion du cabinet, GED, agenda, boîte mail : même les logiciels qui n'ont pas d'API."),
      },
      {
        icon: "userCheck" as IconName,
        title: fr("Rien ne part sans votre relecture"),
        text: fr("Bordereaux, envois aux clients, lettres d'actualité : les agents préparent, l'avocat décide et signe."),
      },
    ],
    listeTitre: fr("Les 10 agents de ce guide sur La Centrale"),
    surMesure: fr("Chaque agent se met en place avec vous, sur vos outils et vos règles. La démo de 30 minutes est offerte."),
    lien: { label: fr("Découvrir La Centrale"), href: "https://althoce.com/ia-souveraine/" },
    rappel: {
      title: fr("Les 10 autres agents : sur La Centrale"),
      text: fr(
        "Ces 10 agents préparent : vous relisez, signez, déposez et envoyez. Pour que les pièces soient rangées, les bordereaux établis et les délais suivis dans vos outils, avec les dossiers de vos clients hébergés en France ou chez vous, réservez la démo de La Centrale."
      ),
    },
  },

  demo: {
    eyebrow: fr("Démo de La Centrale · 100 % gratuit"),
    title: fr("Voyez vos agents travailler dans vos outils, avec les dossiers de vos clients chez vous"),
    text: fr("30 minutes en visio. Venez avec la tâche qui prend le plus de temps au cabinet : on regarde ensemble ce qu'un agent peut en faire. Sans engagement."),
    apports: [
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Pièces, bordereaux, délais : ce qu'ils font dans vos outils, et ce que vous validez.") },
      { icon: "server" as IconName, title: fr("L'hébergement des dossiers"), text: fr("Un cloud sécurisé en France ou vos propres serveurs : ce qui convient au cabinet.") },
      { icon: "plug" as IconName, title: fr("Les deux connecteurs"), text: fr("Les sources officielles, et le connecteur sécurisé qui masque les données des clients.") },
      { icon: "route" as IconName, title: fr("Par où commencer"), text: fr("Le premier agent, sur la tâche qui prend le plus de temps au cabinet.") },
    ],
    rappelEyebrow: fr("La Centrale by Althoce"),
    rappelTitle: fr("Vos agents dans vos outils, les dossiers de vos clients chez vous"),
    rappelText: fr(
      "Les 10 agents à installer se testent dès aujourd'hui dans Claude. Pour que les 10 autres travaillent dans vos outils, La Centrale les réunit sur une plateforme d'agents IA souveraine, hébergée en France ou sur vos propres serveurs."
    ),
    rappelPoints: [
      fr("Les agents rangent les pièces, établissent les bordereaux et suivent les délais dans vos outils"),
      fr("Hébergée en France ou sur vos serveurs, modèles open source par défaut"),
      fr("Des accès donnés agent par agent, chaque action tracée"),
      fr("L'IA prépare, l'avocat décide et signe : rien ne part sans votre relecture"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsTitle: fr("Les 12 prompts, pôle par pôle"),
  promptsNote: fr("Dans une nouvelle conversation du projet « Cabinet » : remplacez les [crochets], déposez les pièces masquées du dossier ou activez votre connecteur, puis collez."),

  routines: ROUTINES.map((r) => ({ ...r, title: fr(r.title), agents: r.agents.map(fr), quand: fr(r.quand), prompt: fr(r.prompt) })),
  routinesTitle: fr("Les 5 routines, qui tournent seules"),
  routinesNote: {
    steps: [
      fr("Dans Claude, demandez une tâche programmée : écrivez la fréquence (« Chaque lundi à 7 h 30 ») puis collez le texte de la routine. Dans Cowork, tapez /schedule."),
      fr("Vérifiez le nom, l'heure et la fréquence proposés, puis confirmez."),
      fr("Ajoutez au projet les fichiers que la routine lit (« dossiers en cours », « audiences »), avec des codes de dossier, jamais de noms de clients."),
    ],
    prerequis: fr(
      "Les routines demandent une offre payante de Claude. Pour un cabinet, prenez Team ou Enterprise. Elles tournent à distance, même ordinateur en veille. Un connecteur réglé sur « Toujours demander » peut bloquer la routine : autorisez la lecture."
    ),
  },

  workflows: WORKFLOWS.map((w) => ({
    ...w,
    title: fr(w.title),
    steps: w.steps.map((s) => ({ ...s, agent: fr(s.agent), text: fr(s.text) })),
    prompt: fr(w.prompt),
  })),
  workflowsTitle: fr("Les 3 workflows, du nouveau dossier à la signature"),
  workflowsNote: fr(
    "Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement : les étapes marquées La Centrale se font à la main dans vos outils. Sur La Centrale, elles s'enchaînent seules."
  ),

  brancher: {
    title: fr("Brancher les agents sur les sources officielles et sur vos dossiers"),
    intro: fr("Les agents donnent le meilleur sur les textes en vigueur et sur les vraies pièces du dossier, pas sur des copier-coller. Trois cas."),
    cas: [
      {
        icon: "scale" as IconName,
        title: fr("Les codes, le Journal officiel et la jurisprudence"),
        text: fr("Avec le connecteur Sources officielles d'Althoce, les agents lisent les codes en vigueur, le Journal officiel et la jurisprudence de la Cour de cassation et du Conseil d'État, et donnent la référence et le lien de chaque texte. Il s'installe sur rendez-vous. Pour le découvrir :"),
        lien: { label: fr("le guide Claude et les sources officielles"), href: "/g/claude-sources-officielles" },
      },
      {
        icon: "plug" as IconName,
        title: fr("Vos dossiers"),
        text: fr("Quels que soient votre logiciel de gestion du cabinet et votre GED, même sans API, Althoce construit le connecteur sécurisé qui les relie à Claude. Il masque les données des clients avant qu'elles n'arrivent à Claude. Il s'installe sur rendez-vous, sur vos serveurs ou sur un serveur hébergé en France. Les 10 agents à installer n'ont besoin que d'un accès en lecture."),
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos pièces masquées"),
        text: fr("Déposez les pièces et vos notes dans la conversation ou dans le projet, une fois masquées. Pour les textes et les décisions, les agents lisent alors legifrance.gouv.fr, si la recherche sur le web est activée dans Claude. S'ils n'y ont pas accès, ils le disent et listent ce que vous devez vérifier."),
      },
    ],
    note: fr("Les deux connecteurs se voient pendant la démo."),
  },

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les dossiers sont couverts par le secret professionnel : Claude Team ou Enterprise, avec l'addendum de traitement des données, et des données masquées (le connecteur sécurisé, ou la méthode de cette page). Ou La Centrale, hébergée en France ou chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Pour les 10 agents à installer, un connecteur en lecture suffit : ils ne modifient rien dans vos outils.") },
    { icon: "calendar" as IconName, title: fr("La date des sources"), text: fr("Chaque agent écrit la date à laquelle il a lu les textes et les décisions : vous savez de quand date la recherche.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, l'avocat décide et signe"), text: fr("Rien ne part sans votre relecture : ni acte, ni consultation, ni mail au client, à l'adversaire ou à la juridiction.") },
  ],

  sources: [
    { label: fr("Centre d'aide Claude : Using skills in Claude"), href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: fr("Centre d'aide Claude : Schedule recurring tasks in Claude Cowork"), href: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
    { label: fr("Confidentialité Claude : Is my data used for model training?"), href: "https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" },
    { label: fr("Centre d'aide Claude : addendum de traitement des données"), href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: fr("Légifrance : article 66-5 de la loi n° 71-1130 du 31 décembre 1971"), href: ARTICLE_66_5 },
    { label: fr("Légifrance : codes, Journal officiel et jurisprudence"), href: "https://www.legifrance.gouv.fr/" },
    { label: fr("Althoce : La Centrale"), href: "https://althoce.com/ia-souveraine/" },
  ],
  verifiedOn: "31/12/2026",
  author: "Espoir Mwami",
};
