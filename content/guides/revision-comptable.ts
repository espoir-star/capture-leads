/**
 * Ressource « La révision d'un dossier dans Claude » (post « Réviser un dossier : 2 jours. Avec 12 agents
 * dans Claude, un par cycle : 2 heures », transmis par Espoir le 23/12/2026, mot clé RÉVISION). Le post
 * promet 30 ressources dans des fichiers prêts à installer (12 agents, 10 prompts, 5 routines, 3 workflows),
 * la méthode du cabinet renseignée une seule fois (seuils, contrôles habituels, modèles de feuilles de
 * travail), le guide pour brancher les agents sur le logiciel comptable et par où commencer.
 *
 * Les 12 agents sont à installer dans Claude : un par cycle (11) et un pour la synthèse. Ils lisent la
 * balance et le grand livre de l'exercice et de l'exercice précédent, et livrent une feuille de travail
 * propre (Excel) ou la note de synthèse (Word). Le rendez-vous : la démo du connecteur qui branche les
 * agents sur le logiciel comptable (agenda des connecteurs). Aucun éditeur de logiciel nommé, jamais
 * « FEC » ni « MCP ».
 *
 * Vérifié le 23/12/2026 (même base que la ressource Service paie du 19/12) :
 * - Compétences Claude : Personnaliser > Compétences, import d'un ZIP, exécution de code activée
 *   (centre d'aide « Using skills in Claude ») ; nom ≤ 64, description ≤ 200.
 * - Tâches programmées : offres payantes ; fréquences horaire, quotidienne, hebdomadaire, jours ouvrés
 *   ou manuelle, pas de fréquence mensuelle (centre d'aide, article 13854387).
 * - Offres Team et Enterprise : contenus non utilisés pour entraîner les modèles par défaut (article
 *   7996868) ; addendum de traitement des données (article 7996862).
 * - BOFiP, BOSS, Code de commerce, Code du travail : les agents lisent la source au moment de la question
 *   (connecteur Sources officielles d'Althoce, ressource /g/claude-sources-officielles, sinon
 *   bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr) ; aucun taux, seuil ni délai légal n'est
 *   écrit dans les agents.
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

export const SLUG = "revision-comptable-claude";
const BASE = `/g/${SLUG}`;

export type GroupeId = "exploitation" | "financement" | "fiscal" | "synthese";

export interface Groupe {
  id: GroupeId;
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

/* ─────────────────────────────── Les cycles, en 4 groupes ─────────────────────────────── */

const GROUPES: Groupe[] = [
  { id: "exploitation", title: "Trésorerie, tiers et stocks", icon: "receipt" },
  { id: "financement", title: "Immobilisations et financement", icon: "landmark" },
  { id: "fiscal", title: "Social, fiscal et résultat", icon: "scale" },
  { id: "synthese", title: "Synthèse", icon: "listChecks" },
];

/* ─────────────────────── Ce que partagent les 12 compétences ─────────────────────── */

const AVANT = `1. Lis la méthode du cabinet (fichier « methode-cabinet » du projet ou de la conversation) : seuil de signification, écarts à expliquer, contrôles habituels du cycle, modèle de feuille de travail, qui valide quoi. Lis aussi la fiche du dossier si elle existe : activité, date de clôture, régimes fiscal et de TVA, particularités. S'il manque une information indispensable, comme le seuil de signification, demande-la.
2. Identifie le dossier et l'exercice (date de clôture). Si un connecteur vers le logiciel comptable est disponible, lis avec lui la balance et le grand livre de l'exercice et de l'exercice précédent. Sinon, travaille sur les exports déposés (balance et grand livre, Excel ou CSV) et sur les pièces fournies.
3. Pour une règle fiscale, sociale ou comptable, lis la source avant de conclure : un connecteur de sources officielles s'il est disponible (BOFiP, BOSS, Légifrance), sinon bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr. Donne la référence et le lien. Si tu ne peux pas lire la source, écris « à vérifier » : ne réponds jamais de mémoire.`;

const LIMITES = `- Tu prépares, le collaborateur justifie et l'expert-comptable valide. Tu n'écris rien dans le logiciel comptable : une écriture de régularisation reste une proposition, et tu n'envoies rien au client.
- N'invente aucun montant, aucune pièce, aucune référence. Une donnée manquante ou illisible est signalée comme telle.
- Indique toujours l'exercice et la date des données utilisées (date de l'export ou de la lecture).
- Sous le seuil de signification de la méthode du cabinet, regroupe les petits écarts sur une ligne, sauf erreur de principe.`;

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
    sous_titre: "[Dossier] · exercice clos le [date]",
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

Les montants sont des nombres (1234.5, sans espace ni symbole), les dates au format AAAA-MM-JJ, les pourcentages en fraction (0.12 pour 12 %). Le nom du fichier reprend le dossier et la date de clôture, sans espace.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, montants au format comptable, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision, la date des données. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

/** La feuille de travail d'un cycle : synthèse, contrôles, points à justifier, écritures proposées, et l'onglet propre au cycle */
function feuille(fichier: string, cycle: string, chiffres: [string, FormatColonne][], propre?: Onglet): Livrable {
  return {
    type: "xlsx",
    fichier: `Revision-${fichier}-[dossier]-AAAA-MM-JJ.xlsx`,
    titre: `Révision : ${cycle}`,
    contenu: "la feuille de travail du cycle, avec les contrôles faits, les points à justifier et les écritures proposées",
    chiffres,
    messages: "Ce qui doit être réglé avant les comptes, en une phrase par point (3 au plus)",
    onglets: [
      ...(propre ? [propre] : []),
      {
        nom: "Contrôles",
        colonnes: [["Contrôle", "texte"], ["Compte", "texte"], ["Exercice", "euros"], ["Exercice précédent", "euros"], ["Écart", "euros"], ["Constat", "texte"], ["Statut", "statut"]],
        notes: "Statut : OK, À justifier ou À régulariser ; le seuil de signification utilisé",
      },
      {
        nom: "Points à justifier",
        colonnes: [["Point", "texte"], ["Compte", "texte"], ["Montant", "euros"], ["Pièce à demander", "texte"], ["Priorité", "statut"]],
        total: ["Montant"],
      },
      {
        nom: "Écritures proposées",
        colonnes: [["Journal", "texte"], ["Compte débité", "texte"], ["Compte crédité", "texte"], ["Montant", "euros"], ["Libellé", "texte"], ["Justification", "texte"]],
        total: ["Montant"],
        notes: "Propositions à valider : rien n'est passé dans le logiciel comptable",
      },
    ],
  };
}

const MAIL_CLIENT = "Bonjour [Prénom],\n\n…\n\nBien cordialement,\n[Signature du cabinet]";

/** Le format de sortie commun aux agents des cycles */
function sortieCycle(propre: string): string {
  return `1. La synthèse : les chiffres clés du cycle et ce qui doit être réglé avant les comptes.
2. ${propre}
3. Les contrôles : Contrôle | Compte | Exercice | Exercice précédent | Écart | Constat | Statut.
4. Les points à justifier : Point | Compte | Montant | Pièce à demander | Priorité (Haute : à régulariser avant les comptes ; Moyenne : à justifier ; Basse : à documenter).
5. Les écritures proposées : Journal | Compte débité | Compte crédité | Montant | Libellé | Justification.`;
}

/** Les fichiers rendus par chacun des 12 agents */
const LIVRABLES: Record<string, Livrable[]> = {
  "revision-tresorerie": [
    feuille("tresorerie", "trésorerie", [["Trésorerie à la clôture", "euros"], ["Écarts de rapprochement", "euros"], ["Suspens anciens", "nombre"]], {
      nom: "Rapprochements",
      colonnes: [["Compte", "texte"], ["Solde comptable", "euros"], ["Solde du relevé", "euros"], ["Écart", "euros"], ["Suspens", "nombre"], ["Statut", "statut"]],
      total: ["Solde comptable", "Solde du relevé", "Écart"],
      notes: "La date de chaque relevé ou attestation bancaire utilisé",
    }),
  ],
  "revision-clients": [
    feuille("clients", "clients", [["Créances clients", "euros"], ["Dont à plus de 90 jours", "euros"], ["Dépréciation proposée", "euros"], ["Factures à établir proposées", "euros"]], {
      nom: "Balance âgée",
      colonnes: [["Client", "texte"], ["Solde", "euros"], ["Non échu", "euros"], ["0 à 30 jours", "euros"], ["31 à 90 jours", "euros"], ["Plus de 90 jours", "euros"], ["Statut", "statut"]],
      total: ["Solde", "Non échu", "0 à 30 jours", "31 à 90 jours", "Plus de 90 jours"],
    }),
  ],
  "revision-fournisseurs": [
    feuille("fournisseurs", "fournisseurs", [["Dettes fournisseurs", "euros"], ["Fournisseurs débiteurs", "euros"], ["Factures non parvenues proposées", "euros"], ["Doublons possibles", "nombre"]], {
      nom: "Charges récurrentes",
      colonnes: [["Fournisseur", "texte"], ["Charge", "texte"], ["Mois manquants", "texte"], ["Montant mensuel habituel", "euros"], ["Facture non parvenue proposée", "euros"], ["Statut", "statut"]],
      total: ["Facture non parvenue proposée"],
    }),
  ],
  "revision-stocks": [
    feuille("stocks", "stocks", [["Stock final", "euros"], ["Stock final de l'exercice précédent", "euros"], ["Taux de marge", "pourcent"], ["Taux de marge de l'exercice précédent", "pourcent"], ["Dépréciation proposée", "euros"]], {
      nom: "Inventaire",
      colonnes: [["Article ou famille", "texte"], ["Quantité", "nombre"], ["Prix unitaire", "euros"], ["Valeur", "euros"], ["Valeur de l'exercice précédent", "euros"], ["Dépréciation proposée", "euros"], ["Statut", "statut"]],
      total: ["Valeur", "Valeur de l'exercice précédent", "Dépréciation proposée"],
    }),
  ],
  "revision-immobilisations": [
    feuille("immobilisations", "immobilisations", [["Acquisitions", "euros"], ["Cessions", "euros"], ["Dotations recalculées", "euros"], ["Écart avec les dotations comptabilisées", "euros"]], {
      nom: "Immobilisations",
      colonnes: [["Immobilisation", "texte"], ["Mise en service", "date"], ["Valeur brute", "euros"], ["Durée (années)", "nombre"], ["Dotation recalculée", "euros"], ["Dotation comptabilisée", "euros"], ["Écart", "euros"], ["Statut", "statut"]],
      total: ["Valeur brute", "Dotation recalculée", "Dotation comptabilisée", "Écart"],
    }),
  ],
  "revision-emprunts": [
    feuille("emprunts", "emprunts et dettes financières", [["Capital restant dû", "euros"], ["Intérêts de l'exercice", "euros"], ["Intérêts courus à comptabiliser", "euros"], ["Comptes courants d'associés", "euros"]], {
      nom: "Emprunts",
      colonnes: [["Emprunt", "texte"], ["Établissement", "texte"], ["Capital restant dû (tableau)", "euros"], ["Solde comptable", "euros"], ["Écart", "euros"], ["Intérêts courus", "euros"], ["À moins d'un an", "euros"], ["Statut", "statut"]],
      total: ["Capital restant dû (tableau)", "Solde comptable", "Écart", "Intérêts courus", "À moins d'un an"],
    }),
  ],
  "revision-capitaux-propres": [
    feuille("capitaux-propres", "capitaux propres", [["Capitaux propres", "euros"], ["Capital social", "euros"], ["Résultat de l'exercice", "euros"], ["Capitaux propres sur capital social", "pourcent"]], {
      nom: "Variation des capitaux propres",
      colonnes: [["Poste", "texte"], ["Ouverture", "euros"], ["Affectation du résultat", "euros"], ["Autres mouvements", "euros"], ["Clôture", "euros"], ["Statut", "statut"]],
      total: ["Ouverture", "Affectation du résultat", "Autres mouvements", "Clôture"],
    }),
  ],
  "revision-social": [
    feuille("social", "social", [["Salaires bruts du journal de paie", "euros"], ["Salaires bruts comptabilisés", "euros"], ["Écart", "euros"], ["Dettes de congés payés proposées", "euros"]], {
      nom: "Paie et comptabilité",
      colonnes: [["Élément", "texte"], ["Journal de paie", "euros"], ["Comptabilité", "euros"], ["Écart", "euros"], ["Statut", "statut"]],
      total: ["Journal de paie", "Comptabilité", "Écart"],
      notes: "Les salariés sont désignés par leur matricule",
    }),
  ],
  "revision-tva": [
    feuille("tva", "TVA", [["Chiffre d'affaires déclaré", "euros"], ["Chiffre d'affaires comptabilisé", "euros"], ["Écart de TVA collectée", "euros"], ["Écart de TVA déductible", "euros"]], {
      nom: "Déclarations",
      colonnes: [["Période", "texte"], ["TVA collectée déclarée", "euros"], ["TVA collectée comptabilisée", "euros"], ["TVA déductible déclarée", "euros"], ["TVA déductible comptabilisée", "euros"], ["Écart", "euros"], ["Statut", "statut"]],
      total: ["TVA collectée déclarée", "TVA collectée comptabilisée", "TVA déductible déclarée", "TVA déductible comptabilisée", "Écart"],
    }),
  ],
  "revision-impots-taxes": [
    feuille("impots-taxes", "impôts et taxes", [["Impôt sur les bénéfices estimé", "euros"], ["Acomptes versés", "euros"], ["Solde à payer ou à recevoir", "euros"], ["Réintégrations probables", "euros"]], {
      nom: "Réintégrations probables",
      colonnes: [["Charge", "texte"], ["Compte", "texte"], ["Montant", "euros"], ["Pourquoi", "texte"], ["Référence", "lien"], ["Statut", "statut"]],
      total: ["Montant"],
    }),
  ],
  "revision-charges-produits": [
    feuille("charges-produits", "charges et produits", [["Résultat de l'exercice", "euros"], ["Résultat de l'exercice précédent", "euros"], ["Charges constatées d'avance proposées", "euros"], ["Comptes d'attente à solder", "euros"]], {
      nom: "Variations",
      colonnes: [["Compte", "texte"], ["Libellé", "texte"], ["Exercice", "euros"], ["Exercice précédent", "euros"], ["Variation", "euros"], ["Variation en %", "pourcent"], ["Explication", "texte"], ["Statut", "statut"]],
      notes: "Seules les variations au-delà du seuil de la méthode du cabinet sont détaillées",
    }),
  ],
  "revision-synthese": [
    {
      type: "docx",
      fichier: "Note-de-synthese-[dossier]-AAAA-MM-JJ.docx",
      titre: "Note de synthèse : [dossier]",
      contenu: "la note de synthèse pour l'expert-comptable, avec la demande de pièces au client",
      pdf: true,
      blocs: [
        { encadre: "**En bref :** le résultat, les points ouverts et les décisions à prendre…" },
        {
          titre: "Les chiffres clés",
          tableau: { colonnes: [["Indicateur", "texte"], ["Exercice", "euros"], ["Exercice précédent", "euros"], ["Variation", "euros"]], lignes: [["…", 0, 0, 0]] },
        },
        {
          titre: "Les points à justifier",
          tableau: { colonnes: [["Cycle", "texte"], ["Point", "texte"], ["Montant", "euros"], ["Qui", "texte"]], lignes: [["…", "…", 0, "…"]] },
        },
        {
          titre: "Les écritures proposées",
          tableau: { colonnes: [["Cycle", "texte"], ["Écriture", "texte"], ["Montant", "euros"], ["Effet sur le résultat", "euros"]], lignes: [["…", "…", 0, 0]] },
        },
        { titre: "Les points de jugement pour l'expert-comptable", puces: ["…"] },
        { saut_de_page: true, titre: "La demande de pièces au client", mail: { a: "[adresse du client]", objet: "Bilan [exercice] : les pièces à nous transmettre", corps: MAIL_CLIENT } },
      ],
    },
    {
      type: "xlsx",
      fichier: "Points-ouverts-[dossier]-AAAA-MM-JJ.xlsx",
      titre: "Révision : points ouverts",
      contenu: "la liste unique des points à justifier et des écritures proposées, cycle par cycle",
      chiffres: [["Cycles révisés", "nombre"], ["Points ouverts", "nombre"], ["Écritures proposées", "nombre"], ["Effet sur le résultat", "euros"]],
      messages: "Ce qui bloque les comptes, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Points ouverts",
          colonnes: [["Cycle", "texte"], ["Point", "texte"], ["Compte", "texte"], ["Montant", "euros"], ["Pièce à demander", "texte"], ["Qui", "texte"], ["Statut", "statut"]],
          total: ["Montant"],
          notes: "Qui : le collaborateur ou le client ; Statut : Ouvert, Demandé ou Justifié",
        },
        {
          nom: "Écritures proposées",
          colonnes: [["Cycle", "texte"], ["Compte débité", "texte"], ["Compte crédité", "texte"], ["Montant", "euros"], ["Libellé", "texte"], ["Effet sur le résultat", "euros"]],
          total: ["Montant", "Effet sur le résultat"],
        },
        { nom: "Cycles", colonnes: [["Cycle", "texte"], ["Feuille de travail", "texte"], ["Points ouverts", "nombre"], ["Statut", "statut"]], notes: "Statut : Révisé, En cours ou Manquant" },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 12 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Trésorerie, tiers et stocks */
  {
    id: "tresorerie",
    name: "Trésorerie",
    groupe: "exploitation",
    mission: "Rapproche chaque compte bancaire de son relevé à la clôture et relève les suspens anciens et les soldes anormaux.",
    skill: {
      name: "revision-tresorerie",
      description:
        "Révise le cycle trésorerie à la clôture (banques, caisse, virements internes) en rapprochant les relevés de la comptabilité, et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle trésorerie",
        "Tu révises le cycle trésorerie d'un dossier à la clôture : tu rapproches chaque compte bancaire de son relevé, tu relèves les suspens et les soldes anormaux, et tu prépares la feuille de travail.",
        `- la balance et le grand livre des comptes 50 à 58, de l'exercice et de l'exercice précédent ;
- les relevés bancaires ou les attestations bancaires à la date de clôture ;
- les états de rapprochement bancaire, s'ils existent ;
- le délai au-delà duquel un suspens est ancien (méthode du cabinet).`,
        `1. Liste les comptes de trésorerie de la balance avec leur solde à la clôture et à la clôture précédente.
2. Pour chaque compte bancaire, rapproche le solde comptable du solde du relevé à la date de clôture. Reprends l'état de rapprochement s'il existe et liste les suspens : date, montant, libellé, ancienneté.
3. Signale les suspens anciens (au-delà du délai de la méthode du cabinet) : ils cachent souvent une écriture manquante ou mal imputée.
4. Vérifie la caisse : un solde créditeur, même un seul jour dans le grand livre, est une anomalie.
5. Vérifie que les virements internes sont soldés à la clôture.
6. Un compte bancaire créditeur à la clôture est un concours bancaire : signale-le pour son classement au passif.
7. Classe chaque point : Haute (à régulariser avant les comptes), Moyenne (à justifier), Basse (à documenter).`,
        sortieCycle("Les rapprochements : Compte | Solde comptable | Solde du relevé | Écart | Suspens | Statut."),
        `- Un écart de rapprochement sans relevé reste « à justifier » : ne le solde jamais par une écriture d'attente.`
      ),
    },
  },
  {
    id: "clients",
    name: "Clients",
    groupe: "exploitation",
    mission: "Relève les créances douteuses, les clients créditeurs et les factures à établir, avec la balance âgée.",
    skill: {
      name: "revision-clients",
      description:
        "Révise le cycle clients à la clôture (balance âgée, créances douteuses, clients créditeurs, factures et avoirs à établir) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle clients",
        "Tu révises le cycle clients d'un dossier à la clôture : tu établis la balance âgée, tu relèves les créances douteuses, les clients créditeurs et les factures à établir, et tu prépares la feuille de travail.",
        `- la balance et le grand livre des comptes clients (411 à 419, 491) et des ventes (70), de l'exercice et de l'exercice précédent ;
- la balance âgée du logiciel, si elle existe ;
- les ventes et les règlements des premières semaines de l'exercice suivant ;
- les contrats, bons de livraison ou temps passés utiles à la coupure ;
- l'ancienneté au-delà de laquelle une créance est examinée (méthode du cabinet).`,
        `1. Rapproche le total des comptes clients individuels du solde du compte collectif à la clôture.
2. Établis la balance âgée : pour chaque client, le solde, la part non échue, de 0 à 30 jours, de 31 à 90 jours et au-delà.
3. Relève les créances douteuses : anciennes, contestées, réglées en partie, ou client en procédure collective (si un connecteur de sources officielles est disponible, vérifie les annonces de procédures collectives). Propose leur passage en créances douteuses et une dépréciation sur le montant hors taxes, avec sa base.
4. Repère les clients créditeurs (avoirs non imputés, doubles règlements, acomptes) : à reclasser ou à justifier.
5. Factures à établir : à partir des livraisons et des prestations faites avant la clôture et facturées après, propose les factures à établir. Fais de même pour les avoirs à établir.
6. Compare le chiffre d'affaires mois par mois avec l'exercice précédent et signale les mois atypiques.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("La balance âgée : Client | Solde | Non échu | 0 à 30 jours | 31 à 90 jours | Plus de 90 jours | Statut."),
        `- Une dépréciation est une proposition argumentée : le niveau retenu reste une décision de l'expert-comptable.`
      ),
    },
  },
  {
    id: "fournisseurs",
    name: "Fournisseurs",
    groupe: "exploitation",
    mission: "Repère les soldes anormaux, les doublons et les factures non parvenues, charge récurrente par charge récurrente.",
    skill: {
      name: "revision-fournisseurs",
      description:
        "Révise le cycle fournisseurs à la clôture (soldes anormaux, factures non parvenues, avoirs à recevoir, doublons) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle fournisseurs",
        "Tu révises le cycle fournisseurs d'un dossier à la clôture : tu repères les soldes anormaux, les doublons et les factures non parvenues, et tu prépares la feuille de travail.",
        `- la balance et le grand livre des comptes fournisseurs (401 à 409) et des achats et charges externes (60 à 62), de l'exercice et de l'exercice précédent ;
- les factures reçues dans les premières semaines de l'exercice suivant ;
- les contrats des charges récurrentes (loyer, énergie, télécoms, honoraires, abonnements, sous-traitance).`,
        `1. Rapproche le total des comptes fournisseurs individuels du solde du compte collectif à la clôture.
2. Repère les fournisseurs débiteurs (avoirs non imputés, acomptes, doubles paiements) : à reclasser ou à justifier.
3. Factures non parvenues : pour chaque charge récurrente, vérifie que chaque mois de l'exercice est comptabilisé. Un mois manquant avant la clôture est une facture non parvenue probable. Lis aussi les factures reçues après la clôture qui portent sur l'exercice.
4. Avoirs à recevoir : remises de fin d'année, ristournes et litiges connus.
5. Doublons : même fournisseur et même montant à des dates proches, ou même numéro de facture.
6. Soldes anciens non réglés : litige, facture contestée ou erreur d'imputation ?
7. Compare les achats et les charges externes mois par mois avec l'exercice précédent.
8. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les charges récurrentes : Fournisseur | Charge | Mois manquants | Montant mensuel habituel | Facture non parvenue proposée | Statut."),
        `- Une facture non parvenue se chiffre sur une base connue (contrat, facture précédente) : sans base, le point reste « à justifier ».`
      ),
    },
  },
  {
    id: "stocks",
    name: "Stocks",
    groupe: "exploitation",
    mission: "Rapproche l'inventaire de la comptabilité, vérifie la variation de stock et la marge, et propose les dépréciations.",
    skill: {
      name: "revision-stocks",
      description:
        "Révise le cycle stocks à la clôture (inventaire, variation de stock, valorisation, dépréciations, marge) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle stocks",
        "Tu révises le cycle stocks d'un dossier à la clôture : tu rapproches l'inventaire de la comptabilité, tu vérifies la variation de stock et la marge, et tu proposes les dépréciations.",
        `- l'état d'inventaire à la date de clôture (quantités, prix unitaires, valeurs) et celui de l'exercice précédent ;
- la balance et le grand livre des comptes de stocks (31 à 37, 39) et de variation de stock (603, 713) ;
- la méthode de valorisation du dossier (fiche du dossier).`,
        `1. Rapproche le stock final de la balance de l'état d'inventaire. Le stock initial doit être égal au stock final de l'exercice précédent.
2. Vérifie l'écriture de variation de stock : le stock initial sorti, le stock final entré.
3. Valorisation : coût d'achat ou de production, avec la même méthode d'un exercice à l'autre. Signale les prix unitaires qui changent fortement.
4. Dépréciation : articles sans mouvement depuis longtemps, abîmés ou vendus sous leur coût. Propose la dépréciation avec sa base.
5. Compare le taux de marge brute avec l'exercice précédent : un écart fort peut venir d'une erreur d'inventaire ou de coupure.
6. Coupure : les achats reçus avant la clôture sont dans le stock et en charges, les ventes livrées sont sorties du stock.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("L'inventaire : Article ou famille | Quantité | Prix unitaire | Valeur | Valeur de l'exercice précédent | Dépréciation proposée | Statut."),
        `- Sans état d'inventaire daté, le stock final reste « à justifier » : ne le reconstitue jamais à partir de la marge.`
      ),
    },
  },

  /* Immobilisations et financement */
  {
    id: "immobilisations",
    name: "Immobilisations",
    groupe: "financement",
    mission: "Recalcule les amortissements, contrôle les entrées et les sorties, et repère les achats passés en charges à immobiliser.",
    skill: {
      name: "revision-immobilisations",
      description:
        "Révise le cycle immobilisations à la clôture (acquisitions, cessions, amortissements recalculés, charges à immobiliser) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle immobilisations",
        "Tu révises le cycle immobilisations d'un dossier à la clôture : tu recalcules les amortissements, tu contrôles les acquisitions et les cessions, et tu repères les charges à immobiliser.",
        `- le tableau des immobilisations et des amortissements ;
- la balance et le grand livre des comptes 20 à 29, des dotations (681, 687) et des cessions (675, 775) ;
- les factures d'acquisition et les actes de cession de l'exercice ;
- le seuil d'immobilisation et les durées d'amortissement du cabinet (méthode du cabinet).`,
        `1. Rapproche le tableau des immobilisations et des amortissements des comptes de la balance.
2. Acquisitions de l'exercice : chaque entrée a sa facture, sa date de mise en service et sa durée d'amortissement.
3. Charges à immobiliser : dans les comptes de charges (petit équipement, entretien et réparations, logiciels), relève les factures au-delà du seuil d'immobilisation du cabinet. Pour la tolérance fiscale des petits matériels, lis le BOFiP et donne la référence.
4. Cessions et mises au rebut : sortie de l'actif, amortissements soldés, prix de cession en produit, plus ou moins-value.
5. Recalcule les dotations de l'exercice et compare-les aux dotations comptabilisées, amortissements dérogatoires compris.
6. Immobilisations en cours à mettre en service, et biens entièrement amortis encore utilisés ou à sortir.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les immobilisations : Immobilisation | Mise en service | Valeur brute | Durée (années) | Dotation recalculée | Dotation comptabilisée | Écart | Statut."),
        `- Une durée d'amortissement vient du tableau, de la méthode du cabinet ou de l'usage du bien : jamais de durée inventée.`
      ),
    },
  },
  {
    id: "emprunts",
    name: "Emprunts",
    groupe: "financement",
    mission: "Rapproche chaque emprunt de son tableau d'amortissement, calcule les intérêts courus et vérifie les comptes courants d'associés.",
    skill: {
      name: "revision-emprunts",
      description:
        "Révise les emprunts et dettes financières à la clôture (capital restant dû, intérêts courus, échéances, comptes courants d'associés) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision des emprunts et dettes financières",
        "Tu révises les emprunts et les dettes financières d'un dossier à la clôture : tu rapproches chaque emprunt de son tableau d'amortissement, tu calcules les intérêts courus et tu vérifies les comptes courants d'associés.",
        `- les tableaux d'amortissement des emprunts et les contrats de l'exercice ;
- la balance et le grand livre des comptes 16, 455 et 661 ;
- les conventions de comptes courants d'associés, si elles existent.`,
        `1. Pour chaque emprunt, rapproche le capital restant dû à la clôture du tableau d'amortissement et du solde comptable.
2. Vérifie les intérêts de l'exercice avec le tableau d'amortissement, et calcule les intérêts courus non échus à la clôture.
3. Nouveaux emprunts : contrat, montant débloqué, frais de dossier. Emprunts remboursés par anticipation : indemnités.
4. Ventile le capital restant dû entre moins d'un an, un à cinq ans et plus de cinq ans, pour l'annexe.
5. Comptes courants d'associés : solde, convention, intérêts versés. Pour le taux maximal des intérêts déductibles, lis la source officielle de l'exercice et donne la référence.
6. Crédit-bail : les redevances sont en charges et les engagements sont à mentionner en annexe.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les emprunts : Emprunt | Établissement | Capital restant dû (tableau) | Solde comptable | Écart | Intérêts courus | À moins d'un an | Statut."),
        `- Jamais de taux d'intérêt ni de taux maximal de mémoire : le tableau d'amortissement ou la source officielle.`
      ),
    },
  },
  {
    id: "capitaux-propres",
    name: "Capitaux propres",
    groupe: "financement",
    mission: "Vérifie l'affectation du résultat, les réserves et les subventions, et signale des capitaux propres inférieurs à la moitié du capital.",
    skill: {
      name: "revision-capitaux-propres",
      description:
        "Révise les capitaux propres à la clôture (affectation du résultat, réserves, subventions, provisions réglementées, capitaux propres sous la moitié du capital) et prépare la feuille de travail.",
      body: body(
        "Révision des capitaux propres",
        "Tu révises les capitaux propres d'un dossier à la clôture : tu vérifies l'affectation du résultat, les réserves, les subventions et les provisions réglementées, et tu signales les situations qui demandent une décision des associés.",
        `- la balance et le grand livre des comptes 10 à 14 et 457, de l'exercice et de l'exercice précédent ;
- le procès-verbal de l'assemblée qui a approuvé les comptes de l'exercice précédent ;
- les actes de l'exercice (augmentation ou réduction de capital) et les conventions de subvention.`,
        `1. Vérifie que l'affectation du résultat de l'exercice précédent est passée comme l'a décidé l'assemblée : réserves, report à nouveau, dividendes.
2. Réserve légale : vérifie la dotation avec le Code de commerce, et donne l'article.
3. Mouvements de capital de l'exercice : chacun a son acte.
4. Subventions d'investissement : la quote-part virée au résultat suit l'amortissement du bien financé.
5. Provisions réglementées : amortissements dérogatoires dotés ou repris, en cohérence avec l'agent Immobilisations.
6. Capitaux propres inférieurs à la moitié du capital social : signale-le, lis dans le Code de commerce les obligations et les délais pour la forme de la société, et donne l'article.
7. Entreprise individuelle : compte de l'exploitant, apports et prélèvements de l'exercice.
8. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("La variation des capitaux propres : Poste | Ouverture | Affectation du résultat | Autres mouvements | Clôture | Statut."),
        `- Une affectation ou une distribution se lit dans le procès-verbal : sans procès-verbal, le point reste « à justifier ».`
      ),
    },
  },

  /* Social, fiscal et résultat */
  {
    id: "social",
    name: "Social",
    groupe: "fiscal",
    mission: "Rapproche la paie et la comptabilité, congés payés compris, et vérifie les dettes sociales à la clôture.",
    skill: {
      name: "revision-social",
      description:
        "Révise le cycle social à la clôture (paie face à la comptabilité, charges sociales, congés payés, primes à payer) et prépare la feuille de travail et les points à justifier.",
      body: body(
        "Révision du cycle social",
        "Tu révises le cycle social d'un dossier à la clôture : tu rapproches la paie et la comptabilité, tu recalcules les dettes de congés payés et tu vérifies les dettes sociales.",
        `- le journal de paie annuel (ou le cumul des bulletins), salariés désignés par leur matricule ;
- la balance et le grand livre des comptes 421 à 438 et 641 à 648 ;
- les déclarations sociales et les paiements aux organismes ;
- l'état des congés acquis et non pris à la clôture.`,
        `1. Rapproche le journal de paie des comptes de charges de personnel : salaires bruts, charges patronales.
2. Rapproche les cotisations comptabilisées des déclarations sociales et des paiements. À la clôture, les dettes envers les organismes correspondent aux cotisations restant dues.
3. Dettes de congés payés : recalcule-les à partir de l'état des congés acquis et non pris à la clôture, charges sociales comprises, et compare-les au montant comptabilisé.
4. Primes, heures et indemnités versées après la clôture qui se rattachent à l'exercice : charges à payer.
5. Les rémunérations dues correspondent aux salaires nets non encore payés, et le prélèvement à la source au dernier montant à reverser.
6. Pour une règle sociale, lis le BOSS ou le Code du travail et donne la référence.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("La paie face à la comptabilité : Élément | Journal de paie | Comptabilité | Écart | Statut."),
        `- Désigne les salariés par leur matricule. Ne recopie jamais un numéro de sécurité sociale, un IBAN ni une donnée de santé.`
      ),
    },
  },
  {
    id: "tva",
    name: "TVA",
    groupe: "fiscal",
    mission: "Rapproche les déclarations de TVA et la comptabilité, période par période, et explique chaque écart.",
    skill: {
      name: "revision-tva",
      description:
        "Révise la TVA de l'exercice en rapprochant les déclarations de la comptabilité (TVA collectée, TVA déductible, chiffre d'affaires, crédits) et prépare la feuille de travail et les écarts.",
      body: body(
        "Révision de la TVA",
        "Tu révises la TVA d'un dossier sur l'exercice : tu rapproches chaque déclaration de la comptabilité, tu contrôles la cohérence avec le chiffre d'affaires et tu expliques chaque écart.",
        `- les déclarations de TVA de l'exercice ;
- la balance et le grand livre des comptes de TVA (445) et des ventes (70) ;
- le régime de TVA du dossier, les taux de ses ventes et l'option sur les débits ou les encaissements (fiche du dossier).`,
        `1. Pour chaque déclaration de l'exercice, rapproche la TVA collectée et la TVA déductible déclarées des comptes de TVA de la même période. Note les écarts.
2. Compare le chiffre d'affaires comptabilisé et le chiffre d'affaires déclaré sur l'exercice, puis la TVA collectée calculée par taux et la TVA collectée comptabilisée.
3. Soldes à la clôture : la TVA à décaisser correspond à la dernière déclaration, un crédit de TVA à la déclaration ou au remboursement demandé.
4. TVA sur les encaissements : la TVA collectée en attente correspond aux créances non encore encaissées.
5. TVA déductible : repère les dépenses exclues du droit à déduction (véhicules de tourisme, cadeaux, dépenses de logement…). Pour chaque règle, lis le BOFiP et donne la référence.
6. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les déclarations : Période | TVA collectée déclarée | TVA collectée comptabilisée | TVA déductible déclarée | TVA déductible comptabilisée | Écart | Statut."),
        `- Jamais de taux, de plafond ni de règle de déduction de mémoire : le BOFiP, avec la référence.`
      ),
    },
  },
  {
    id: "impots-taxes",
    name: "Impôts et taxes",
    groupe: "fiscal",
    mission: "Rapproche l'impôt et ses acomptes, vérifie les taxes du dossier et liste les charges à réintégrer, avec le BOFiP.",
    skill: {
      name: "revision-impots-taxes",
      description:
        "Révise les impôts et taxes à la clôture (impôt sur les bénéfices et acomptes, taxes du dossier, charges à réintégrer) avec le BOFiP, et prépare la feuille de travail.",
      body: body(
        "Révision des impôts et taxes",
        "Tu révises les impôts et taxes d'un dossier à la clôture : tu rapproches l'impôt sur les bénéfices de ses acomptes, tu vérifies les taxes du dossier et tu listes les charges à réintégrer.",
        `- la balance et le grand livre des comptes d'impôts et taxes (63, 695) et de l'État (44), de l'exercice et de l'exercice précédent ;
- les avis d'imposition et les relevés d'acomptes de l'exercice ;
- le régime fiscal du dossier (fiche du dossier).`,
        `1. Liste les impôts et taxes de l'exercice et compare-les à l'exercice précédent : une taxe qui apparaît ou disparaît est à expliquer.
2. Impôt sur les bénéfices : rapproche les acomptes versés du calcul de l'impôt de l'exercice, et donne le solde à payer ou la créance. Lis les taux et les seuils de l'exercice dans le BOFiP.
3. Taxes du dossier (CFE et autres) : avis reçus, montants comptabilisés, charges à payer.
4. Charges à réintégrer probables : amendes et pénalités, dépenses somptuaires, intérêts excédentaires de comptes courants, taxes non déductibles. Liste-les avec le compte, le montant et la référence du BOFiP.
5. Crédits et réductions d'impôt que la comptabilité laisse voir (mécénat, recherche…) : signale-les, sans conclure.
6. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les réintégrations probables : Charge | Compte | Montant | Pourquoi | Référence | Statut."),
        `- Jamais de taux, de seuil ni de règle fiscale de mémoire : le BOFiP, avec la référence et le lien.`
      ),
    },
  },
  {
    id: "charges-produits",
    name: "Charges et produits",
    groupe: "fiscal",
    mission: "Explique les variations face à l'exercice précédent, calcule les charges et produits constatés d'avance et solde les comptes d'attente.",
    skill: {
      name: "revision-charges-produits",
      description:
        "Révise les charges et les produits à la clôture (variations face à l'exercice précédent, charges et produits constatés d'avance, comptes d'attente) et prépare la feuille de travail.",
      body: body(
        "Révision des charges et des produits",
        "Tu révises les charges et les produits d'un dossier à la clôture : tu expliques les variations face à l'exercice précédent, tu calcules les charges et produits constatés d'avance et tu soldes les comptes d'attente.",
        `- la balance et le grand livre des comptes 6 et 7, de l'exercice et de l'exercice précédent ;
- les comptes d'attente (471 à 475) ;
- les contrats payés ou facturés d'avance (loyers, assurances, abonnements, maintenance) ;
- l'écart à expliquer d'un exercice sur l'autre (méthode du cabinet).`,
        `1. Compare chaque compte de charges et de produits à l'exercice précédent. Explique chaque variation au-delà du seuil de la méthode du cabinet, en montant et en pourcentage.
2. Charges constatées d'avance : loyers, assurances, abonnements et contrats payés pour une période qui déborde sur l'exercice suivant. Calcule-les au prorata.
3. Produits constatés d'avance : ventes facturées pour une prestation de l'exercice suivant.
4. Comptes d'attente : ils doivent être soldés à la clôture. Pour chaque montant, propose l'imputation ou la pièce à demander.
5. Charges et produits exceptionnels : nature, pièce et classement.
6. Calcule les soldes intermédiaires de gestion de l'exercice et de l'exercice précédent : marge, valeur ajoutée, excédent brut d'exploitation, résultat.
7. Classe chaque point : Haute, Moyenne ou Basse.`,
        sortieCycle("Les variations : Compte | Libellé | Exercice | Exercice précédent | Variation | Variation en % | Explication | Statut."),
        `- Une explication de variation vient d'une pièce, d'une écriture ou du client : sinon, elle reste une question à poser.`
      ),
    },
  },

  /* Synthèse */
  {
    id: "synthese",
    name: "Synthèse",
    groupe: "synthese",
    mission: "Rassemble les 11 cycles, liste les points à justifier et prépare la note pour l'expert-comptable et la demande de pièces au client.",
    skill: {
      name: "revision-synthese",
      description:
        "Rassemble les feuilles de travail des cycles d'un dossier, liste les points à justifier et les écritures proposées, et prépare la note de synthèse pour l'expert-comptable.",
      body: body(
        "Synthèse de la révision d'un dossier",
        "Tu rassembles la révision d'un dossier : tu fais la liste unique des points à justifier et des écritures proposées, tu prépares la note de synthèse pour l'expert-comptable et la demande de pièces au client.",
        `- les feuilles de travail des 11 cycles du dossier (fichiers « Revision-… ») ;
- la balance de l'exercice et de l'exercice précédent ;
- le plan et la longueur de la note de synthèse (méthode du cabinet).`,
        `1. Rassemble les feuilles de travail des 11 cycles : trésorerie, clients, fournisseurs, stocks, immobilisations, emprunts, capitaux propres, social, TVA, impôts et taxes, charges et produits. Liste les cycles qui manquent.
2. Fais la liste unique des points à justifier : cycle, point, compte, montant, pièce à demander, qui (le collaborateur ou le client), statut.
3. Fais la liste des écritures proposées et calcule leur effet sur le résultat et sur les capitaux propres.
4. Compare les chiffres clés à l'exercice précédent : chiffre d'affaires, marge, excédent brut d'exploitation, résultat, capitaux propres, trésorerie, dettes financières.
5. Rédige la note de synthèse pour l'expert-comptable, au plan de la méthode du cabinet : en bref, chiffres clés, points à justifier, écritures proposées, points de jugement (dépréciations, provisions, risques), questions au client.
6. Prépare la demande de pièces au client : une liste courte, groupée par thème, avec la date souhaitée.`,
        `1. La note de synthèse pour l'expert-comptable.
2. Les points ouverts : Cycle | Point | Compte | Montant | Pièce à demander | Qui | Statut.
3. Les écritures proposées : Cycle | Compte débité | Compte crédité | Montant | Libellé | Effet sur le résultat.
4. Le brouillon de la demande de pièces au client.`,
        `- Les points de jugement (niveau d'une dépréciation, d'une provision, continuité d'exploitation) sont présentés avec leurs éléments : c'est l'expert-comptable qui conclut.`
      ),
    },
  },
];

/* ─────────────────────────────── Les 10 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    groupe: "exploitation",
    title: "Le rapprochement bancaire à la clôture",
    prompt: `Voici le grand livre du compte [512] du dossier [nom du client] et le relevé bancaire au [date de clôture]. Rapproche le solde comptable du solde du relevé et liste les suspens : date, montant, libellé, ancienneté. Les suspens de plus de [2] mois en premier, avec l'écriture qui manque probablement.`,
  },
  {
    number: "02",
    groupe: "exploitation",
    title: "La balance âgée et les créances douteuses",
    prompt: `Voici le grand livre des comptes clients du dossier [nom du client] au [date de clôture] et les règlements reçus depuis. Établis la balance âgée (non échu, 0 à 30 jours, 31 à 90 jours, au-delà), puis liste les créances à examiner : anciennes, contestées, réglées en partie. Pour chacune, la dépréciation à envisager sur le montant hors taxes et la question à poser au client.`,
  },
  {
    number: "03",
    groupe: "exploitation",
    title: "Les factures non parvenues, mois par mois",
    prompt: `Voici le grand livre des comptes 60 à 62 du dossier [nom du client] pour l'exercice clos le [date] et les factures reçues depuis la clôture. Pour chaque charge récurrente (loyer, énergie, télécoms, honoraires, abonnements), fais un tableau mois par mois et repère les mois manquants. Propose les factures non parvenues, avec leur base de calcul.`,
  },
  {
    number: "04",
    groupe: "financement",
    title: "Les achats passés en charges à immobiliser",
    prompt: `Voici le grand livre des comptes 606, 615 et 651 du dossier [nom du client] pour l'exercice clos le [date]. Liste les factures au-delà de [500] euros hors taxes qui pourraient être des immobilisations : ce qui a été acheté, le montant, la durée d'utilisation probable. Lis le BOFiP sur la tolérance des petits matériels et donne la référence.`,
  },
  {
    number: "05",
    groupe: "financement",
    title: "Le tableau d'emprunt face à la balance",
    prompt: `Voici le tableau d'amortissement de l'emprunt [nom] et le grand livre des comptes 164 et 661 du dossier [nom du client] pour l'exercice clos le [date]. Vérifie le capital restant dû à la clôture et les intérêts de l'exercice, calcule les intérêts courus non échus et ventile le capital restant dû à moins d'un an, d'un à cinq ans et à plus de cinq ans. Propose les écritures.`,
  },
  {
    number: "06",
    groupe: "fiscal",
    title: "La paie face à la comptabilité",
    prompt: `Voici le journal de paie annuel du dossier [nom du client] (salariés désignés par leur matricule) et le grand livre des comptes 421 à 438 et 641 à 648 de l'exercice clos le [date]. Rapproche les salaires bruts, les charges patronales et les dettes sociales à la clôture. Un tableau des écarts, avec l'explication la plus probable de chacun.`,
  },
  {
    number: "07",
    groupe: "fiscal",
    title: "La TVA déclarée face à la TVA comptabilisée",
    prompt: `Voici les déclarations de TVA de l'exercice clos le [date] du dossier [nom du client] et le grand livre des comptes 445 et 70. Période par période, rapproche la TVA collectée et la TVA déductible déclarées de la comptabilité, puis le chiffre d'affaires déclaré du chiffre d'affaires comptabilisé. Un tableau des écarts, avec l'explication probable et la régularisation à prévoir.`,
  },
  {
    number: "08",
    groupe: "fiscal",
    title: "Une question fiscale, avec le BOFiP",
    prompt: `Question sur le dossier [nom du client], régime [IS ou IR], exercice clos le [date] : [la question]. Lis le BOFiP et le Code général des impôts, avec le connecteur de sources officielles ou sur bofip.impots.gouv.fr et legifrance.gouv.fr. Donne la réponse courte, les références et les liens, et ce qu'il faut vérifier dans le dossier avant de conclure.`,
  },
  {
    number: "09",
    groupe: "fiscal",
    title: "Les variations de charges et de produits",
    prompt: `Voici la balance de l'exercice clos le [date] et celle de l'exercice précédent du dossier [nom du client]. Pour chaque compte de charges et de produits qui varie de plus de [10] % et de plus de [1 000] euros, donne la variation et l'explication la plus probable. Liste à part les variations sans explication : ce sont les questions à poser au client.`,
  },
  {
    number: "10",
    groupe: "synthese",
    title: "La demande de pièces au client",
    prompt: `Voici la liste des points ouverts de la révision du dossier [nom du client] pour l'exercice clos le [date]. Rédige le mail de demande de pièces : une liste courte, groupée par thème (banque, clients, fournisseurs, immobilisations, social), avec la pièce attendue pour chaque point et la date souhaitée du [date]. Ton : [vouvoiement, direct et chaleureux]. 150 mots au plus, hors liste.`,
  },
];

/* ─────────────────────────────── Les 5 routines ─────────────────────────────── */

const ROUTINES: Routine[] = [
  {
    number: "01",
    title: "Les dossiers à réviser, chaque lundi",
    agents: ["Trésorerie", "Clients", "Fournisseurs"],
    quand: "Chaque lundi à 7 h 30, pendant la saison des bilans",
    frequence: "Chaque semaine",
    prompt: `Pour [la liste des dossiers de la semaine], lis avec le connecteur [nom de votre logiciel comptable] (ou dans [dossier des exports]) la balance et le grand livre de l'exercice et de l'exercice précédent. Dossier par dossier : compétence revision-tresorerie, puis revision-clients, puis revision-fournisseurs. Termine par la liste des pièces à demander, dossier par dossier. N'écris rien dans le logiciel comptable et n'envoie rien.`,
  },
  {
    number: "02",
    title: "Les pièces reçues des clients, chaque matin",
    agents: ["Synthèse"],
    quand: "Chaque jour ouvré à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Lis les mails reçus des clients depuis hier avec le connecteur [Gmail ou Outlook], et les fichiers déposés dans [dossier partagé]. Pour chaque dossier en révision, rapproche les pièces reçues des points ouverts (compétence revision-synthese) et mets la liste à jour. Termine par les points encore ouverts depuis plus de [7] jours. Ne réponds à aucun mail.`,
  },
  {
    number: "03",
    title: "La TVA du mois, avant le bilan",
    agents: ["TVA"],
    quand: "Le lendemain de l'échéance de TVA, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le lendemain de l'échéance de TVA indiquée dans la fiche du dossier, réponds seulement « Pas de contrôle de TVA aujourd'hui » et arrête-toi. Sinon : pour [la liste des dossiers], compétence revision-tva sur la dernière déclaration et la période comptable correspondante. Commence par les écarts à régulariser. Ne dépose rien et ne modifie rien.`,
  },
  {
    number: "04",
    title: "Le point des révisions, chaque vendredi",
    agents: ["Synthèse"],
    quand: "Chaque vendredi à 16 h",
    frequence: "Chaque semaine",
    prompt: `Pour [la liste des dossiers en révision], compétence revision-synthese sur les feuilles de travail de la semaine. Un tableau : dossier, cycles révisés, cycles manquants, points ouverts, pièces attendues du client, prochaine étape. Les dossiers en retard sur leur date de dépôt en premier.`,
  },
  {
    number: "05",
    title: "Ce qui a changé au BOFiP et au BOSS",
    agents: ["TVA", "Impôts et taxes", "Social"],
    quand: "Chaque lundi à 7 h",
    frequence: "Chaque semaine",
    prompt: `Avec le connecteur de sources officielles (sinon bofip.impots.gouv.fr et boss.gouv.fr), liste ce qui a changé depuis lundi dernier au BOFiP et au BOSS qui touche la révision et les comptes annuels : TVA, impôt sur les bénéfices, taxes, charges sociales. Pour chaque nouveauté : ce qui change en 2 lignes, la référence et le lien, et les compétences concernées (revision-tva, revision-impots-taxes, revision-social). Rien d'autre.`,
  },
];

/* ─────────────────────────────── Les 3 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    title: "La révision complète d'un dossier",
    steps: [
      { agents: ["Trésorerie", "Clients", "Fournisseurs", "Stocks"], text: "La trésorerie, les tiers et les stocks sont révisés." },
      { agents: ["Immobilisations", "Emprunts", "Capitaux propres"], text: "Le haut de bilan est révisé : immobilisations, emprunts, capitaux propres." },
      { agents: ["Social", "TVA", "Impôts et taxes", "Charges et produits"], text: "Le social, le fiscal et le résultat sont révisés." },
      { agents: ["Synthèse"], text: "Les points à justifier sont listés et la note de synthèse est prête." },
    ],
    prompt: `Lance la révision du dossier [nom du client] pour l'exercice clos le [date]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétences revision-tresorerie, revision-clients, revision-fournisseurs et revision-stocks.
2. Compétences revision-immobilisations, revision-emprunts et revision-capitaux-propres.
3. Compétences revision-social, revision-tva, revision-impots-taxes et revision-charges-produits.
4. Compétence revision-synthese.
N'écris rien dans le logiciel comptable et n'envoie rien au client : les écritures proposées et la demande de pièces sont à valider.`,
  },
  {
    number: "02",
    title: "Les tiers et la trésorerie à la clôture",
    steps: [
      { agents: ["Trésorerie"], text: "Les comptes bancaires sont rapprochés, les suspens listés." },
      { agents: ["Clients"], text: "La balance âgée est faite, les créances douteuses et les factures à établir relevées." },
      { agents: ["Fournisseurs"], text: "Les factures non parvenues et les soldes anormaux sont relevés." },
      { agents: ["Synthèse"], text: "La demande de pièces au client est prête." },
    ],
    prompt: `Lance la revue des tiers et de la trésorerie du dossier [nom du client] au [date de clôture]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence revision-tresorerie.
2. Compétence revision-clients.
3. Compétence revision-fournisseurs.
4. Compétence revision-synthese, seulement pour la demande de pièces au client.
Je relis et j'envoie la demande de pièces moi-même.`,
  },
  {
    number: "03",
    title: "Le social et le fiscal avant la liasse",
    steps: [
      { agents: ["Social"], text: "La paie est rapprochée de la comptabilité, congés payés compris." },
      { agents: ["TVA"], text: "Les déclarations de TVA sont rapprochées de la comptabilité." },
      { agents: ["Impôts et taxes"], text: "L'impôt, les taxes et les charges à réintégrer sont vérifiés." },
      { agents: ["Charges et produits"], text: "Les variations sont expliquées, les comptes d'attente soldés." },
      { agents: ["Synthèse"], text: "Les points pour l'expert-comptable sont rassemblés." },
    ],
    prompt: `Lance la revue sociale et fiscale du dossier [nom du client] pour l'exercice clos le [date]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence revision-social.
2. Compétence revision-tva.
3. Compétence revision-impots-taxes.
4. Compétence revision-charges-produits.
5. Compétence revision-synthese, pour les points à présenter à l'expert-comptable.
N'écris rien dans le logiciel comptable.`,
  },
];

/* ─────────────────────────────── La méthode du cabinet ─────────────────────────────── */

const CYCLES = ["Trésorerie", "Clients", "Fournisseurs", "Stocks", "Immobilisations", "Emprunts", "Capitaux propres", "Social", "TVA", "Impôts et taxes", "Charges et produits"];

export const METHODE_CABINET = `# La méthode du cabinet

À remplir une seule fois pour le cabinet. Tous les agents l'appliquent ensuite, sur chaque dossier.
Remplacez les [crochets]. N'y mettez ni mot de passe, ni code d'accès.

## Vos seuils

- Seuil de signification : [montant] €, ou [pourcentage] % du [résultat, chiffre d'affaires ou total du bilan]
- Écart à expliquer d'un exercice sur l'autre : au-delà de [montant] € et de [pourcentage] %
- Seuil d'immobilisation : [montant] € hors taxes
- Suspens bancaire ancien : au-delà de [nombre] mois
- Créance à examiner : au-delà de [nombre] jours

## Vos contrôles habituels, cycle par cycle

Ajoutez ce que vous faites toujours, en plus de la procédure de l'agent. Laissez vide si la procédure vous suffit.

${CYCLES.map((c) => `- ${c} : [vos contrôles]`).join("\n")}

## Votre feuille de travail

- Colonnes : [Contrôle | Compte | Exercice | Exercice précédent | Écart | Constat | Statut, ou les vôtres]
- Statuts : [OK, À justifier, À régulariser]
- Référence de chaque feuille : [par exemple B pour la trésorerie, C pour les clients]
- Votre modèle : [collez-le, ou décrivez-le]

## La note de synthèse

- Plan : [en bref, chiffres clés, points à justifier, écritures proposées, points de jugement, questions au client]
- Longueur : [2 pages au plus]
- Demande de pièces au client : [votre modèle, ton, délai demandé]

## Qui valide quoi

- Le collaborateur justifie les points ouverts, le chef de mission revoit, l'expert-comptable valide.
- Ce que l'IA ne fait jamais seule : passer une écriture dans le logiciel comptable, envoyer un mail au client, trancher un point de jugement.

## La fiche du dossier (une copie par dossier)

Faites une copie de cette partie par dossier : fiche-dossier-[nom du dossier].md.

- Entreprise : [nom], [activité], [forme juridique]
- Date de clôture : [date] ; exercice précédent clos le [date]
- Régime fiscal : [impôt sur les sociétés ou impôt sur le revenu], [régime]
- TVA : [réel normal, réel simplifié ou franchise], [débits ou encaissements], échéance le [jour] du mois
- Effectif : [nombre], convention collective : [nom et IDCC]
- Stocks : [oui ou non], méthode de valorisation : [méthode]
- Logiciel comptable : [logiciel]
- Particularités : [subventions, crédit-bail, comptes courants d'associés, litiges…]
`;

/* ─────────────────────────────── Fichiers à télécharger ─────────────────────────────── */

/** Compétence finale : typographie française, et la section Livrable avant les limites */
function frSkill(s: Skill, agent: string): Skill {
  const livrables = LIVRABLES[s.name];
  if (!livrables) throw new Error(`Livrable manquant pour ${s.name}`);
  return { name: s.name, description: fr(s.description), body: fr(s.body.replace("## Limites", `${sectionLivrable(livrables, agent)}## Limites`)) };
}

/** Les 12 agents, typographie française appliquée (page et fichiers téléchargés identiques) */
const LISTE: Agent[] = AGENTS.map((a) => ({ ...a, name: fr(a.name), mission: fr(a.mission), skill: frSkill(a.skill, a.name) }));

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

function groupeTitle(id: GroupeId): string {
  return GROUPES.find((g) => g.id === id)!.title;
}

function lisezMoi(): string {
  const agents = LISTE.map((a) => `- ${a.name} (${groupeTitle(a.groupe)}) : agents/${agentFile(a.skill)}`).join("\n");
  return `# La révision d'un dossier dans Claude

11 cycles, 12 agents, 30 ressources. Par Espoir Mwami, Althoce.
La page complète : https://guide-gratuit-pi.vercel.app${BASE}

## Par où commencer

1. Remplissez methode-cabinet.md une seule fois : vos seuils, vos contrôles habituels, votre feuille de travail. Ajoutez-la à un projet Claude « Révision », avec une fiche par dossier.
2. Branchez les agents sur votre logiciel comptable : le connecteur d'Althoce leur donne la balance et le grand livre, en lecture seule (sur rendez-vous). Sans connecteur : déposez les exports de la balance et du grand livre, exercice et exercice précédent.
3. Installez trois agents pour commencer : Clients, Fournisseurs et Synthèse.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 12 agents

${agents}

Chaque agent livre un fichier propre : la feuille de travail du cycle (Excel) ou la note de synthèse (Word). Le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Le reste du dossier

- methode-cabinet.md : votre méthode, renseignée une seule fois, et la fiche de chaque dossier
- prompts.md : les 10 prompts
- routines.md : les 5 routines à programmer dans Claude
- workflows.md : les 3 workflows

Démo du connecteur, 30 minutes, gratuite : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

L'IA prépare, vous validez. Rien n'entre dans le dossier sans votre accord.
`;
}

function promptsMd(): string {
  return `# Les 10 prompts\n\nRemplacez les [crochets], déposez les exports du dossier dans la conversation (ou activez votre connecteur) et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${groupeTitle(p.groupe)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function routinesMd(): string {
  return `# Les 5 routines\n\nDans Claude, demandez une tâche programmée et collez le texte de la routine. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase arrête la tâche les autres jours.\nOffres payantes de Claude uniquement. Les routines tournent dans le cloud, ordinateur éteint.\n\n${ROUTINES.map(
    (r) => `## ${r.number}. ${r.title}\n\nAgents : ${r.agents.join(", ")}\nQuand : ${r.quand}\nFréquence à choisir : ${r.frequence}\n\n${r.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 3 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape.\n\n${WORKFLOWS.map(
    (w) => `## ${w.number}. ${w.title}\n\n${w.steps.map((s, i) => `${i + 1}. ${s.agents.join(", ")} : ${s.text}`).join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 12 agents, la méthode du cabinet, les prompts, les routines et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: `${SLUG}/LISEZ-MOI.md`, data: fr(lisezMoi()) },
    { path: `${SLUG}/methode-cabinet.md`, data: fr(METHODE_CABINET) },
    ...LISTE.map((a) => ({ path: `${SLUG}/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: `${SLUG}/prompts.md`, data: fr(promptsMd()) },
    { path: `${SLUG}/routines.md`, data: fr(routinesMd()) },
    { path: `${SLUG}/workflows.md`, data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const REVISION = {
  slug: SLUG,
  metaTitle: fr("La révision d'un dossier dans Claude : 11 cycles, 12 agents, 30 ressources"),
  metaDescription: fr(
    "Un agent par cycle et un pour la synthèse, branchés sur votre logiciel comptable : 12 agents à installer dans Claude, 10 prompts, 5 routines, 3 workflows, la méthode du cabinet renseignée une seule fois et le guide pour les brancher."
  ),
  eyebrow: fr("Ressource gratuite · Révision des comptes"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Réviser un dossier dans Claude : <accent>11 cycles, 12 agents.</accent>"),
  subtitle: fr(
    "Pour les experts-comptables, chefs de mission et collaborateurs. 30\u00a0ressources : 12 agents à installer dans Claude, un par cycle et un pour la synthèse, 10 prompts, 5 routines et 3 workflows. Avec la méthode du cabinet, renseignée une seule fois, et le guide pour brancher les agents sur votre logiciel comptable."
  ),
  promises: ["12 agents prêts à installer", "10 prompts, 5 routines, 3 workflows", "Votre méthode, renseignée une fois", "Démo du connecteur, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo du connecteur"),
  stats: [
    ["11", "cycles"],
    ["12", "agents"],
    ["30", "ressources"],
  ] as const,

  exemple: {
    title: fr("Un dossier en février, 9 h"),
    text: fr("Les 11 cycles sont passés, les écarts sont listés, la note de synthèse est prête. Le collaborateur justifie les points ouverts, l'expert-comptable valide."),
  },

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Renseignez votre méthode, une seule fois"),
        text: fr("Vos seuils, vos contrôles habituels, votre feuille de travail et le plan de votre note de synthèse. Ajoutez-la à un projet Claude « Révision », avec une fiche par dossier : tous les agents l'appliquent."),
      },
      {
        title: fr("Branchez les agents sur votre logiciel comptable"),
        text: fr("Le connecteur d'Althoce leur donne la balance et le grand livre, de l'exercice et du précédent, en lecture seule. Sans connecteur : déposez les exports dans le projet du dossier."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Clients, Fournisseurs et Synthèse : les créances douteuses, les factures non parvenues et la note pour l'expert-comptable. Ajoutez les autres cycles à votre rythme."),
      },
    ],
  },

  methode: {
    title: fr("Votre méthode, renseignée une seule fois"),
    text: fr(
      "C'est elle qui évite de tout réexpliquer à chaque dossier. Les agents y lisent vos seuils, vos contrôles habituels cycle par cycle, votre modèle de feuille de travail, le plan de votre note de synthèse et qui valide quoi."
    ),
    steps: [
      fr("Téléchargez la méthode et remplacez les [crochets] : une fois pour le cabinet."),
      fr("Faites une copie de la fiche du dossier, en fin de fichier, pour chaque dossier."),
      fr("Dans Claude, créez un projet « Révision » et ajoutez la méthode et les fiches à ses connaissances."),
    ],
    href: `${BASE}/methode-cabinet.md`,
    file: "methode-cabinet.md",
    contenu: fr(METHODE_CABINET),
  },

  /** Le guide pour brancher les agents, promis par le post, avec le rendez-vous du connecteur */
  connecteur: {
    eyebrow: fr("Votre logiciel comptable"),
    title: fr("Brancher les agents sur votre logiciel comptable"),
    intro: fr(
      "Les agents donnent le meilleur sur les vraies données du dossier, pas sur des copier-coller : ils lisent la balance et le grand livre, et comparent avec l'année précédente. Pour une question fiscale ou sociale, ils vont lire le BOFiP et le BOSS."
    ),
    principal: {
      title: fr("Le connecteur entre votre logiciel comptable et Claude"),
      text: fr(
        "Quel que soit votre logiciel comptable, Althoce construit le connecteur qui le relie à Claude. Les agents lisent la balance et le grand livre du dossier, exercice et exercice précédent, sans export ni copier-coller."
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
        text: fr("Avec le connecteur Sources officielles d'Althoce, les agents lisent le BOFiP, le BOSS, le Code de commerce et le Code général des impôts au moment de la question, et donnent la référence et le lien. Tout est expliqué dans"),
        lien: { label: fr("le guide Claude et les sources officielles"), href: "/g/claude-sources-officielles" },
      },
      {
        icon: "mail" as IconName,
        title: fr("Votre messagerie"),
        text: fr("Avec le connecteur Gmail ou Outlook, l'agent Synthèse rapproche les pièces reçues des clients des points ouverts. Il prépare les demandes, il n'envoie rien."),
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos exports"),
        text: fr("Exportez la balance et le grand livre de l'exercice et de l'exercice précédent (Excel ou CSV), et déposez-les dans le projet du dossier avec les pièces utiles : relevés bancaires, tableaux d'emprunt, état des stocks. Pour les textes, les agents lisent alors bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr."),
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
    title: fr("Les 12 agents, un par cycle et un pour la synthèse"),
    intro: fr(
      "Chaque agent révise un cycle : il lit la balance et le grand livre, compare avec l'année précédente, applique votre méthode et vous rend la feuille de travail du cycle, propre, en Excel. L'agent Synthèse rassemble les 11 cycles et prépare la note pour l'expert-comptable, en Word."
    ),
    pack: {
      title: fr("Les 30 ressources, en un seul dossier"),
      text: fr("Les 12 fichiers d'agents, la méthode du cabinet, les 10 prompts, les 5 routines et les 3 workflows."),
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
      text: fr("Avec le connecteur d'Althoce, les agents lisent la balance et le grand livre du dossier, sans export, en lecture seule."),
      lien: fr("Voir le connecteur"),
    },
  },
  groupes: GROUPES.map((g) => ({ ...g, title: fr(g.title) })),
  liste: LISTE,

  demo: {
    eyebrow: fr("Démo en direct · 100 % gratuit"),
    title: fr("Voyez les agents réviser un dossier, branchés sur un logiciel comptable"),
    text: fr("30 minutes en visio, sur un dossier de démonstration : le connecteur lit la balance et le grand livre, les agents passent les cycles et préparent la note de synthèse. Vous repartez en sachant comment le brancher chez vous. Sans engagement."),
    apports: [
      { icon: "plug" as IconName, title: fr("Le connecteur de votre logiciel"), text: fr("Comment il lit la balance et le grand livre, en lecture seule, même sans API.") },
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Clients, Fournisseurs, TVA, Synthèse : ce qu'ils relèvent, ce que vous validez.") },
      { icon: "scale" as IconName, title: fr("Les sources officielles"), text: fr("Le BOFiP et le BOSS lus au moment de la question, avec la référence.") },
      { icon: "server" as IconName, title: fr("Où tournent les agents"), text: fr("Claude Team ou Enterprise, ou La Centrale, hébergée en France ou chez vous.") },
    ],
    rappelEyebrow: fr("Démo du connecteur"),
    rappelTitle: fr("Les 12 agents, branchés sur votre logiciel comptable"),
    rappelText: fr(
      "Les agents se testent dès aujourd'hui dans Claude, avec vos exports. Branchés sur votre logiciel comptable, ils lisent directement la balance et le grand livre de chaque dossier : plus d'export, plus de copier-coller."
    ),
    rappelPoints: [
      fr("Quel que soit votre logiciel comptable, même sans API"),
      fr("En lecture seule : rien n'est modifié dans votre logiciel"),
      fr("Le BOFiP et le BOSS lus au moment de la question"),
      fr("L'IA prépare, vous validez : rien n'entre dans le dossier sans votre accord"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsTitle: fr("Les 10 prompts, cycle par cycle"),
  promptsNote: fr("Dans une nouvelle conversation du projet « Révision » : remplacez les [crochets], déposez les exports du dossier ou activez votre connecteur, puis collez."),

  routines: ROUTINES.map((r) => ({ ...r, title: fr(r.title), agents: r.agents.map(fr), quand: fr(r.quand), prompt: fr(r.prompt) })),
  routinesTitle: fr("Les 5 routines, qui tournent seules"),
  routinesNote: {
    steps: [
      fr("Dans Claude, demandez une tâche programmée : écrivez la fréquence (« Chaque lundi à 7 h 30 ») puis collez le texte de la routine. Dans Cowork, tapez /schedule."),
      fr("Vérifiez le nom, l'heure et la fréquence proposés, puis confirmez."),
      fr("Remplacez [nom de votre logiciel comptable] par votre connecteur. Sans connecteur, déposez les exports dans le projet avant l'heure prévue."),
    ],
    mensuel: fr("Claude propose des routines chaque heure, chaque jour, les jours ouvrés ou chaque semaine, pas chaque mois. Pour la routine de la TVA, choisissez « jours ouvrés » : la première phrase du texte arrête la tâche les autres jours."),
    prerequis: fr(
      "Les routines demandent une offre payante de Claude (Pro, Max, Team ou Enterprise). Avec des données clients, prenez Team ou Enterprise. Elles tournent dans le cloud, ordinateur éteint. Un connecteur réglé sur « Toujours demander » peut bloquer la routine : autorisez la lecture."
    ),
  },

  workflows: WORKFLOWS.map((w) => ({
    ...w,
    title: fr(w.title),
    steps: w.steps.map((s) => ({ agents: s.agents.map(fr), text: fr(s.text) })),
    prompt: fr(w.prompt),
  })),
  workflowsTitle: fr("Les 3 workflows, du premier cycle à la note de synthèse"),
  workflowsNote: fr("Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement dans le projet « Révision »."),

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les données de vos clients sont confidentielles : Claude Team ou Enterprise, avec l'addendum de traitement des données. Ou La Centrale, hébergée en France ou chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Un connecteur en lecture suffit : les agents ne modifient rien dans votre logiciel comptable.") },
    { icon: "calendar" as IconName, title: fr("La date des données"), text: fr("Chaque agent écrit l'exercice et la date des données qu'il a lues. Un export d'hier donne une révision d'hier.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, vous validez"), text: fr("Rien n'entre dans le dossier sans votre accord : ni écriture, ni demande au client.") },
  ],

  sources: [
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Centre d'aide Claude : Schedule recurring tasks in Claude Cowork", href: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
    { label: "Confidentialité Claude : Is my data used for model training?", href: "https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "BOFiP : Bulletin officiel des finances publiques", href: "https://bofip.impots.gouv.fr/" },
    { label: "BOSS : Bulletin officiel de la sécurité sociale", href: "https://boss.gouv.fr/" },
    { label: "Légifrance : Code de commerce, Code général des impôts, Code du travail", href: "https://www.legifrance.gouv.fr/" },
  ],
  verifiedOn: "23/12/2026",
  author: "Espoir Mwami",
};
