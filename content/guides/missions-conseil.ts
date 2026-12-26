/**
 * Ressource « Les missions de conseil dans Claude » (post « Vos clients veulent du conseil. Vos équipes
 * n'ont pas le temps de le produire. », publié par Espoir le 25/12/2026, mot clé CONSEIL). Le post promet
 * 10 agents dans Claude en 3 étapes (Repérer, Produire, Vendre), branchés sur le logiciel comptable, et
 * 25 ressources dans des fichiers prêts à installer : 10 agents, 8 prompts, 4 modèles de propositions,
 * 3 workflows, avec par où commencer.
 *
 * Les 10 agents sont à installer dans Claude. Ils partent des vrais chiffres du dossier (balance et grand
 * livre de l'exercice et de l'exercice précédent) et livrent un fichier propre : Excel pour les calculs,
 * Word pour ce qui se présente au client. Le rendez-vous : la démo du connecteur qui branche les agents sur
 * le logiciel comptable (agenda des connecteurs). Aucun éditeur de logiciel nommé, jamais « FEC » ni « MCP ».
 *
 * Vérifié le 26/12/2026 :
 * - Lettre de mission : article 151 du décret n° 2012-432 du 30 mars 2012 (code de déontologie, en vigueur
 *   depuis le 01/01/2023) : contrat écrit qui définit la mission, les droits et obligations des parties et
 *   renvoie aux règles professionnelles de l'Ordre.
 * - Rémunération du dirigeant : Code général des impôts, articles 200 A (imposition des distributions) et
 *   219 (taux de l'impôt sur les sociétés) ; Code de la sécurité sociale, articles L. 131-6 et L. 136-3
 *   (assiette des travailleurs indépendants, dont la part des dividendes soumise à cotisations). Aucun taux
 *   n'est écrit dans les agents : ils lisent la source au moment du calcul.
 * - Aides : base nationale des aides aux entreprises (DGE et ISM, aides-entreprises.fr), les-aides.fr (CCI),
 *   entreprendre.service-public.fr ; l'éligibilité se vérifie sur la page officielle de chaque aide.
 * - Compétences Claude, offres Team et Enterprise, addendum de traitement des données : mêmes sources que
 *   la ressource Révision du 23/12 (centre d'aide Claude, articles 12512180, 7996868, 7996862).
 */
import type { IconName } from "@/components/icons/lucide";
import { createZip } from "@/lib/zip";
import { LIVRABLE_ALTHOCE_PY } from "@/content/guides/livrables/livrable-althoce";

/** Typographie française : espaces insécables avant : ; ? ! » % € et après « */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (\d{3})\b/g, "$1\u00a0$2");
}

export const SLUG = "missions-conseil-claude";
const BASE = `/g/${SLUG}`;

export type GroupeId = "reperer" | "produire" | "vendre";

export interface Groupe {
  id: GroupeId;
  title: string;
  /** Ce que fait l'étape, en une phrase */
  text: string;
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
  groupe: GroupeId;
  /** Une seule mission, en une phrase */
  mission: string;
  skill: Skill;
}

export interface Prompt {
  number: string;
  groupe: GroupeId;
  title: string;
  prompt: string;
}

export interface ModeleProposition {
  number: string;
  title: string;
  /** Quand l'utiliser, en une phrase */
  quand: string;
  /** Noms des agents qui préparent la mission */
  agents: string[];
  file: string;
  contenu: string;
}

export interface WorkflowStep {
  /** Noms des agents de l'étape */
  agents: string[];
  text: string;
}

export interface Workflow {
  number: string;
  title: string;
  steps: WorkflowStep[];
  prompt: string;
}

/* ─────────────────────────────── Les 3 étapes du post ─────────────────────────────── */

const GROUPES: Groupe[] = [
  { id: "reperer", title: "Repérer", text: "Les missions à proposer à chaque client, et les aides auxquelles il a droit.", icon: "scanSearch" },
  { id: "produire", title: "Produire", text: "Le prévisionnel, le tableau de bord, la rémunération, le dossier de financement, la rentabilité et la trésorerie.", icon: "chartColumn" },
  { id: "vendre", title: "Vendre", text: "Le rendez-vous avec le client, puis la lettre de mission complémentaire.", icon: "messageSquareText" },
];

/* ─────────────────────── Ce que partagent les 10 compétences ─────────────────────── */

const AVANT = `1. Lis l'offre de conseil du cabinet (fichier « offre-conseil » du projet ou de la conversation) : les missions proposées, leurs honoraires, les signaux qui déclenchent une proposition, le ton et qui valide quoi. Lis aussi la fiche du client si elle existe : activité, forme juridique, date de clôture, régimes fiscal et de TVA, statut du dirigeant, projets connus. S'il manque une information indispensable, demande-la.
2. Identifie le client et l'exercice (date de clôture). Si un connecteur vers le logiciel comptable est disponible, lis avec lui la balance et le grand livre de l'exercice et de l'exercice précédent, et l'exercice en cours s'il est utile. Sinon, travaille sur les exports déposés (balance et grand livre, Excel ou CSV), les liasses fiscales et les pièces fournies.
3. Pour une règle fiscale, sociale ou juridique, lis la source avant de conclure : un connecteur de sources officielles s'il est disponible (BOFiP, BOSS, Légifrance), sinon bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr. Donne la référence et le lien. Si tu ne peux pas lire la source, écris « à vérifier » : ne réponds jamais de mémoire.`;

const LIMITES = `- Tu prépares, l'expert-comptable conseille. Tu n'écris rien dans le logiciel comptable et tu n'envoies rien au client : rien ne part sans la relecture de l'expert-comptable.
- N'invente aucun montant, aucune hypothèse, aucune référence. Une hypothèse est écrite comme telle, avec sa source (le client, l'exercice précédent, le cabinet). Une donnée manquante est signalée comme telle.
- Indique toujours l'exercice et la date des données utilisées (date de l'export ou de la lecture).
- Aucun conseil en placement financier ni en produit d'assurance : ce n'est pas le périmètre de la mission.`;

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
    sous_titre: "[Client] · exercice clos le [date]",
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

Les montants sont des nombres (1234.5, sans espace ni symbole), les dates au format AAAA-MM-JJ, les pourcentages en fraction (0.12 pour 12 %). Le nom du fichier reprend le client et la date, sans espace.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, montants au format comptable, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision, la date des données. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

const MAIL_CLIENT = "Bonjour [Prénom],\n\n…\n\nBien cordialement,\n[Signature du cabinet]";

/** Les fichiers rendus par chacun des 10 agents */
const LIVRABLES: Record<string, Livrable[]> = {
  "conseil-opportunites": [
    {
      type: "xlsx",
      fichier: "Opportunites-conseil-[portefeuille]-AAAA-MM-JJ.xlsx",
      titre: "Les missions de conseil à proposer",
      contenu: "les missions repérées client par client, avec le signal lu dans les comptes et la priorité",
      chiffres: [["Dossiers lus", "nombre"], ["Missions repérées", "nombre"], ["Honoraires indicatifs", "euros0"]],
      messages: "Les 3 clients à appeler en premier, et pourquoi (une phrase par client)",
      onglets: [
        {
          nom: "Missions repérées",
          colonnes: [["Client", "texte"], ["Signal dans les comptes", "texte"], ["Mission proposée", "texte"], ["Pourquoi maintenant", "texte"], ["Honoraires indicatifs", "euros0"], ["Priorité", "statut"]],
          total: ["Honoraires indicatifs"],
          notes: "Honoraires repris de l'offre de conseil du cabinet ; Priorité : Haute, Moyenne ou Basse",
        },
        {
          nom: "Chiffres par client",
          colonnes: [["Client", "texte"], ["Chiffre d'affaires", "euros0"], ["Variation sur un an", "pourcent"], ["Résultat", "euros0"], ["Trésorerie", "euros0"], ["Signaux", "texte"]],
        },
      ],
    },
  ],
  "conseil-aides": [
    {
      type: "xlsx",
      fichier: "Aides-[client]-AAAA-MM-JJ.xlsx",
      titre: "Les aides publiques à demander",
      contenu: "les aides repérées pour les projets du client, avec le financeur, la date limite, le lien officiel et les pièces à réunir",
      chiffres: [["Aides repérées", "nombre"], ["Montant possible", "euros0"], ["Dates limites dans le mois", "nombre"]],
      messages: "Les aides à déposer en premier et leur date limite (3 au plus)",
      onglets: [
        {
          nom: "Aides",
          colonnes: [["Aide", "texte"], ["Financeur", "texte"], ["Nature", "texte"], ["Projet concerné", "texte"], ["Montant possible", "euros0"], ["Date limite", "date"], ["Lien officiel", "lien"], ["Éligibilité", "statut"]],
          total: ["Montant possible"],
          notes: "Éligibilité : Probable, À confirmer ou Non ; la date de mise à jour de chaque page officielle lue",
        },
        {
          nom: "Pièces à réunir",
          colonnes: [["Aide", "texte"], ["Pièce", "texte"], ["Qui la fournit", "texte"], ["Statut", "statut"]],
        },
      ],
    },
  ],
  "conseil-previsionnel": [
    {
      type: "xlsx",
      fichier: "Previsionnel-3-ans-[client]-AAAA-MM-JJ.xlsx",
      titre: "Le prévisionnel sur 3 ans",
      contenu: "le compte de résultat prévisionnel, le plan de financement, la trésorerie mois par mois de la première année et les hypothèses",
      chiffres: [["Chiffre d'affaires, année 1", "euros0"], ["Résultat net, année 3", "euros0"], ["Trésorerie fin d'année 1", "euros0"], ["Point mort annuel", "euros0"]],
      messages: "Les hypothèses qui pèsent le plus, et celles à confirmer avec le client",
      onglets: [
        {
          nom: "Compte de résultat",
          colonnes: [["Poste", "texte"], ["Dernier exercice", "euros0"], ["Année 1", "euros0"], ["Année 2", "euros0"], ["Année 3", "euros0"]],
          notes: "Un scénario prudent est donné à part, avec l'hypothèse retenue",
        },
        {
          nom: "Plan de financement",
          colonnes: [["Besoin ou ressource", "texte"], ["Année 1", "euros0"], ["Année 2", "euros0"], ["Année 3", "euros0"]],
        },
        {
          nom: "Trésorerie année 1",
          colonnes: [["Mois", "texte"], ["Encaissements", "euros0"], ["Décaissements", "euros0"], ["Solde du mois", "euros0"], ["Trésorerie fin de mois", "euros0"]],
          total: ["Encaissements", "Décaissements", "Solde du mois"],
          graphique: { type: "ligne", titre: "Trésorerie fin de mois", x: "Mois", series: ["Trésorerie fin de mois"] },
        },
        {
          nom: "Hypothèses",
          colonnes: [["Hypothèse", "texte"], ["Valeur retenue", "texte"], ["Source", "texte"], ["Statut", "statut"]],
          notes: "Source : le client, l'exercice précédent ou le cabinet ; Statut : Confirmée ou À confirmer",
        },
      ],
    },
  ],
  "conseil-tableau-de-bord": [
    {
      type: "xlsx",
      fichier: "Tableau-de-bord-[client]-AAAA-MM.xlsx",
      titre: "Le tableau de bord du mois",
      contenu: "les indicateurs du mois et du cumul, comparés à l'an dernier et à l'objectif, et leur évolution mois par mois",
      chiffres: [["Chiffre d'affaires du mois", "euros0"], ["Cumul depuis le début de l'exercice", "euros0"], ["Taux de marge brute du mois", "pourcent"], ["Trésorerie fin de mois", "euros0"]],
      messages: "Ce qui a changé ce mois-ci, et ce qui demande une décision du dirigeant",
      onglets: [
        {
          nom: "Indicateurs",
          colonnes: [["Indicateur", "texte"], ["Mois", "euros0"], ["Même mois l'an dernier", "euros0"], ["Écart", "euros0"], ["Cumul", "euros0"], ["Cumul l'an dernier", "euros0"], ["Objectif", "euros0"], ["Statut", "statut"]],
          notes: "Statut : En avance, Dans l'objectif ou En retard ; la date de la dernière écriture de banque lue",
        },
        {
          nom: "Évolution",
          colonnes: [["Mois", "texte"], ["Chiffre d'affaires", "euros0"], ["Marge brute", "euros0"], ["Charges fixes", "euros0"], ["Trésorerie", "euros0"]],
          graphique: { type: "ligne", titre: "Chiffre d'affaires et trésorerie", x: "Mois", series: ["Chiffre d'affaires", "Trésorerie"] },
        },
      ],
    },
  ],
  "conseil-remuneration": [
    {
      type: "xlsx",
      fichier: "Remuneration-dirigeant-[client]-AAAA.xlsx",
      titre: "Salaire ou dividendes : les scénarios",
      contenu: "les scénarios de rémunération du dirigeant, chiffrés, et les paramètres lus avec leur source",
      chiffres: [["Résultat avant rémunération du dirigeant", "euros0"], ["Revenu net du dirigeant, meilleur scénario", "euros0"], ["Coût pour la société, meilleur scénario", "euros0"]],
      messages: "Le scénario qui ressort, et ce qu'il change pour la protection sociale et la retraite du dirigeant",
      onglets: [
        {
          nom: "Scénarios",
          colonnes: [["Scénario", "texte"], ["Rémunération brute", "euros0"], ["Dividendes bruts", "euros0"], ["Cotisations sociales", "euros0"], ["Impôt sur les sociétés", "euros0"], ["Impôt sur le revenu estimé", "euros0"], ["Revenu net du dirigeant", "euros0"], ["Coût pour la société", "euros0"], ["Droits sociaux", "texte"]],
          graphique: { type: "barres", titre: "Revenu net du dirigeant par scénario", x: "Scénario", series: ["Revenu net du dirigeant"] },
        },
        {
          nom: "Paramètres",
          colonnes: [["Paramètre", "texte"], ["Valeur", "texte"], ["Source", "texte"], ["Lien", "lien"], ["Lu le", "date"]],
          notes: "Chaque taux et chaque plafond lu dans la source officielle, jamais de mémoire",
        },
      ],
    },
    {
      type: "docx",
      fichier: "Note-remuneration-[client]-AAAA.docx",
      titre: "Votre rémunération : salaire ou dividendes",
      contenu: "la note à remettre au dirigeant, en clair, avec les scénarios et les questions à trancher",
      blocs: [
        { titre: "En bref" },
        { texte: "…" },
        { titre: "Les scénarios comparés" },
        { tableau: { colonnes: [["Scénario", "texte"], ["Revenu net", "euros0"], ["Coût pour la société", "euros0"], ["Droits sociaux", "texte"]], lignes: [["…", 0, 0, "…"]] } },
        { titre: "Ce que chaque scénario change pour vous" },
        { puces: ["…"] },
        { encadre: "Ces calculs reposent sur les textes en vigueur au [date] et sur les revenus que vous nous avez indiqués. Ils sont validés avec vous avant toute décision." },
        { titre: "Les questions à trancher ensemble" },
        { puces: ["…"] },
      ],
    },
  ],
  "conseil-financement": [
    {
      type: "docx",
      fichier: "Dossier-financement-[client]-AAAA-MM-JJ.docx",
      titre: "Dossier de demande de financement",
      contenu: "le dossier à présenter à la banque : le projet, l'entreprise, les trois derniers exercices, le plan de financement, la capacité de remboursement et les garanties",
      pdf: true,
      blocs: [
        { titre: "Le projet et la demande" },
        { texte: "…" },
        { titre: "L'entreprise et son dirigeant" },
        { texte: "…" },
        { titre: "Les trois derniers exercices" },
        { tableau: { colonnes: [["Indicateur", "texte"], ["Exercice N-2", "euros0"], ["Exercice N-1", "euros0"], ["Exercice N", "euros0"]], lignes: [["…", 0, 0, 0]] } },
        { titre: "Le plan de financement" },
        { tableau: { colonnes: [["Besoin ou ressource", "texte"], ["Montant", "euros0"]], lignes: [["…", 0]] } },
        { titre: "La capacité de remboursement" },
        { tableau: { colonnes: [["Année", "texte"], ["Capacité d'autofinancement", "euros0"], ["Annuités d'emprunt", "euros0"], ["Reste après annuités", "euros0"]], lignes: [["…", 0, 0, 0]] } },
        { titre: "Les garanties proposées" },
        { puces: ["…"] },
        { encadre: "Les points que la banque va regarder, et notre réponse : …" },
        { saut_de_page: true },
        { titre: "Le mail au chargé d'affaires" },
        { mail: { a: "[adresse du chargé d'affaires]", objet: "Demande de financement : [entreprise], [projet]", corps: MAIL_CLIENT } },
      ],
    },
    {
      type: "xlsx",
      fichier: "Annexes-financement-[client]-AAAA-MM-JJ.xlsx",
      titre: "Annexes du dossier de financement",
      contenu: "les calculs du dossier : l'historique, la capacité de remboursement et le tableau d'emprunt simulé",
      chiffres: [["Montant demandé", "euros0"], ["Capacité d'autofinancement moyenne", "euros0"], ["Annuités après le prêt", "euros0"], ["Années de capacité d'autofinancement pour rembourser", "nombre"]],
      messages: "Ce qui rend la demande solide, et ce que la banque va questionner",
      onglets: [
        {
          nom: "Historique",
          colonnes: [["Indicateur", "texte"], ["Exercice N-2", "euros0"], ["Exercice N-1", "euros0"], ["Exercice N", "euros0"]],
        },
        {
          nom: "Remboursement",
          colonnes: [["Année", "texte"], ["Capacité d'autofinancement", "euros0"], ["Annuités existantes", "euros0"], ["Nouvelle annuité", "euros0"], ["Reste après annuités", "euros0"]],
          graphique: { type: "barres", titre: "Capacité d'autofinancement et annuités", x: "Année", series: ["Capacité d'autofinancement", "Nouvelle annuité"] },
        },
        {
          nom: "Tableau d'emprunt",
          colonnes: [["Échéance", "date"], ["Capital", "euros"], ["Intérêts", "euros"], ["Assurance", "euros"], ["Capital restant dû", "euros"]],
          total: ["Capital", "Intérêts", "Assurance"],
          notes: "Taux, durée et assurance : ceux de la banque, ou une hypothèse marquée « à confirmer »",
        },
      ],
    },
  ],
  "conseil-rentabilite": [
    {
      type: "xlsx",
      fichier: "Rentabilite-par-activite-[client]-AAAA.xlsx",
      titre: "La rentabilité par activité",
      contenu: "la marge et le résultat de chaque activité, avec les clés de répartition des charges communes",
      chiffres: [["Activités analysées", "nombre"], ["Marge sur coûts directs", "euros0"], ["Activités à résultat négatif", "nombre"]],
      messages: "Les activités qui portent la marge, et celles qui la consomment",
      onglets: [
        {
          nom: "Par activité",
          colonnes: [["Activité", "texte"], ["Chiffre d'affaires", "euros0"], ["Coûts directs", "euros0"], ["Marge sur coûts directs", "euros0"], ["Taux de marge", "pourcent"], ["Charges communes réparties", "euros0"], ["Résultat de l'activité", "euros0"], ["Statut", "statut"]],
          total: ["Chiffre d'affaires", "Coûts directs", "Marge sur coûts directs", "Charges communes réparties", "Résultat de l'activité"],
          graphique: { type: "barres", titre: "Marge et résultat par activité", x: "Activité", series: ["Marge sur coûts directs", "Résultat de l'activité"] },
        },
        {
          nom: "Clés de répartition",
          colonnes: [["Charge commune", "texte"], ["Montant", "euros0"], ["Clé retenue", "texte"], ["Justification", "texte"]],
          total: ["Montant"],
          notes: "Les clés sont des choix à valider avec le dirigeant",
        },
      ],
    },
  ],
  "conseil-tresorerie": [
    {
      type: "xlsx",
      fichier: "Plan-de-tresorerie-[client]-AAAA-MM.xlsx",
      titre: "Le plan de trésorerie sur 12 mois",
      contenu: "le plan de trésorerie mois par mois, les échéances datées et les leviers pour passer le point bas",
      chiffres: [["Trésorerie aujourd'hui", "euros0"], ["Point bas sur 12 mois", "euros0"], ["Mois sous le seuil d'alerte", "nombre"], ["Besoin de financement à court terme", "euros0"]],
      messages: "Le point bas, sa date, et les leviers pour le passer",
      onglets: [
        {
          nom: "Plan sur 12 mois",
          colonnes: [["Mois", "texte"], ["Trésorerie de début", "euros0"], ["Encaissements clients", "euros0"], ["Autres encaissements", "euros0"], ["Fournisseurs", "euros0"], ["Salaires et charges sociales", "euros0"], ["Impôts et TVA", "euros0"], ["Emprunts", "euros0"], ["Autres décaissements", "euros0"], ["Trésorerie de fin", "euros0"]],
          graphique: { type: "ligne", titre: "Trésorerie de fin de mois", x: "Mois", series: ["Trésorerie de fin"] },
          notes: "Le seuil d'alerte de la fiche du client, et la date des soldes bancaires de départ",
        },
        {
          nom: "Échéances",
          colonnes: [["Date", "date"], ["Échéance", "texte"], ["Montant", "euros0"], ["Source", "texte"]],
          total: ["Montant"],
        },
        {
          nom: "Leviers",
          colonnes: [["Levier", "texte"], ["Effet sur la trésorerie", "euros0"], ["Délai", "texte"], ["Décision de", "texte"]],
        },
      ],
    },
  ],
  "conseil-rendez-vous": [
    {
      type: "docx",
      fichier: "Rendez-vous-[client]-AAAA-MM-JJ.docx",
      titre: "Préparation du rendez-vous",
      contenu: "la synthèse du dossier, les 3 recommandations chiffrées, les questions à poser et le mail d'invitation",
      blocs: [
        { titre: "En bref" },
        { texte: "…" },
        { titre: "Les chiffres clés" },
        { tableau: { colonnes: [["Indicateur", "texte"], ["Exercice", "euros0"], ["Exercice précédent", "euros0"], ["Évolution", "pourcent"]], lignes: [["…", 0, 0, 0]] } },
        { titre: "Nos 3 recommandations" },
        { etapes: ["…", "…", "…"] },
        { titre: "Les questions à poser au dirigeant" },
        { puces: ["…"] },
        { encadre: "La mission à proposer en fin de rendez-vous : …" },
        { titre: "Le déroulé en 45 minutes" },
        { etapes: ["…"] },
        { saut_de_page: true },
        { titre: "Le mail d'invitation" },
        { mail: { a: "[adresse du client]", objet: "Votre bilan [exercice] : un rendez-vous pour en parler", corps: MAIL_CLIENT } },
      ],
    },
  ],
  "conseil-proposition": [
    {
      type: "docx",
      fichier: "Proposition-[mission]-[client]-AAAA-MM-JJ.docx",
      titre: "Proposition de mission",
      contenu: "la lettre de mission complémentaire, prête à relire et à signer, et le mail qui l'accompagne",
      pdf: true,
      blocs: [
        { titre: "Votre demande" },
        { texte: "…" },
        { titre: "Ce que nous ferons" },
        { etapes: ["…"] },
        { titre: "Ce que vous nous transmettez" },
        { puces: ["…"] },
        { titre: "Ce que vous recevez" },
        { puces: ["…"] },
        { titre: "Calendrier" },
        { tableau: { colonnes: [["Étape", "texte"], ["Date", "date"]], lignes: [["…", "AAAA-MM-JJ"]] } },
        { titre: "Honoraires" },
        { tableau: { colonnes: [["Prestation", "texte"], ["Honoraires hors taxes", "euros0"]], lignes: [["…", 0]], total: ["Honoraires hors taxes"] } },
        { titre: "Le cadre de la mission" },
        { texte: "…" },
        { encadre: "Bon pour accord : date, nom et signature" },
        { saut_de_page: true },
        { titre: "Le mail qui accompagne la proposition" },
        { mail: { a: "[adresse du client]", objet: "Notre proposition : [mission]", corps: MAIL_CLIENT } },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 10 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Repérer */
  {
    id: "opportunites",
    name: "Opportunités",
    groupe: "reperer",
    mission: "Lit les comptes de chaque client et liste les missions de conseil à lui proposer, avec le signal qui les justifie.",
    skill: {
      name: "conseil-opportunites",
      description:
        "Lit les comptes des clients du portefeuille (exercice et exercice précédent) et liste les missions de conseil à proposer à chacun, avec le signal lu dans les comptes et la priorité.",
      body: body(
        "Repérer les missions de conseil",
        "Tu lis les comptes des clients du cabinet et tu repères, pour chacun, les missions de conseil à lui proposer : le signal lu dans les comptes, la mission de l'offre du cabinet qui y répond, pourquoi maintenant.",
        `- la liste des clients à passer en revue (tout le portefeuille, ou ceux dont le bilan vient d'être fait) ;
- pour chaque client, la balance de l'exercice et de l'exercice précédent, et le grand livre si un signal demande d'y regarder de plus près ;
- la fiche du client et les missions déjà confiées au cabinet (lettre de mission en cours) ;
- les missions de conseil du cabinet, leurs honoraires et leurs signaux (offre de conseil du cabinet).`,
        `1. Pour chaque client, relève les chiffres clés des deux exercices : chiffre d'affaires, marge brute, excédent brut d'exploitation, résultat, trésorerie, dettes financières, dettes fiscales et sociales, capitaux propres, comptes courants d'associés.
2. Cherche les signaux, en priorité ceux de l'offre de conseil du cabinet : forte croissance du chiffre d'affaires (prévisionnel, tableau de bord, financement), baisse de la marge (rentabilité par activité), trésorerie tendue, découvert ou dettes fiscales et sociales en hausse (plan de trésorerie), résultat élevé et rémunération du dirigeant inchangée (rémunération), investissements ou nouvel emprunt (financement, aides), embauches (aides), capitaux propres faibles (rendez-vous conseil).
3. Pour chaque signal, propose la mission de l'offre du cabinet qui y répond. Écarte une mission déjà confiée au cabinet.
4. Écris pourquoi maintenant, en une phrase et un chiffre : « Chiffre d'affaires en hausse de 180 000 €, trésorerie en baisse : un plan de trésorerie avant l'été ».
5. Reprends les honoraires indicatifs de l'offre de conseil du cabinet. S'ils manquent, laisse la case vide : n'invente aucun prix.
6. Classe : Haute (signal fort et mission utile tout de suite), Moyenne (à proposer au prochain rendez-vous), Basse (à surveiller).`,
        `1. La synthèse : nombre de dossiers lus, missions repérées, et les 3 clients à appeler en premier.
2. Les missions repérées : Client | Signal dans les comptes | Mission proposée | Pourquoi maintenant | Honoraires indicatifs | Priorité.
3. Les chiffres par client : Client | Chiffre d'affaires | Variation sur un an | Résultat | Trésorerie | Signaux.`,
        `- Une opportunité est une piste pour l'expert-comptable, pas un diagnostic : c'est lui qui décide de la proposer.
- Ne contacte aucun client et ne prépare aucun message tant que l'expert-comptable n'a pas choisi.`
      ),
    },
  },
  {
    id: "aides",
    name: "Aides",
    groupe: "reperer",
    mission: "Repère les aides publiques auxquelles le client peut prétendre pour ses projets, avec le lien officiel et les pièces à réunir.",
    skill: {
      name: "conseil-aides",
      description:
        "Repère les aides publiques (subventions, prêts, avances, crédits d'impôt, exonérations) pour les projets d'un client, avec le financeur, la date limite, le lien officiel et les pièces.",
      body: body(
        "Repérer les aides publiques d'un client",
        "Tu repères les aides publiques auxquelles un client peut prétendre pour ses projets : investissement, embauche, apprentissage, export, innovation, transition écologique ou numérique, reprise d'entreprise.",
        `- la fiche du client : activité et code APE, forme juridique, effectif, date de création, commune et région ;
- ses projets, avec leur montant et leur calendrier (demande-les s'ils manquent) ;
- les derniers comptes, utiles pour la taille de l'entreprise et le plan de financement.`,
        `1. Liste les projets du client avec leur montant et leur date. Sans projet précis, demande-le avant de chercher.
2. Cherche les aides projet par projet : avec le connecteur de sources officielles s'il est disponible (base nationale des aides aux entreprises), sinon sur aides-entreprises.fr, les-aides.fr, entreprendre.service-public.fr et le site de la région du client.
3. Pour chaque aide trouvée, lis sa page officielle : objet, financeur, nature (subvention, prêt, avance remboursable, crédit d'impôt, exonération), conditions, montant ou plafond, date limite, date de mise à jour de la page. Pour un crédit d'impôt ou une exonération, lis aussi le BOFiP.
4. Confronte chaque condition au profil du client. Éligibilité : Probable (toutes les conditions connues sont remplies), À confirmer (une condition reste à vérifier : dis laquelle), Non (une condition n'est pas remplie : dis laquelle).
5. Relève les règles de calendrier : une aide qui doit être demandée avant le début du projet ou avant la signature du devis passe en premier.
6. Liste les pièces à réunir pour chaque aide retenue et qui les fournit (le client ou le cabinet).`,
        `1. La synthèse : nombre d'aides repérées, montant possible, et les aides à déposer en premier avec leur date limite.
2. Les aides : Aide | Financeur | Nature | Projet concerné | Montant possible | Date limite | Lien officiel | Éligibilité.
3. Les pièces à réunir : Aide | Pièce | Qui la fournit | Statut.`,
        `- Jamais de montant, de taux, de plafond ni de condition d'une aide de mémoire : tu lis la page officielle et tu donnes sa date de mise à jour.
- L'éligibilité finale est décidée par le financeur : ne la présente jamais comme acquise.`
      ),
    },
  },
  /* Produire */
  {
    id: "previsionnel",
    name: "Prévisionnel",
    groupe: "produire",
    mission: "Construit le prévisionnel sur 3 ans à partir des derniers comptes et des hypothèses du client, avec un scénario prudent.",
    skill: {
      name: "conseil-previsionnel",
      description:
        "Construit le prévisionnel sur 3 ans d'un client (compte de résultat, plan de financement, trésorerie mensuelle de la première année) à partir des derniers comptes et de ses hypothèses.",
      body: body(
        "Construire le prévisionnel sur 3 ans",
        "Tu construis le prévisionnel sur 3 ans d'un client : le compte de résultat prévisionnel, le plan de financement et la trésorerie mois par mois de la première année, à partir de ses derniers comptes et de ses hypothèses.",
        `- la balance et le grand livre de l'exercice et de l'exercice précédent (la base du prévisionnel) ;
- les hypothèses du client : chiffre d'affaires par activité, prix, volumes, embauches, investissements, financements, apports ;
- les tableaux d'amortissement des emprunts en cours ;
- la fiche du client : régime fiscal, régime de TVA, délais de paiement habituels.`,
        `1. Pars des comptes du dernier exercice : chiffre d'affaires par activité, charges variables, charges fixes, salaires et charges sociales, amortissements, frais financiers.
2. Liste les hypothèses nécessaires et pose les questions qui manquent au client, en une seule liste. Chaque hypothèse a sa source : le client, l'exercice précédent ou le cabinet.
3. Projette le compte de résultat sur 3 ans : chiffre d'affaires, charges variables au rythme observé dans les comptes, charges fixes, salaires et charges sociales (le taux de charges observé dans les comptes, ou celui de la source officielle pour une embauche), amortissements des investissements, intérêts des emprunts. Pour l'impôt sur les sociétés, lis le taux en vigueur dans le Code général des impôts (article 219) ou le BOFiP.
4. Calcule le besoin en fonds de roulement à partir des délais clients, fournisseurs et stocks observés dans la balance.
5. Fais le plan de financement : besoins (investissements, variation du besoin en fonds de roulement, remboursements d'emprunts) et ressources (capacité d'autofinancement, apports, emprunts, aides).
6. Fais la trésorerie mois par mois de la première année, avec la saisonnalité lue dans le grand livre de l'exercice précédent, la TVA et les échéances fiscales et sociales.
7. Ajoute un scénario prudent, avec l'hypothèse de baisse indiquée par l'expert-comptable, et calcule le point mort.`,
        `1. La synthèse : les chiffres clés des 3 années et les hypothèses qui pèsent le plus.
2. Le compte de résultat prévisionnel : Poste | Dernier exercice | Année 1 | Année 2 | Année 3.
3. Le plan de financement : Besoin ou ressource | Année 1 | Année 2 | Année 3.
4. La trésorerie de la première année : Mois | Encaissements | Décaissements | Solde du mois | Trésorerie fin de mois.
5. Les hypothèses : Hypothèse | Valeur retenue | Source | Statut.`,
        `- Un prévisionnel n'est pas une promesse : écris-le en tête du fichier, et ne présente jamais une hypothèse du client comme un fait.`
      ),
    },
  },
  {
    id: "tableau-de-bord",
    name: "Tableau de bord",
    groupe: "produire",
    mission: "Prépare le suivi mensuel du client : les indicateurs du mois et du cumul, comparés à l'an dernier et à l'objectif.",
    skill: {
      name: "conseil-tableau-de-bord",
      description:
        "Prépare le tableau de bord mensuel d'un client (chiffre d'affaires, marge, charges, trésorerie, créances) comparé au même mois de l'an dernier et à l'objectif, avec ce qui demande une décision.",
      body: body(
        "Préparer le tableau de bord mensuel",
        "Tu prépares le tableau de bord mensuel d'un client : les indicateurs qu'il suit, pour le mois et en cumul, comparés au même mois de l'an dernier et à son objectif, et ce qui demande une décision.",
        `- le grand livre et la balance de l'exercice en cours, à la fin du mois, et ceux de l'exercice précédent ;
- les indicateurs suivis et les objectifs du client (fiche du client) ;
- le prévisionnel du client, s'il existe (fichier « Previsionnel-… »).`,
        `1. Vérifie que la saisie est à jour : date de la dernière écriture de banque et de la dernière facture de vente. Si elle ne l'est pas, dis-le en tête : un tableau de bord sur une saisie incomplète trompe le dirigeant.
2. Calcule les indicateurs de la fiche du client, sinon ceux-ci : chiffre d'affaires, marge brute, charges de personnel, charges externes, excédent brut d'exploitation, résultat, trésorerie, créances clients et délai de paiement, dettes fournisseurs, dettes fiscales et sociales.
3. Pour chacun : le mois, le même mois l'an dernier, l'écart, le cumul depuis le début de l'exercice, le cumul l'an dernier, l'objectif (du client ou du prévisionnel).
4. Donne un statut : En avance, Dans l'objectif ou En retard.
5. Explique les deux ou trois écarts qui comptent, avec l'écriture ou le compte qui les porte.
6. Termine par ce qui demande une décision du dirigeant, en une phrase par point.`,
        `1. La synthèse : 4 chiffres clés et ce qui a changé ce mois-ci.
2. Les indicateurs : Indicateur | Mois | Même mois l'an dernier | Écart | Cumul | Cumul l'an dernier | Objectif | Statut.
3. L'évolution mois par mois : Mois | Chiffre d'affaires | Marge brute | Charges fixes | Trésorerie.`,
        `- Les mêmes indicateurs, calculés de la même façon, chaque mois : si tu changes un calcul, dis-le.`
      ),
    },
  },
  {
    id: "remuneration",
    name: "Rémunération",
    groupe: "produire",
    mission: "Compare salaire et dividendes pour le dirigeant : revenu net, coût pour la société et droits sociaux, scénario par scénario.",
    skill: {
      name: "conseil-remuneration",
      description:
        "Compare plusieurs scénarios de rémunération du dirigeant (salaire, dividendes, les deux) en revenu net, coût pour la société et droits sociaux, à partir du résultat et des textes en vigueur.",
      body: body(
        "Comparer salaire et dividendes pour le dirigeant",
        "Tu compares plusieurs scénarios de rémunération du dirigeant (salaire, dividendes, ou les deux) : revenu net, coût pour la société, impôts et droits sociaux, à partir du résultat de la société et des textes en vigueur.",
        `- la balance de l'exercice et de l'exercice précédent : résultat, rémunération actuelle du dirigeant, comptes courants d'associés, capitaux propres, capital social, réserves ;
- la forme juridique, le régime fiscal de la société et le statut social du dirigeant (fiche du client) ;
- la situation du foyer fiscal du dirigeant (nombre de parts, autres revenus), à demander si elle manque ;
- les besoins du dirigeant : revenu souhaité, trésorerie à garder dans la société.`,
        `1. Identifie le statut social du dirigeant : travailleur indépendant (par exemple gérant majoritaire de SARL ou d'EURL) ou assimilé salarié (par exemple président de SAS ou de SASU, gérant minoritaire). En cas de doute, demande.
2. Lis les règles et les taux en vigueur au moment du calcul, avec leur source : les cotisations sociales du statut du dirigeant (BOSS, Code de la sécurité sociale), l'impôt sur les sociétés (Code général des impôts, article 219), l'imposition des dividendes (Code général des impôts, article 200 A, et l'option pour le barème). Pour un travailleur indépendant, lis la règle de la part des dividendes soumise à cotisations sociales (Code de la sécurité sociale, articles L. 131-6 et L. 136-3). Note chaque paramètre avec sa source et la date de lecture.
3. Construis au moins trois scénarios : la situation actuelle, tout en rémunération, une rémunération plus des dividendes. Ajoute celui que demande l'expert-comptable.
4. Pour chaque scénario, calcule : rémunération brute, dividendes bruts, cotisations sociales, impôt sur les sociétés, impôt sur le revenu estimé du foyer, revenu net du dirigeant, coût total pour la société.
5. Décris les droits sociaux de chaque scénario en clair : retraite, indemnités journalières, prévoyance. Un revenu plus élevé aujourd'hui peut coûter des droits demain : dis-le.
6. Vérifie que les dividendes envisagés sont distribuables (résultat et réserves) et que la trésorerie les permet.
7. Rédige la note pour le dirigeant : en bref, les scénarios, ce que chacun change pour lui, les questions à trancher ensemble.`,
        `1. La synthèse : le résultat avant rémunération, le scénario qui ressort et ses limites.
2. Les scénarios : Scénario | Rémunération brute | Dividendes bruts | Cotisations sociales | Impôt sur les sociétés | Impôt sur le revenu estimé | Revenu net du dirigeant | Coût pour la société | Droits sociaux.
3. Les paramètres : Paramètre | Valeur | Source | Lien | Lu le.
4. La note pour le dirigeant.`,
        `- Jamais de taux, de plafond ni de règle de cotisation ou d'impôt de mémoire : tu lis la source, tu la cites et tu donnes la date de lecture.
- Tu compares, tu ne décides pas : le choix revient au dirigeant, conseillé par l'expert-comptable.`
      ),
    },
  },
  {
    id: "financement",
    name: "Financement",
    groupe: "produire",
    mission: "Monte le dossier de financement pour la banque : le projet, l'historique, le plan de financement et la capacité de remboursement.",
    skill: {
      name: "conseil-financement",
      description:
        "Monte le dossier de demande de financement d'un client pour la banque (projet, trois derniers exercices, plan de financement, capacité de remboursement, garanties) et le mail au chargé d'affaires.",
      body: body(
        "Monter le dossier de financement pour la banque",
        "Tu montes le dossier de demande de financement d'un client : le projet, l'entreprise, les trois derniers exercices, le plan de financement, la capacité de remboursement, les garanties proposées, et le mail au chargé d'affaires.",
        `- le projet : objet, montant, devis, calendrier, durée et montant de prêt souhaités ;
- la balance de l'exercice et de l'exercice précédent, et les comptes annuels ou la liasse fiscale de l'exercice d'avant (trois exercices au total) ;
- les tableaux d'amortissement des emprunts en cours ;
- le prévisionnel du client et les aides repérées, s'ils existent (fichiers « Previsionnel-… » et « Aides-… ») ;
- les conditions proposées par la banque (taux, durée, assurance, garanties), si le client les a.`,
        `1. Résume le projet et la demande en cinq lignes : ce que le client veut financer, pourquoi, combien, sur quelle durée, ce qu'il apporte lui-même.
2. Présente l'entreprise et son dirigeant : activité, date de création, effectif, clients, ce qui la distingue.
3. Fais le tableau des trois derniers exercices : chiffre d'affaires, marge brute, excédent brut d'exploitation, résultat net, capacité d'autofinancement, capitaux propres, dettes financières, trésorerie.
4. Fais le plan de financement du projet : besoins et ressources (apport, prêt demandé, aides, autofinancement).
5. Simule le prêt avec le taux, la durée et l'assurance de la banque. Sans offre, prends une hypothèse marquée « à confirmer » et dis-le.
6. Calcule la capacité de remboursement année par année : capacité d'autofinancement prévisionnelle, annuités existantes, nouvelle annuité, reste après annuités. Calcule aussi le nombre d'années de capacité d'autofinancement nécessaires pour rembourser les dettes financières.
7. Liste les garanties possibles et les points que la banque va questionner, avec la réponse à apporter.
8. Rédige le mail au chargé d'affaires, court, avec la liste des pièces jointes.`,
        `1. Le dossier de financement, en Word.
2. Les annexes chiffrées, en Excel : Historique ; Remboursement : Année | Capacité d'autofinancement | Annuités existantes | Nouvelle annuité | Reste après annuités ; Tableau d'emprunt : Échéance | Capital | Intérêts | Assurance | Capital restant dû.
3. Le brouillon du mail au chargé d'affaires.`,
        `- Tu ne promets jamais l'accord de la banque, ni un taux.
- Les prévisions viennent du prévisionnel ou d'hypothèses écrites comme telles : jamais un chiffre présenté comme acquis.`
      ),
    },
  },
  {
    id: "rentabilite",
    name: "Rentabilité",
    groupe: "produire",
    mission: "Calcule la marge et le résultat par activité, avec des clés de répartition des charges communes expliquées.",
    skill: {
      name: "conseil-rentabilite",
      description:
        "Calcule la rentabilité par activité d'un client (chiffre d'affaires, coûts directs, marge, charges communes réparties, résultat) avec des clés de répartition expliquées.",
      body: body(
        "Calculer la rentabilité par activité",
        "Tu calcules la rentabilité de chaque activité d'un client : chiffre d'affaires, coûts directs, marge sur coûts directs, charges communes réparties et résultat de l'activité, pour l'exercice et l'exercice précédent.",
        `- la balance et le grand livre de l'exercice et de l'exercice précédent, avec l'analytique s'il existe ;
- la liste des activités du client (produits, services, sites, équipes), à demander si elle manque ;
- les temps passés, effectifs ou surfaces par activité, utiles pour répartir les charges communes.`,
        `1. Liste les activités. Rattache le chiffre d'affaires à chacune : analytique, sous-comptes de ventes, ou libellés du grand livre. Ce qui ne se rattache pas reste en « Non affecté ».
2. Affecte les coûts directs : achats, sous-traitance, personnel dédié, frais propres à l'activité.
3. Calcule la marge sur coûts directs et le taux de marge de chaque activité.
4. Répartis les charges communes (loyer, direction, administratif, informatique) avec une clé par charge : chiffre d'affaires, temps passé, effectif ou surface. Explique chaque clé.
5. Calcule le résultat de chaque activité et compare avec l'exercice précédent.
6. Teste la clé qui pèse le plus : le classement des activités change-t-il avec une autre clé ? Dis-le.
7. Termine par les activités qui portent la marge, celles qui la consomment, et les questions à poser au dirigeant (prix, volume, organisation).`,
        `1. La synthèse : les activités qui portent la marge et celles qui la consomment.
2. Par activité : Activité | Chiffre d'affaires | Coûts directs | Marge sur coûts directs | Taux de marge | Charges communes réparties | Résultat de l'activité | Statut.
3. Les clés de répartition : Charge commune | Montant | Clé retenue | Justification.`,
        `- Une clé de répartition est un choix, pas un fait : présente-la comme telle et ne conclus jamais à l'arrêt d'une activité.`
      ),
    },
  },
  {
    id: "tresorerie",
    name: "Trésorerie",
    groupe: "produire",
    mission: "Prépare le plan de trésorerie sur 12 mois, avec les échéances datées, le point bas et les leviers pour le passer.",
    skill: {
      name: "conseil-tresorerie",
      description:
        "Prépare le plan de trésorerie sur 12 mois d'un client (encaissements, décaissements, échéances fiscales et sociales, emprunts), repère le point bas et propose les leviers pour le passer.",
      body: body(
        "Préparer le plan de trésorerie sur 12 mois",
        "Tu prépares le plan de trésorerie d'un client sur les 12 prochains mois : encaissements, décaissements, échéances fiscales et sociales, emprunts, le point bas et les leviers pour le passer.",
        `- les soldes bancaires à la date du jour (connecteur ou relevés) ;
- le grand livre de l'exercice en cours et de l'exercice précédent (saisonnalité, charges récurrentes) ;
- les créances clients et les dettes fournisseurs à date, avec leur échéance ;
- les tableaux d'amortissement des emprunts, les échéances de paie et de charges sociales, le régime de TVA (fiche du client) ;
- le seuil d'alerte de trésorerie du client (fiche du client).`,
        `1. Pars des soldes bancaires du jour, avec leur date.
2. Encaissements : les créances clients à leur échéance (en retard : au mois suivant, et signale-les), puis le chiffre d'affaires attendu, au rythme de l'exercice précédent ou du prévisionnel.
3. Décaissements : fournisseurs, salaires et charges sociales, loyers et charges récurrentes, emprunts, investissements prévus.
4. Échéances fiscales : TVA selon le régime du client, acomptes et solde d'impôt sur les sociétés, cotisation foncière des entreprises. Lis les dates dans le calendrier fiscal officiel (impots.gouv.fr ou le connecteur de sources officielles), jamais de mémoire.
5. Calcule la trésorerie de fin de chaque mois, repère le point bas et les mois sous le seuil d'alerte.
6. Propose les leviers à discuter, chiffrés : relance des clients en retard, échéancier avec un fournisseur, report d'un investissement, plan de règlement des dettes fiscales ou sociales, financement à court terme à demander à la banque.`,
        `1. La synthèse : trésorerie du jour, point bas et sa date, mois sous le seuil d'alerte, besoin de financement.
2. Le plan sur 12 mois : Mois | Trésorerie de début | Encaissements clients | Autres encaissements | Fournisseurs | Salaires et charges sociales | Impôts et TVA | Emprunts | Autres décaissements | Trésorerie de fin.
3. Les échéances : Date | Échéance | Montant | Source.
4. Les leviers : Levier | Effet sur la trésorerie | Délai | Décision de.`,
        `- Un levier est une proposition à décider par le dirigeant : tu ne demandes rien à une banque, à un fournisseur ni à l'administration.`
      ),
    },
  },
  /* Vendre */
  {
    id: "rendez-vous",
    name: "Rendez-vous",
    groupe: "vendre",
    mission: "Prépare le rendez-vous avec le client : la synthèse du dossier et 3 recommandations chiffrées, avec la mission à proposer.",
    skill: {
      name: "conseil-rendez-vous",
      description:
        "Prépare le rendez-vous avec un client (bilan ou point de suivi) avec la synthèse du dossier, 3 recommandations chiffrées, les questions à poser, la mission à proposer et le mail d'invitation.",
      body: body(
        "Préparer le rendez-vous avec le client",
        "Tu prépares le rendez-vous de l'expert-comptable avec un client, après le bilan ou pour un point de suivi : la synthèse du dossier, 3 recommandations chiffrées, les questions à poser, la mission à proposer et le mail d'invitation.",
        `- la balance de l'exercice et de l'exercice précédent ;
- les fichiers déjà préparés par les autres agents pour ce client, s'ils existent : opportunités, tableau de bord, trésorerie, rémunération, rentabilité ;
- la fiche du client, ses projets connus, les missions déjà confiées ;
- les missions et les honoraires de l'offre de conseil du cabinet.`,
        `1. Résume l'exercice en cinq lignes : ce qui a progressé, ce qui a reculé, la trésorerie, ce qui inquiète.
2. Choisis les chiffres clés à montrer, six au plus, avec l'exercice précédent et l'évolution.
3. Rédige 3 recommandations, pas plus. Pour chacune : le constat chiffré, ce que le client gagne à agir, la mission de l'offre du cabinet qui y répond.
4. Prépare les questions qui font parler le dirigeant de ses projets : investir, embaucher, se rémunérer autrement, financer, transmettre.
5. Écris la mission à proposer en fin de rendez-vous, avec ses honoraires repris de l'offre du cabinet.
6. Propose le déroulé en 45 minutes : chiffres, recommandations, questions, proposition.
7. Rédige le mail d'invitation au rendez-vous, court, sans pièce jointe chiffrée.`,
        `1. Le document de préparation, en Word : en bref, chiffres clés, 3 recommandations, questions, mission à proposer, déroulé, mail d'invitation.`,
        `- Trois recommandations, pas plus : le dirigeant doit pouvoir en retenir une.
- Tu prépares le rendez-vous, tu ne l'envoies pas : l'expert-comptable relit l'invitation et l'envoie lui-même.`
      ),
    },
  },
  {
    id: "proposition",
    name: "Proposition",
    groupe: "vendre",
    mission: "Rédige la lettre de mission complémentaire à partir des modèles du cabinet, prête à relire et à signer.",
    skill: {
      name: "conseil-proposition",
      description:
        "Rédige la proposition de mission de conseil (lettre de mission complémentaire) à partir des modèles et des honoraires du cabinet, et le mail qui l'accompagne, prêts à relire et à signer.",
      body: body(
        "Rédiger la lettre de mission complémentaire",
        "Tu rédiges la proposition de mission de conseil, sous la forme d'une lettre de mission complémentaire, et le mail qui l'accompagne : prêts à relire, à signer et à envoyer par l'expert-comptable.",
        `- le modèle de proposition qui correspond à la mission (dossier « modeles » : prévisionnel et financement, tableau de bord mensuel, rémunération du dirigeant, pilotage de la trésorerie et de la rentabilité) ;
- le document de préparation du rendez-vous et ce qui a été dit, s'ils existent ;
- les honoraires, les modalités de facturation et les conditions générales du cabinet (offre de conseil du cabinet) ;
- la date de la lettre de mission en cours du client.`,
        `1. Choisis le modèle qui correspond à la mission, ou combine-en deux. Sans modèle adapté, suis le même plan.
2. Remplis la demande du client avec ses mots et ses chiffres : ce qu'il veut obtenir, et pour quand.
3. Décris ce que le cabinet fera, étape par étape, ce que le client transmet, ce qu'il reçoit et le calendrier.
4. Reprends les honoraires de l'offre du cabinet. S'ils manquent, écris « [honoraires à compléter] » : n'invente aucun prix.
5. Écris le cadre de la mission : elle complète la lettre de mission en cours, ses conditions générales s'appliquent, et ce qui n'est pas compris. Vérifie que la proposition définit la mission et les droits et obligations de chaque partie, et qu'elle fait référence aux règles professionnelles de l'Ordre (article 151 du décret n° 2012-432 du 30 mars 2012, à lire sur Légifrance).
6. Ajoute le bon pour accord : date, nom, signature.
7. Rédige le mail qui accompagne la proposition : trois phrases, ce que le client obtient, la prochaine étape.`,
        `1. La proposition de mission, en Word et en PDF.
2. Le brouillon du mail qui l'accompagne.`,
        `- Tu rédiges, l'expert-comptable relit, signe et envoie : tu n'envoies rien et tu n'annonces aucun prix au client.`
      ),
    },
  },
];

/* ─────────────────────────────── Les 8 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    groupe: "reperer",
    title: "Les missions à proposer à un client",
    prompt: `Voici la balance de l'exercice clos le [date] et celle de l'exercice précédent du dossier [nom du client], [activité]. Liste les missions de conseil à lui proposer : pour chacune, le chiffre des comptes qui la justifie, la mission (prévisionnel, tableau de bord, rémunération du dirigeant, financement, rentabilité, trésorerie) et pourquoi maintenant, en une phrase. Les trois plus utiles en premier.`,
  },
  {
    number: "02",
    groupe: "reperer",
    title: "Les aides d'un projet",
    prompt: `Mon client [nom du client], [activité], [effectif] salariés, à [commune], prévoit [le projet] pour [montant] euros en [mois et année]. Cherche les aides publiques possibles avec le connecteur de sources officielles, sinon sur aides-entreprises.fr et le site de la région. Pour chacune : le financeur, la nature, le montant possible, la date limite, le lien officiel et la condition à vérifier en premier. Signale celles à demander avant de signer le devis.`,
  },
  {
    number: "03",
    groupe: "produire",
    title: "Les questions avant un prévisionnel",
    prompt: `Je prépare le prévisionnel sur 3 ans de [nom du client], [activité], à partir de la balance de l'exercice clos le [date] ci-jointe. Liste les questions à poser au dirigeant avant de le construire, groupées par thème (ventes, achats, équipe, investissements, financement), 15 au plus. Pour chacune, dis à quel poste du prévisionnel elle sert.`,
  },
  {
    number: "04",
    groupe: "produire",
    title: "Salaire ou dividendes, le premier chiffrage",
    prompt: `Société [forme juridique] à l'impôt sur les sociétés, dirigeant [statut social], résultat avant rémunération du dirigeant de [montant] euros, foyer de [nombre] parts, autres revenus de [montant] euros. Compare deux scénarios : [montant] euros de rémunération, ou [montant] euros de rémunération et le reste en dividendes. Lis les taux en vigueur au BOSS et au BOFiP avant de calculer et cite-les. Un tableau : revenu net, coût pour la société, droits sociaux.`,
  },
  {
    number: "05",
    groupe: "produire",
    title: "La capacité de remboursement avant d'appeler la banque",
    prompt: `Voici les comptes des trois derniers exercices de [nom du client] et le tableau d'amortissement de ses emprunts. Il veut emprunter [montant] euros sur [durée] ans pour [le projet]. Calcule la capacité d'autofinancement de chaque exercice, les annuités avant et après le nouveau prêt, avec un taux hypothétique de [taux], et dis en trois lignes si la demande tient, et ce que la banque va questionner.`,
  },
  {
    number: "06",
    groupe: "produire",
    title: "La trésorerie des 3 prochains mois",
    prompt: `Voici le solde bancaire de [nom du client] au [date], ses factures clients non réglées et ses factures fournisseurs à payer. Fais le plan de trésorerie des 3 prochains mois, semaine par semaine, avec la paie, les charges sociales et la TVA (régime [régime de TVA]). Repère la semaine la plus tendue et propose trois leviers chiffrés.`,
  },
  {
    number: "07",
    groupe: "vendre",
    title: "Le rendez-vous bilan en 45 minutes",
    prompt: `Je présente le bilan de l'exercice clos le [date] à [prénom], dirigeant de [nom du client], dans [nombre] jours. Voici la balance des deux derniers exercices. Prépare une page : les six chiffres à montrer, trois recommandations chiffrées, cinq questions pour le faire parler de ses projets, et la mission à lui proposer à la fin.`,
  },
  {
    number: "08",
    groupe: "vendre",
    title: "Le mail qui accompagne la proposition",
    prompt: `Rédige le mail qui accompagne ma proposition de [mission] pour [prénom], dirigeant de [nom du client], après notre rendez-vous du [date]. Rappelle en une phrase ce qu'il m'a dit vouloir, en une phrase ce que la mission lui apporte, puis la prochaine étape (signature, premier rendez-vous de travail le [date]). Vouvoiement, direct et chaleureux, 120 mots au plus.`,
  },
];

/* ─────────────────────── Les 4 modèles de propositions ─────────────────────── */

function modeleProposition(titre: string, demande: string, etapes: string[], transmet: string[], recoit: string[], calendrier: string[], honoraires: string[], exclus: string): string {
  return `# Proposition de mission : ${titre}

[Nom du cabinet] · [ville], le [date]
À l'attention de [Prénom Nom], [fonction], [entreprise]

Modèle à adapter. L'agent Proposition le remplit avec les chiffres du dossier ; l'expert-comptable relit, signe et envoie.

## Votre demande

${demande}

## Ce que nous ferons

${etapes.map((e, i) => `${i + 1}. ${e}`).join("\n")}

## Ce que vous nous transmettez

${transmet.map((x) => `- ${x}`).join("\n")}

## Ce que vous recevez

${recoit.map((x) => `- ${x}`).join("\n")}

## Calendrier

${calendrier.map((x) => `- ${x}`).join("\n")}

## Honoraires

${honoraires.map((x) => `- ${x}`).join("\n")}
- Facturation : [à la signature, à la remise, ou chaque mois]

## Le cadre de la mission

Cette mission complète la lettre de mission du [date de la lettre de mission en cours]. Elle définit ce que nous faisons et ce que chacun s'engage à faire, et fait référence aux règles professionnelles de l'Ordre des experts-comptables. Les conditions générales de la lettre de mission en cours s'appliquent.
Ce qui n'est pas compris : ${exclus}

## Bon pour accord

Fait à [ville], le [date]
[Prénom Nom], [fonction], [entreprise]
Signature :
`;
}

const MODELES: ModeleProposition[] = [
  {
    number: "01",
    title: "Prévisionnel et dossier de financement",
    quand: "Un client a un projet à financer : un investissement, une création, une reprise, un développement.",
    agents: ["Prévisionnel", "Aides", "Financement"],
    file: "01-previsionnel-et-financement.md",
    contenu: modeleProposition(
      "prévisionnel et dossier de financement",
      "Vous souhaitez financer [le projet], pour un montant de [montant] €, et présenter à votre banque un dossier solide d'ici le [date].",
      [
        "Un rendez-vous pour arrêter avec vous les hypothèses : ventes, achats, équipe, investissements.",
        "Le prévisionnel sur 3 ans : compte de résultat, plan de financement, trésorerie mois par mois de la première année.",
        "La recherche des aides publiques adaptées à votre projet.",
        "Le dossier de financement pour la banque : le projet, vos trois derniers exercices, le plan de financement, la capacité de remboursement.",
        "Un rendez-vous de présentation du dossier, avant votre rendez-vous bancaire.",
      ],
      ["Les devis du projet", "Vos hypothèses de ventes et d'embauches", "Les offres de prêt déjà reçues, s'il y en a"],
      ["Le prévisionnel sur 3 ans (Excel)", "La liste des aides possibles et les pièces à réunir", "Le dossier de financement (Word et PDF) et ses annexes chiffrées"],
      ["Rendez-vous des hypothèses : le [date]", "Remise du prévisionnel et du dossier : le [date]"],
      ["Prévisionnel sur 3 ans : [montant] € HT", "Dossier de financement et recherche d'aides : [montant] € HT"],
      "[la négociation avec la banque, la recherche de financement auprès de plusieurs banques, le dépôt des demandes d'aides]."
    ),
  },
  {
    number: "02",
    title: "Tableau de bord mensuel",
    quand: "Un client veut piloter son activité dans l'année, sans attendre le bilan.",
    agents: ["Tableau de bord", "Rendez-vous"],
    file: "02-tableau-de-bord-mensuel.md",
    contenu: modeleProposition(
      "tableau de bord mensuel",
      "Vous souhaitez suivre chaque mois votre activité et votre trésorerie, et décider plus tôt, sans attendre le bilan.",
      [
        "Un rendez-vous pour choisir avec vous les indicateurs suivis et vos objectifs de l'année.",
        "Chaque mois, le tableau de bord : le mois et le cumul, comparés à l'an dernier et à vos objectifs.",
        "Chaque mois, un commentaire court : ce qui a changé et ce qui demande une décision.",
        "Chaque trimestre, un rendez-vous de 45 minutes pour faire le point.",
      ],
      ["Vos pièces et relevés avant le [jour] de chaque mois", "Vos objectifs de l'année"],
      ["Le tableau de bord mensuel (Excel), le [jour] de chaque mois", "Un rendez-vous trimestriel"],
      ["Premier tableau de bord : le [date]", "Durée : [12 mois], reconduite chaque année sauf dénonciation"],
      ["Tableau de bord mensuel : [montant] € HT par mois", "Rendez-vous trimestriel : [compris, ou montant € HT]"],
      "[la tenue comptable si elle n'est pas confiée au cabinet, les analyses ponctuelles hors tableau de bord]."
    ),
  },
  {
    number: "03",
    title: "Rémunération du dirigeant",
    quand: "Le résultat le permet et la rémunération du dirigeant n'a pas été revue depuis longtemps.",
    agents: ["Rémunération"],
    file: "03-remuneration-du-dirigeant.md",
    contenu: modeleProposition(
      "rémunération du dirigeant",
      "Vous souhaitez choisir la meilleure répartition entre rémunération et dividendes pour [l'exercice], en connaissant son effet sur votre revenu net, sur la société et sur vos droits sociaux.",
      [
        "Un rendez-vous pour connaître vos besoins : revenu souhaité, trésorerie à garder dans la société, situation de votre foyer.",
        "La comparaison chiffrée d'au moins trois scénarios, selon les textes en vigueur.",
        "Une note en clair : ce que chaque scénario change pour vous, retraite et protection sociale comprises.",
        "Un rendez-vous pour décider ensemble, puis la mise en place de la rémunération choisie.",
      ],
      ["Votre dernier avis d'impôt sur le revenu", "Vos autres revenus et la composition de votre foyer", "Vos contrats de prévoyance et de retraite, s'il y en a"],
      ["Les scénarios chiffrés (Excel)", "La note sur votre rémunération (Word)"],
      ["Rendez-vous de départ : le [date]", "Remise de la note : le [date]"],
      ["Étude de la rémunération du dirigeant : [montant] € HT"],
      "[le conseil en placement, en épargne ou en assurance, qui relève d'autres professionnels]."
    ),
  },
  {
    number: "04",
    title: "Pilotage de la trésorerie et de la rentabilité",
    quand: "La trésorerie se tend ou la marge baisse, et le client ne sait pas quelle activité en est la cause.",
    agents: ["Trésorerie", "Rentabilité"],
    file: "04-pilotage-tresorerie-rentabilite.md",
    contenu: modeleProposition(
      "pilotage de la trésorerie et de la rentabilité",
      "Vous souhaitez savoir quelles activités font votre marge, anticiper votre trésorerie sur les 12 prochains mois et décider des actions à mener.",
      [
        "L'analyse de la rentabilité de chacune de vos activités, avec les clés de répartition des charges communes choisies avec vous.",
        "Le plan de trésorerie sur 12 mois : le point bas, sa date et les leviers pour le passer.",
        "Un rendez-vous pour décider des actions : prix, organisation, relances, financement.",
        "La mise à jour du plan de trésorerie [chaque mois ou chaque trimestre].",
      ],
      ["La liste de vos activités et les temps passés", "Vos factures clients et fournisseurs à date", "Vos tableaux d'emprunt"],
      ["La rentabilité par activité (Excel)", "Le plan de trésorerie sur 12 mois (Excel), mis à jour [chaque mois]"],
      ["Remise de l'analyse et du plan : le [date]", "Durée du suivi : [6 ou 12 mois]"],
      ["Analyse de la rentabilité : [montant] € HT", "Plan de trésorerie et suivi : [montant] € HT par [mois ou trimestre]"],
      "[les démarches auprès des banques, des fournisseurs ou de l'administration, la recherche de financement]."
    ),
  },
];

/* ─────────────────────────────── Les 3 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    title: "Du bilan à la mission",
    steps: [
      { agents: ["Opportunités"], text: "Les missions à proposer sont repérées dans les comptes du client." },
      { agents: ["Rémunération"], text: "Si le résultat le justifie, les scénarios de rémunération du dirigeant sont chiffrés." },
      { agents: ["Rendez-vous"], text: "Le rendez-vous bilan est prêt : synthèse, 3 recommandations, questions." },
      { agents: ["Proposition"], text: "La lettre de mission complémentaire est rédigée, prête à relire." },
    ],
    prompt: `Le bilan de l'exercice clos le [date] de [nom du client] est terminé. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence conseil-opportunites sur ce client.
2. Si une mission de rémunération ressort, compétence conseil-remuneration.
3. Compétence conseil-rendez-vous, avec les recommandations que j'ai retenues.
4. Compétence conseil-proposition pour la mission choisie au rendez-vous.
N'envoie rien au client : je relis, je signe et j'envoie moi-même.`,
  },
  {
    number: "02",
    title: "Un client appelle pour un prêt",
    steps: [
      { agents: ["Prévisionnel"], text: "Le prévisionnel sur 3 ans est construit à partir des vrais chiffres du dossier." },
      { agents: ["Aides"], text: "Les aides publiques du projet sont repérées, avec leurs dates limites." },
      { agents: ["Financement"], text: "Le dossier pour la banque est prêt : historique, plan de financement, capacité de remboursement." },
      { agents: ["Proposition"], text: "La mission est formalisée : vous relisez, vous la présentez, vous la facturez." },
    ],
    prompt: `[Nom du client] veut emprunter [montant] euros pour [le projet]. Prépare le dossier pour demain matin. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence conseil-previsionnel, avec ses hypothèses : [hypothèses connues].
2. Compétence conseil-aides sur ce projet.
3. Compétence conseil-financement, avec le prévisionnel et les aides retenues.
4. Compétence conseil-proposition, avec le modèle « Prévisionnel et dossier de financement ».
N'envoie rien à la banque ni au client.`,
  },
  {
    number: "03",
    title: "Le suivi mensuel d'un client",
    steps: [
      { agents: ["Tableau de bord"], text: "Le tableau de bord du mois est prêt, comparé à l'an dernier et à l'objectif." },
      { agents: ["Trésorerie"], text: "Le plan de trésorerie est mis à jour, avec le point bas." },
      { agents: ["Rentabilité"], text: "Chaque trimestre, la rentabilité par activité est recalculée." },
      { agents: ["Rendez-vous"], text: "Le point avec le dirigeant est préparé." },
    ],
    prompt: `Prépare le point mensuel de [nom du client] à fin [mois]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence conseil-tableau-de-bord.
2. Compétence conseil-tresorerie, sur les 12 prochains mois.
3. Si nous sommes en fin de trimestre, compétence conseil-rentabilite.
4. Compétence conseil-rendez-vous, pour un point de 30 minutes avec le dirigeant.
N'écris rien dans le logiciel comptable et n'envoie rien.`,
  },
];

/* ─────────────────────────── L'offre de conseil du cabinet ─────────────────────────── */

const MISSIONS = ["Prévisionnel sur 3 ans", "Dossier de financement", "Recherche d'aides", "Tableau de bord mensuel", "Rémunération du dirigeant", "Rentabilité par activité", "Plan de trésorerie", "Rendez-vous conseil"];

export const OFFRE_CONSEIL = `# L'offre de conseil du cabinet

À remplir une seule fois pour le cabinet. Les 10 agents l'appliquent ensuite, sur chaque client.
Remplacez les [crochets]. N'y mettez ni mot de passe, ni code d'accès.

## Vos missions de conseil

Pour chaque mission : proposée ou non, honoraires, délai de remise. Les agents ne proposent que ces missions et ne reprennent que ces honoraires.

${MISSIONS.map((m) => `- ${m} : [oui ou non], [forfait ou temps passé] [montant] € HT, remis sous [nombre] jours`).join("\n")}

## Vos signaux

Quand proposer quoi. Ajoutez les vôtres, retirez ceux que vous ne suivez pas.

- Chiffre d'affaires en hausse de plus de [pourcentage] % : prévisionnel, tableau de bord
- Marge brute en baisse de plus de [nombre] points : rentabilité par activité
- Trésorerie inférieure à [nombre] mois de charges, ou dettes fiscales et sociales en hausse : plan de trésorerie
- Résultat supérieur à [montant] € et rémunération du dirigeant inchangée : rémunération du dirigeant
- Investissement ou emprunt de plus de [montant] € : dossier de financement, recherche d'aides
- Embauche ou projet de développement : recherche d'aides, prévisionnel

## Votre façon de présenter

- Ton des documents remis au client : [vouvoiement, direct et chaleureux]
- Signature : [nom, fonction, cabinet]
- Modèle de proposition : [les 4 modèles fournis, ou le vôtre]
- Conditions générales de vos lettres de mission : [où les trouver]

## Qui valide quoi

- Le collaborateur prépare avec les agents, l'expert-comptable relit, signe et présente.
- Ce que l'IA ne fait jamais seule : envoyer un document au client, annoncer des honoraires, décider pour le dirigeant, écrire dans le logiciel comptable.

## La fiche du client (une copie par client)

Faites une copie de cette partie par client : fiche-client-[nom du client].md.

- Entreprise : [nom], [activité], [forme juridique], créée en [année], à [commune]
- Date de clôture : [date] ; exercice précédent clos le [date]
- Régime fiscal : [impôt sur les sociétés ou impôt sur le revenu] ; TVA : [régime]
- Dirigeant : [prénom], [statut social : travailleur indépendant ou assimilé salarié]
- Effectif : [nombre]
- Projets connus : [investissement, embauche, financement, transmission…]
- Indicateurs suivis et objectifs : [chiffre d'affaires, marge, trésorerie…]
- Seuil d'alerte de trésorerie : [montant] €
- Logiciel comptable : [logiciel]
- Missions déjà confiées au cabinet : [tenue, révision, social, conseil…]
`;

/* ─────────────────────────────── Fichiers à télécharger ─────────────────────────────── */

/** Compétence finale : typographie française, et la section Livrable avant les limites */
function frSkill(s: Skill, agent: string): Skill {
  const livrables = LIVRABLES[s.name];
  if (!livrables) throw new Error(`Livrable manquant pour ${s.name}`);
  return { name: s.name, description: fr(s.description), body: fr(s.body.replace("## Limites", `${sectionLivrable(livrables, agent)}## Limites`)) };
}

/** Les 10 agents, typographie française appliquée (page et fichiers téléchargés identiques) */
const LISTE: Agent[] = AGENTS.map((a) => ({ ...a, name: fr(a.name), mission: fr(a.mission), skill: frSkill(a.skill, a.name) }));

/** Les 4 modèles, typographie française appliquée */
const LISTE_MODELES: ModeleProposition[] = MODELES.map((m) => ({ ...m, title: fr(m.title), quand: fr(m.quand), agents: m.agents.map(fr), contenu: fr(m.contenu) }));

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

/** Retrouve un agent par le nom de son fichier ZIP */
export function skillByFile(file: string): Skill | undefined {
  return LISTE.find((a) => agentFile(a.skill) === file)?.skill;
}

export function skillFiles(): string[] {
  return LISTE.map((a) => agentFile(a.skill));
}

export function modeleHref(m: ModeleProposition): string {
  return `${BASE}/modeles/${m.file}`;
}

/** Retrouve un modèle de proposition par le nom de son fichier */
export function modeleByFile(file: string): ModeleProposition | undefined {
  return LISTE_MODELES.find((m) => m.file === file);
}

export function modeleFiles(): string[] {
  return LISTE_MODELES.map((m) => m.file);
}

function groupeTitle(id: GroupeId): string {
  return GROUPES.find((g) => g.id === id)!.title;
}

function lisezMoi(): string {
  const agents = LISTE.map((a) => `- ${a.name} (${groupeTitle(a.groupe)}) : agents/${agentFile(a.skill)}`).join("\n");
  return `# Les missions de conseil dans Claude

3 étapes, 10 agents, 25 ressources. Par Espoir Mwami, Althoce.
La page complète : https://guide-gratuit-pi.vercel.app${BASE}

## Par où commencer

1. Remplissez offre-conseil.md une seule fois : vos missions, vos honoraires, vos signaux. Ajoutez-la à un projet Claude « Conseil », avec une fiche par client.
2. Branchez les agents sur votre logiciel comptable : le connecteur d'Althoce leur donne la balance et le grand livre, en lecture seule (sur rendez-vous). Sans connecteur : déposez les exports de la balance et du grand livre, exercice et exercice précédent.
3. Installez trois agents pour commencer : Opportunités, Rendez-vous et Proposition.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 10 agents

${agents}

Chaque agent livre un fichier propre : Excel pour les calculs, Word pour ce qui se présente au client. Le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Le reste du dossier

- offre-conseil.md : votre offre de conseil, renseignée une seule fois, et la fiche de chaque client
- prompts.md : les 8 prompts
- modeles/ : les 4 modèles de propositions
- workflows.md : les 3 workflows

Démo du connecteur, 30 minutes, gratuite : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

L'IA prépare, l'expert-comptable conseille. Rien ne part sans votre relecture.
`;
}

function promptsMd(): string {
  return `# Les 8 prompts\n\nRemplacez les [crochets], déposez les exports du dossier dans la conversation (ou activez votre connecteur) et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${groupeTitle(p.groupe)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 3 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape.\n\n${WORKFLOWS.map(
    (w) => `## ${w.number}. ${w.title}\n\n${w.steps.map((s, i) => `${i + 1}. ${s.agents.join(", ")} : ${s.text}`).join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 10 agents, l'offre de conseil, les prompts, les modèles et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: `${SLUG}/LISEZ-MOI.md`, data: fr(lisezMoi()) },
    { path: `${SLUG}/offre-conseil.md`, data: fr(OFFRE_CONSEIL) },
    ...LISTE.map((a) => ({ path: `${SLUG}/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: `${SLUG}/prompts.md`, data: fr(promptsMd()) },
    ...LISTE_MODELES.map((m) => ({ path: `${SLUG}/modeles/${m.file}`, data: m.contenu })),
    { path: `${SLUG}/workflows.md`, data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const CONSEIL = {
  slug: SLUG,
  metaTitle: fr("Les missions de conseil dans Claude : 10 agents, 25 ressources"),
  metaDescription: fr(
    "Repérer, produire, vendre : 10 agents à installer dans Claude, branchés sur votre logiciel comptable, pour transformer vos dossiers en missions de conseil facturées. Avec 8 prompts, 4 modèles de propositions, 3 workflows et par où commencer."
  ),
  eyebrow: fr("Ressource gratuite · Missions de conseil"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Vos dossiers, vos missions de conseil : <accent>10 agents dans Claude.</accent>"),
  subtitle: fr(
    "Pour les experts-comptables et les dirigeants de cabinets. 25\u00a0ressources : 10\u00a0agents à installer dans Claude, du repérage à la proposition, 8\u00a0prompts, 4\u00a0modèles de propositions et 3\u00a0workflows. Avec votre offre de conseil, renseignée une seule fois, et le guide pour brancher les agents sur votre logiciel comptable."
  ),
  promises: ["10 agents prêts à installer", "8 prompts, 4 modèles, 3 workflows", "Branchés sur votre logiciel comptable", "Démo du connecteur, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo du connecteur"),
  stats: [
    ["3", "étapes"],
    ["10", "agents"],
    ["25", "ressources"],
  ] as const,

  exemple: {
    title: fr("Un client appelle pour un prêt"),
    text: fr("Le lendemain matin, le dossier de financement est prêt. Vous relisez, vous le présentez, vous facturez la mission."),
  },

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Renseignez votre offre de conseil, une seule fois"),
        text: fr("Vos missions, vos honoraires, les signaux qui déclenchent une proposition et votre façon de présenter. Ajoutez-la à un projet Claude « Conseil », avec une fiche par client : tous les agents l'appliquent."),
      },
      {
        title: fr("Branchez les agents sur votre logiciel comptable"),
        text: fr("Le connecteur d'Althoce leur donne la balance et le grand livre, de l'exercice et du précédent, en lecture seule. Sans connecteur : déposez les exports dans le projet du client."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Opportunités, Rendez-vous et Proposition : les missions à proposer, le rendez-vous préparé, la lettre de mission rédigée. Ajoutez les agents de production à votre rythme."),
      },
    ],
  },

  offre: {
    title: fr("Votre offre de conseil, renseignée une seule fois"),
    text: fr(
      "C'est elle qui évite de tout réexpliquer à chaque client. Les agents y lisent vos missions, vos honoraires, les signaux qui déclenchent une proposition, votre façon de présenter et qui valide quoi. Ils ne proposent que vos missions, et ne reprennent que vos honoraires."
    ),
    steps: [
      fr("Téléchargez l'offre et remplacez les [crochets] : une fois pour le cabinet."),
      fr("Faites une copie de la fiche du client, en fin de fichier, pour chaque client suivi."),
      fr("Dans Claude, créez un projet « Conseil » et ajoutez l'offre et les fiches à ses connaissances."),
    ],
    href: `${BASE}/offre-conseil.md`,
    file: "offre-conseil.md",
    contenu: fr(OFFRE_CONSEIL),
  },

  /** Le guide pour brancher les agents, promis par le post (« branchés sur votre logiciel comptable »), avec le rendez-vous du connecteur */
  connecteur: {
    eyebrow: fr("Votre logiciel comptable"),
    title: fr("Brancher les agents sur votre logiciel comptable"),
    intro: fr(
      "La différence, c'est le point de départ : les vrais chiffres du dossier, pas des copier-coller. Les agents lisent la balance et le grand livre, et comparent avec l'année précédente. Pour la rémunération du dirigeant ou une aide, ils vont lire le BOSS, le BOFiP et les pages officielles."
    ),
    principal: {
      title: fr("Le connecteur entre votre logiciel comptable et Claude"),
      text: fr(
        "Quel que soit votre logiciel comptable, Althoce construit le connecteur qui le relie à Claude. Les agents lisent la balance et le grand livre de chaque client, exercice et exercice précédent, sans export ni copier-coller."
      ),
      points: [
        "Quel que soit votre logiciel comptable, même sans API",
        "En lecture seule : rien n'est modifié dans votre logiciel",
        "La balance et le grand livre, exercice et exercice précédent",
        "Installé par Althoce, sur rendez-vous",
      ].map(fr),
      cta: fr("Voir le connecteur en démo"),
    },
    cas: [
      {
        icon: "scale" as IconName,
        title: fr("BOFiP, BOSS et Légifrance"),
        text: fr("Avec le connecteur Sources officielles d'Althoce, les agents lisent le BOFiP, le BOSS, le Code général des impôts, le Code de la sécurité sociale et la base nationale des aides aux entreprises au moment de la question, et donnent la référence et le lien. Tout est expliqué dans"),
        lien: { label: fr("le guide Claude et les sources officielles"), href: "/g/claude-sources-officielles" },
      },
      {
        icon: "mail" as IconName,
        title: fr("Votre messagerie"),
        text: fr("Avec le connecteur Gmail ou Outlook, les agents Rendez-vous et Proposition préparent l'invitation et le mail qui accompagne la proposition. Ils préparent, ils n'envoient rien."),
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos exports"),
        text: fr("Exportez la balance et le grand livre de l'exercice et de l'exercice précédent (Excel ou CSV), et déposez-les dans le projet du client avec les pièces utiles : liasses fiscales, tableaux d'emprunt, devis du projet. Pour les textes, les agents lisent alors bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr."),
      },
    ],
    compte: {
      title: fr("Avec des données clients : un compte IA professionnel"),
      text: fr(
        "Claude Team ou Enterprise, jamais un compte personnel. Sur ces offres, vos conversations ne servent pas à entraîner les modèles par défaut, et l'addendum de traitement des données d'Anthropic s'applique. Ou La Centrale, la plateforme d'IA souveraine d'Althoce, hébergée en France ou sur vos propres serveurs."
      ),
    },
  },

  agents: {
    title: fr("Les 10 agents, du repérage à la proposition"),
    intro: fr(
      "Chaque agent prépare une étape de la mission : il part des vrais chiffres du dossier, applique votre offre de conseil et vous rend un fichier propre, Excel pour les calculs, Word pour ce qui se présente au client. Vous relisez, vous conseillez."
    ),
    pack: {
      title: fr("Les 25 ressources, en un seul dossier"),
      text: fr("Les 10 fichiers d'agents, l'offre de conseil du cabinet, les 8 prompts, les 4 modèles de propositions et les 3 workflows."),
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
      title: fr("Branchés sur votre logiciel comptable"),
      text: fr("Avec le connecteur d'Althoce, les agents lisent la balance et le grand livre de chaque client, sans export, en lecture seule."),
      lien: fr("Voir le connecteur"),
    },
  },
  groupes: GROUPES.map((g) => ({ ...g, title: fr(g.title), text: fr(g.text) })),
  liste: LISTE,

  demo: {
    eyebrow: fr("Démo en direct · 100 % gratuit"),
    title: fr("Voyez les agents préparer une mission de conseil, branchés sur un logiciel comptable"),
    text: fr("30 minutes en visio, sur un dossier de démonstration : le connecteur lit la balance et le grand livre, les agents repèrent la mission, préparent le dossier et rédigent la proposition. Vous repartez en sachant comment le brancher chez vous. Sans engagement."),
    apports: [
      { icon: "plug" as IconName, title: fr("Le connecteur de votre logiciel"), text: fr("Comment il lit la balance et le grand livre, en lecture seule, même sans API.") },
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Opportunités, Financement, Proposition : ce qu'ils préparent, ce que vous relisez.") },
      { icon: "scale" as IconName, title: fr("Les sources officielles"), text: fr("Le BOSS et le BOFiP lus au moment du calcul, avec la référence.") },
      { icon: "server" as IconName, title: fr("Où tournent les agents"), text: fr("Claude Team ou Enterprise, ou La Centrale, hébergée en France ou chez vous.") },
    ],
    rappelEyebrow: fr("Démo du connecteur"),
    rappelTitle: fr("Les 10 agents, branchés sur votre logiciel comptable"),
    rappelText: fr(
      "Les agents se testent dès aujourd'hui dans Claude, avec vos exports. Branchés sur votre logiciel comptable, ils partent directement des vrais chiffres de chaque dossier : plus d'export, plus de copier-coller."
    ),
    rappelPoints: [
      fr("Quel que soit votre logiciel comptable, même sans API"),
      fr("En lecture seule : rien n'est modifié dans votre logiciel"),
      fr("Le BOSS et le BOFiP lus au moment du calcul"),
      fr("L'IA prépare, l'expert-comptable conseille : rien ne part sans votre relecture"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsTitle: fr("Les 8 prompts, étape par étape"),
  promptsNote: fr("Dans une nouvelle conversation du projet « Conseil » : remplacez les [crochets], déposez les exports du dossier ou activez votre connecteur, puis collez."),

  modeles: LISTE_MODELES,
  modelesTitle: fr("Les 4 modèles de propositions"),
  modelesNote: fr("Les lettres de mission complémentaires que l'agent Proposition remplit avec les chiffres du dossier. Adaptez-les une fois à vos conditions : la mission, ce que chacun fait, le calendrier, les honoraires et le bon pour accord."),

  workflows: WORKFLOWS.map((w) => ({
    ...w,
    title: fr(w.title),
    steps: w.steps.map((s) => ({ agents: s.agents.map(fr), text: fr(s.text) })),
    prompt: fr(w.prompt),
  })),
  workflowsTitle: fr("Les 3 workflows, du dossier à la mission facturée"),
  workflowsNote: fr("Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement dans le projet « Conseil »."),

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les données de vos clients sont confidentielles : Claude Team ou Enterprise, avec l'addendum de traitement des données. Ou La Centrale, hébergée en France ou chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Un connecteur en lecture suffit : les agents ne modifient rien dans votre logiciel comptable.") },
    { icon: "calendar" as IconName, title: fr("La date des données"), text: fr("Chaque agent écrit l'exercice et la date des données qu'il a lues, et la date des textes officiels utilisés.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, l'expert-comptable conseille"), text: fr("Rien ne part sans votre relecture : ni proposition, ni honoraires, ni mail au client.") },
  ],

  sources: [
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Confidentialité Claude : Is my data used for model training?", href: "https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "Légifrance : décret n° 2012-432 du 30 mars 2012, article 151 (lettre de mission)", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046882378" },
    { label: "Légifrance : Code général des impôts, article 200 A", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053546896" },
    { label: "Légifrance : Code général des impôts, article 219", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053542939" },
    { label: "Légifrance : Code de la sécurité sociale, article L. 131-6", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048683707" },
    { label: "BOSS : Bulletin officiel de la sécurité sociale", href: "https://boss.gouv.fr/" },
    { label: "BOFiP : Bulletin officiel des finances publiques", href: "https://bofip.impots.gouv.fr/" },
    { label: "Aides-entreprises.fr : base des aides publiques aux entreprises", href: "https://aides-entreprises.fr/" },
  ],
  verifiedOn: "26/12/2026",
  author: "Espoir Mwami",
};
