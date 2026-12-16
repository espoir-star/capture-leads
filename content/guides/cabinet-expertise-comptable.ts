/**
 * Ressource « Le cabinet d'expertise comptable dans Claude » (post « La saison des bilans, c'est
 * 3 mois de rush », transmis par Espoir le 16/12/2026). Le post promet 5 pôles, 25 agents et
 * 50 ressources (25 agents, 12 prompts, 8 routines, 5 workflows), la fiche du cabinet, le guide pour
 * brancher son logiciel et par où commencer.
 *
 * Même schéma que la ressource Direction financière (consigne d'Espoir du 10/12/2026, à reprendre
 * pour les ressources d'agents) : 10 agents à installer dans Claude (ils lisent et préparent, et
 * livrent un fichier Excel ou Word propre) et 15 agents sur La Centrale (ils agissent dans les
 * logiciels ou tournent seuls chaque jour), avec la démo de La Centrale sur la page et la page merci.
 * Les 5 agents cités dans le post (Collecte, Révision, TVA, Paie, Rendez-vous bilan) sont à installer.
 *
 * Vérifié le 16/12/2026 :
 * - Compétences Claude : Personnaliser > Compétences, import d'un ZIP, exécution de code activée
 *   (centre d'aide « Using skills in Claude ») ; nom ≤ 64, description ≤ 200.
 * - Tâches programmées : offres payantes ; fréquences horaire, quotidienne, hebdomadaire, jours ouvrés
 *   ou manuelle ; pas de fréquence mensuelle : les routines du mois tournent les jours ouvrés et
 *   s'arrêtent seules (centre d'aide, article 13854387).
 * - BOFiP, BOSS : les agents lisent la source au moment de la question (connecteur Sources officielles
 *   d'Althoce, ressource /g/claude-sources-officielles, sinon les sites officiels) ; aucun taux, plafond
 *   ni montant légal n'est écrit dans les agents.
 * - La Centrale : faits admis seulement (hébergement en France ou chez le client, modèles open source
 *   par défaut, accès par agent et par collaborateur, actions tracées, logiciels sans API, rien ne part
 *   sans accord, démo de 30 minutes).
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

export const SLUG = "cabinet-expertise-comptable-claude";
const BASE = `/g/${SLUG}`;

export type PoleId = "production" | "revision" | "fiscal" | "social" | "client";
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

/* ─────────────────────────────── Les 5 pôles ─────────────────────────────── */

const POLES: Pole[] = [
  { id: "production", title: "Production", icon: "receipt" },
  { id: "revision", title: "Révision", icon: "scanSearch" },
  { id: "fiscal", title: "Fiscal", icon: "landmark" },
  { id: "social", title: "Social", icon: "users" },
  { id: "client", title: "Relation client", icon: "messageSquareText" },
];

/* ─────────────────────── Ce que partagent les 10 compétences ─────────────────────── */

const AVANT = `1. Lis la fiche cabinet si elle est disponible (fichier « fiche-cabinet » du projet ou de la conversation) : logiciels, seuils, méthodes, modèles de lettres, qui valide quoi. Si elle manque, demande seulement ce qui est indispensable à la tâche.
2. Identifie le dossier client : nom, exercice, date de clôture, régime de TVA. Si un connecteur vers le logiciel de production ou de paie est disponible, lis les données du dossier avec lui. Sinon, travaille sur les fichiers déposés (exports Excel ou CSV, PDF).
3. Pour une règle fiscale ou sociale, lis la source avant de conclure : un connecteur de sources officielles s'il est disponible (BOFiP, BOSS, Légifrance), sinon bofip.impots.gouv.fr, boss.gouv.fr et legifrance.gouv.fr. Donne la référence et le lien. Si tu ne peux pas lire la source, écris « à vérifier » : ne réponds jamais de mémoire.`;

const LIMITES = `- Tu prépares, le collaborateur relit, l'expert-comptable valide. Tu n'écris rien dans le logiciel, tu ne déposes aucune déclaration et tu n'envoies rien au client.
- N'invente aucun montant, aucune date, aucune référence. Une donnée manquante ou illisible est signalée comme telle.
- Indique toujours la date des données utilisées (date de l'export ou de la lecture).
- Ne recopie pas de données personnelles (salariés, numéros de sécurité sociale, IBAN complets) au-delà de ce qu'exige la tâche.`;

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
    sous_titre: "[Dossier client] · [exercice ou période]",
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

Les montants sont des nombres (1234.5, sans espace ni symbole), les dates au format AAAA-MM-JJ, les pourcentages en fraction (0.12 pour 12 %). Le nom du fichier reprend le dossier et la période, sans espace.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, montants au format comptable, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision, la date des données. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

const MAIL_CLIENT = "Bonjour [Prénom],\n\n…\n\nBien cordialement,\n[Signature du cabinet]";

/** Les fichiers rendus par chacun des 10 agents à installer */
const LIVRABLES: Record<string, Livrable[]> = {
  "collecte-pieces-dossier": [
    {
      type: "xlsx",
      fichier: "Pieces-manquantes-[dossier]-AAAA-MM.xlsx",
      titre: "Pièces manquantes",
      contenu: "la synthèse, les pièces à demander par priorité et les pièces de fin d'exercice",
      chiffres: [["Pièces à demander", "nombre"], ["Montant des opérations sans pièce", "euros"], ["Dont bloquantes pour la TVA ou le bilan", "nombre"]],
      messages: "Ce qui bloque, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "À demander",
          colonnes: [["Date", "date"], ["Libellé", "texte"], ["Montant", "euros"], ["Pièce attendue", "texte"], ["Pourquoi", "texte"], ["Priorité", "statut"]],
          total: ["Montant"],
          notes: "Le seuil retenu et les opérations écartées sous ce seuil",
        },
        { nom: "Fin d'exercice", colonnes: [["Pièce", "texte"], ["Pour quel compte", "texte"], ["Statut", "statut"]], notes: "Statut : Fait ou À faire" },
      ],
    },
    {
      type: "docx",
      fichier: "Relance-pieces-[dossier]-AAAA-MM.docx",
      titre: "Relance des pièces",
      contenu: "le mail de relance au client, prêt à relire et à envoyer",
      blocs: [{ titre: "[Dossier client]", mail: { a: "[adresse du client]", objet: "…", corps: MAIL_CLIENT } }],
    },
  ],
  "rapprochement-banque-dossier": [
    {
      type: "xlsx",
      fichier: "Rapprochement-bancaire-[dossier]-AAAA-MM.xlsx",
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
  "revision-par-cycle": [
    {
      type: "xlsx",
      fichier: "Revision-[dossier]-AAAA.xlsx",
      titre: "Révision par cycle",
      contenu: "la synthèse par cycle, les points à justifier par priorité et les demandes au client",
      chiffres: [["Cycles passés", "nombre"], ["Points à justifier", "nombre"], ["Dont bloquants pour le bilan", "nombre"]],
      messages: "La synthèse, en 3 lignes au plus",
      onglets: [
        { nom: "Cycles", colonnes: [["Cycle", "texte"], ["Points relevés", "nombre"], ["Statut", "statut"]], notes: "Statut : OK, À vérifier ou Bloquant" },
        {
          nom: "Points à justifier",
          colonnes: [["Priorité", "statut"], ["Cycle", "texte"], ["Compte", "texte"], ["Libellé", "texte"], ["Solde", "euros"], ["Ce qui pose question", "texte"], ["Pièce ou réponse à obtenir", "texte"]],
        },
        { nom: "Demandes au client", colonnes: [["Demande", "texte"], ["Comptes concernés", "texte"], ["Pour quand", "date"]] },
      ],
    },
  ],
  "revue-analytique-n1": [
    {
      type: "xlsx",
      fichier: "Variations-[dossier]-AAAA.xlsx",
      titre: "Variations N / N-1",
      contenu: "les chiffres clés, les variations à expliquer avec leur graphique et les questions au client",
      chiffres: [["Chiffre d'affaires N", "euros0"], ["Chiffre d'affaires N-1", "euros0"], ["Résultat N", "euros0"], ["Résultat N-1", "euros0"]],
      messages: "Les 3 variations qui comptent, en une phrase chacune",
      onglets: [
        {
          nom: "Variations",
          colonnes: [["Poste", "texte"], ["N", "euros0"], ["N-1", "euros0"], ["Écart en euros", "euros0"], ["Écart en %", "pourcent"], ["Explication", "texte"], ["Statut", "statut"]],
          graphique: { type: "barres", titre: "N et N-1, par poste", x: "Poste", series: ["N", "N-1"] },
          notes: "Statut : OK (expliqué) ou À vérifier ; les seuils retenus",
        },
        { nom: "Questions au client", colonnes: [["Question", "texte"], ["Poste", "texte"]] },
      ],
    },
  ],
  "rapprochement-tva": [
    {
      type: "xlsx",
      fichier: "TVA-[dossier]-AAAA.xlsx",
      titre: "Rapprochement de la TVA",
      contenu: "la synthèse, le rapprochement période par période et les écarts à expliquer avec leur référence",
      chiffres: [["Chiffre d'affaires déclaré", "euros"], ["Chiffre d'affaires comptabilisé", "euros"], ["Écart de chiffre d'affaires", "euros"], ["Écart de TVA due", "euros"]],
      messages: "Ce qu'il faut retenir, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Par période",
          colonnes: [
            ["Période", "texte"],
            ["CA déclaré", "euros"],
            ["CA en compta", "euros"],
            ["TVA collectée déclarée", "euros"],
            ["TVA collectée en compta", "euros"],
            ["TVA déductible déclarée", "euros"],
            ["TVA déductible en compta", "euros"],
            ["Statut", "statut"],
          ],
          total: ["CA déclaré", "CA en compta", "TVA collectée déclarée", "TVA collectée en compta", "TVA déductible déclarée", "TVA déductible en compta"],
          notes: "Le régime de TVA du dossier et la source des déclarations",
        },
        {
          nom: "Écarts",
          colonnes: [["Période", "texte"], ["Nature", "texte"], ["Montant", "euros"], ["Explication probable", "texte"], ["Référence", "lien"], ["Action proposée", "texte"], ["Priorité", "statut"]],
          total: ["Montant"],
        },
      ],
    },
  ],
  "retraitements-fiscaux": [
    {
      type: "xlsx",
      fichier: "Retraitements-fiscaux-[dossier]-AAAA.xlsx",
      titre: "Retraitements fiscaux",
      contenu: "le passage du résultat comptable au résultat fiscal estimé et les retraitements avec leur référence",
      chiffres: [["Résultat comptable", "euros"], ["Réintégrations", "euros"], ["Déductions", "euros"], ["Résultat fiscal estimé", "euros"]],
      messages: "Les points à trancher par l'expert-comptable",
      onglets: [
        {
          nom: "Retraitements",
          colonnes: [["Nature", "texte"], ["Compte", "texte"], ["Montant", "euros"], ["Sens", "texte"], ["Référence", "lien"], ["Statut", "statut"]],
          notes: "Sens : réintégration ou déduction. Statut : OK ou À vérifier",
        },
      ],
    },
  ],
  "controle-bulletins-paie": [
    {
      type: "xlsx",
      fichier: "Controle-paie-[dossier]-AAAA-MM.xlsx",
      titre: "Contrôle de la paie",
      contenu: "la synthèse, les anomalies par salarié et les valeurs légales utilisées avec leur source",
      chiffres: [["Bulletins contrôlés", "nombre"], ["Anomalies", "nombre"], ["Dont à corriger avant l'envoi", "nombre"]],
      messages: "Ce qui doit être corrigé avant l'envoi",
      onglets: [
        {
          nom: "Anomalies",
          colonnes: [["Matricule", "texte"], ["Rubrique", "texte"], ["Mois précédent", "euros"], ["Ce mois", "euros"], ["Écart", "euros"], ["Ce qui pose question", "texte"], ["Priorité", "statut"]],
        },
        { nom: "Valeurs utilisées", colonnes: [["Valeur", "texte"], ["Montant", "euros"], ["En vigueur depuis", "date"], ["Source", "lien"]] },
      ],
    },
  ],
  "questions-sociales": [
    {
      type: "docx",
      fichier: "Note-sociale-[sujet]-AAAA-MM-JJ.docx",
      titre: "Note : [la question en quelques mots]",
      contenu: "une note courte pour le collaborateur, avec les textes, et le brouillon de réponse au client",
      blocs: [
        { encadre: "**La réponse courte :** …" },
        { titre: "Ce que disent les textes", texte: "…" },
        { titre: "Les références", tableau: { colonnes: [["Texte", "texte"], ["Ce qu'il dit", "texte"], ["Lien", "lien"]], lignes: [["…", "…", "https://…"]] } },
        { titre: "À vérifier avant de répondre", puces: ["…"] },
        { saut_de_page: true, titre: "Le brouillon de réponse au client", mail: { a: "[adresse du client]", objet: "…", corps: MAIL_CLIENT } },
      ],
    },
  ],
  "synthese-rdv-bilan": [
    {
      type: "docx",
      pdf: true,
      fichier: "Synthese-bilan-[dossier]-AAAA.docx",
      titre: "Votre exercice [AAAA] en une page",
      contenu: "la synthèse à présenter au client, prête à imprimer",
      blocs: [
        { titre: "1. [Premier message, en une phrase]", texte: "Le chiffre, ce qu'il veut dire pour le client." },
        { titre: "2. [Deuxième message]", texte: "…" },
        { titre: "3. [Troisième message]", texte: "…" },
        { titre: "Les chiffres clés", tableau: { colonnes: [["Indicateur", "texte"], ["N", "euros0"], ["N-1", "euros0"], ["Évolution", "pourcent"]], lignes: [["…", 0, 0, 0]] } },
        { titre: "Les points d'attention", puces: ["…"] },
        { titre: "Les prochaines échéances", puces: ["… (avant le JJ/MM)"] },
      ],
    },
    {
      type: "docx",
      fichier: "Preparation-rdv-[dossier]-AAAA.docx",
      titre: "Préparation du rendez-vous bilan",
      contenu: "la fiche du collaborateur : questions à poser, sujets sensibles et besoins possibles du client",
      blocs: [
        { titre: "Les questions à poser", puces: ["…"] },
        { titre: "Les sujets sensibles", puces: ["…"] },
        { titre: "Les besoins possibles du client", puces: ["… (à proposer seulement avec l'accord de l'expert-comptable)"] },
      ],
    },
  ],
  "reponses-clients": [
    {
      type: "docx",
      fichier: "Reponses-clients-AAAA-MM-JJ.docx",
      titre: "Réponses aux clients",
      contenu: "un brouillon de réponse par mail, avec les sources et ce qui reste à vérifier",
      blocs: [
        { titre: "[Client 1] : [sujet]", mail: { a: "[adresse du client]", objet: "…", corps: MAIL_CLIENT } },
        { encadre: "**Pour le collaborateur :** sources et points à vérifier…" },
        { saut_de_page: true, titre: "[Client 2] : [sujet]", mail: { a: "…", objet: "…", corps: "…" } },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 25 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Production */
  {
    id: "collecte",
    name: "Collecte",
    pole: "production",
    mode: "installer",
    mission: "Liste les pièces manquantes et prépare la relance au client.",
    skill: {
      name: "collecte-pieces-dossier",
      description:
        "Repère les pièces qui manquent dans un dossier client (opérations bancaires sans justificatif, factures récurrentes absentes) et prépare la relance au client. À utiliser chaque semaine.",
      body: body(
        "Collecte des pièces manquantes",
        "Tu repères les pièces qui manquent dans un dossier client et tu prépares la relance, au ton du cabinet.",
        `- les opérations bancaires de la période, avec leur statut (justifiée ou non) si le logiciel le donne ;
- le grand livre des 12 derniers mois, pour repérer les dépenses et les recettes qui reviennent ;
- la liste des pièces déjà reçues (GED, dossier partagé) ;
- à l'approche du bilan, la liste des pièces de fin d'exercice du cabinet (fiche cabinet).`,
        `1. Fixe le dossier et la période. Vérifie que les opérations bancaires vont jusqu'à la date du jour ou de l'arrêté.
2. Liste les opérations bancaires sans pièce au-dessus du seuil de la fiche cabinet (à défaut, toutes). Regroupe celles d'un même tiers.
3. Repère les factures qui reviennent chaque mois d'après l'historique (loyer, abonnements, énergie, assurances, honoraires) et qui manquent sur la période.
4. À l'approche du bilan, ajoute les pièces de fin d'exercice : relevés de comptes au dernier jour de l'exercice, tableaux d'emprunt, inventaire des stocks, factures d'immobilisations, nouveaux contrats.
5. Classe par priorité : Haute si la pièce bloque une déclaration de TVA proche ou le bilan, Moyenne pour un montant important, Basse pour le reste.
6. Rédige la relance avec le modèle de la fiche cabinet : une liste courte, groupée par type de pièce, une date de retour et la façon de transmettre les pièces.`,
        `1. Les pièces à demander : Date | Libellé | Montant | Pièce attendue | Pourquoi | Priorité.
2. Les pièces de fin d'exercice, si le bilan approche.
3. Le brouillon du mail de relance au client.`,
        `- Tu prépares la relance, tu ne l'envoies pas.
- Ne réclame jamais une pièce déjà reçue : en cas de doute, classe-la « à vérifier ».`
      ),
    },
  },
  {
    id: "rapprochement",
    name: "Rapprochement",
    pole: "production",
    mode: "installer",
    mission: "Rapproche la banque et la compta du dossier, et explique chaque écart.",
    skill: {
      name: "rapprochement-banque-dossier",
      description:
        "Rapproche le relevé bancaire et le compte de banque d'un dossier client, et liste les écarts à expliquer. À utiliser chaque semaine ou avant une clôture.",
      body: body(
        "Rapprochement bancaire",
        "Tu rapproches les opérations du relevé bancaire et les écritures du compte de banque du dossier, et tu listes les écarts à expliquer.",
        `- le relevé bancaire de la période (export de la banque ou flux du logiciel) ;
- le grand livre du compte de banque sur la même période ;
- le dernier état de rapprochement, s'il existe.`,
        `1. Vérifie que les deux fichiers couvrent la même période et le même compte. Compare le solde d'ouverture du relevé au solde du dernier rapprochement.
2. Associe les opérations une à une : même montant, dates proches (5 jours d'écart au plus, ou la tolérance de la fiche cabinet), libellés cohérents.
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
    id: "saisie",
    name: "Saisie",
    pole: "production",
    mode: "centrale",
    mission: "Lit les factures et les relevés, propose l'écriture et la passe dans votre logiciel une fois validée.",
  },
  {
    id: "lettrage",
    name: "Lettrage",
    pole: "production",
    mode: "centrale",
    mission: "Lettre les comptes clients et fournisseurs dans votre logiciel et vous laisse les cas douteux.",
  },
  {
    id: "banque",
    name: "Banque",
    pole: "production",
    mode: "centrale",
    mission: "Impute les opérations bancaires au bon compte, d'après l'historique du dossier, et signale celles sans pièce.",
  },

  /* Révision */
  {
    id: "revision",
    name: "Révision",
    pole: "revision",
    mode: "installer",
    mission: "Passe les cycles un par un et liste les points à justifier.",
    skill: {
      name: "revision-par-cycle",
      description:
        "Passe les cycles d'un dossier un par un avant le bilan et liste les points à justifier, avec la pièce ou la réponse à obtenir. À utiliser avec la balance de clôture.",
      body: body(
        "Révision par cycle",
        "Tu passes les cycles du dossier un par un avant le bilan et tu listes les points à justifier, avec la pièce ou la réponse à obtenir pour chacun.",
        `- la balance générale à la date de clôture, et celle de l'exercice précédent ;
- le grand livre, pour les comptes à creuser ;
- les cycles et l'ordre de révision du cabinet (fiche cabinet).`,
        `1. Vérifie la balance : total des débits égal au total des crédits, bonne date, à-nouveaux égaux aux soldes de clôture de l'exercice précédent.
2. Passe les cycles dans l'ordre de la fiche cabinet. À défaut : trésorerie, clients et ventes, fournisseurs et achats, immobilisations, stocks, social, fiscal, capitaux propres et emprunts, autres créances et dettes.
3. Pour chaque cycle, fais les contrôles habituels :
   - trésorerie : rapprochement bancaire à la date de clôture, caisse jamais créditrice ;
   - clients et fournisseurs : soldes de sens anormal, créances anciennes, factures non parvenues et à établir ;
   - immobilisations : acquisitions et cessions de l'exercice, cohérence des dotations ;
   - stocks : inventaire reçu, variation cohérente avec l'activité ;
   - social : salaires et charges sociales cohérents avec la paie, dettes sociales à la clôture ;
   - fiscal : TVA collectée cohérente avec le chiffre d'affaires, dettes fiscales à la clôture ;
   - capitaux propres et emprunts : affectation du résultat précédent, tableau d'emprunt et capital restant dû ;
   - autres : comptes d'attente (47) et virements internes (58) non soldés, comptes courants d'associés.
4. Pour chaque point : la question à poser, la pièce à demander et la priorité (Haute si elle bloque le bilan, Moyenne à justifier, Basse à documenter).
5. Regroupe les demandes à envoyer au client, avec une date de retour.`,
        `1. Une synthèse par cycle : points relevés et statut (OK, À vérifier, Bloquant).
2. Un tableau : Priorité | Cycle | Compte | Libellé | Solde | Ce qui pose question | Pièce ou réponse à obtenir.
3. La liste des demandes au client.`,
        `- Ne conclus jamais qu'un compte est faux : tu signales ce qui mérite une vérification.
- Tu prépares la révision : le collaborateur la mène, l'expert-comptable la valide.`
      ),
    },
  },
  {
    id: "variations",
    name: "Variations",
    pole: "revision",
    mode: "installer",
    mission: "Compare l'exercice à N-1, poste par poste, et explique chaque variation importante.",
    skill: {
      name: "revue-analytique-n1",
      description:
        "Compare l'exercice d'un dossier au précédent, poste par poste, et explique les variations importantes à partir du grand livre. À utiliser avant le bilan.",
      body: body(
        "Variations N / N-1",
        "Tu compares l'exercice au précédent, poste par poste, et tu expliques les variations importantes avant le bilan.",
        `- le compte de résultat et le bilan de l'exercice, et ceux de l'exercice précédent (ou les deux balances) ;
- le grand livre, pour expliquer une variation ;
- les seuils de variation à commenter (fiche cabinet).`,
        `1. Regroupe les comptes en postes lisibles : chiffre d'affaires, achats, charges externes, impôts et taxes, salaires et charges, dotations, résultat financier, résultat exceptionnel, résultat ; au bilan, immobilisations, stocks, clients, trésorerie, capitaux propres, emprunts, fournisseurs, dettes fiscales et sociales.
2. Calcule l'écart en euros et en pourcentage pour chaque poste.
3. Retiens les variations au-delà des seuils de la fiche cabinet (à défaut, 10 % et un montant significatif pour le dossier).
4. Pour chacune, cherche l'explication dans le grand livre : nouvelle écriture importante, opération qui manque, changement de rythme, reclassement. Cite l'écriture qui l'explique.
5. Vérifie les grands ratios : marge, poids des salaires, délais de paiement des clients et des fournisseurs. Signale ce qui change nettement.
6. Ce qui reste inexpliqué devient une question à poser au client.`,
        `1. Les chiffres clés N et N-1.
2. Un tableau : Poste | N | N-1 | Écart en euros | Écart en % | Explication | Statut (OK ou À vérifier).
3. Les questions à poser au client.`,
        `- Une variation sans explication trouvée reste « à vérifier » : n'invente pas de cause.`
      ),
    },
  },
  {
    id: "inventaire",
    name: "Inventaire",
    pole: "revision",
    mode: "centrale",
    mission: "Passe dans votre logiciel les écritures d'inventaire validées : charges à payer, produits constatés d'avance, dotations.",
  },
  {
    id: "justificatifs",
    name: "Justificatifs",
    pole: "revision",
    mode: "centrale",
    mission: "Range les pièces de révision dans la GED et les rattache aux comptes du dossier de travail.",
  },
  {
    id: "attente",
    name: "Comptes d'attente",
    pole: "revision",
    mode: "centrale",
    mission: "Surveille chaque semaine les comptes d'attente de tous les dossiers et prépare de quoi les solder.",
  },

  /* Fiscal */
  {
    id: "tva",
    name: "TVA",
    pole: "fiscal",
    mode: "installer",
    mission: "Rapproche les déclarations et la comptabilité, et signale les écarts.",
    skill: {
      name: "rapprochement-tva",
      description:
        "Rapproche les déclarations de TVA d'un dossier et la comptabilité (chiffre d'affaires, TVA collectée, TVA déductible) et signale chaque écart. À utiliser chaque mois ou avant le bilan.",
      body: body(
        "Rapprochement de la TVA",
        "Tu rapproches les déclarations de TVA du dossier et la comptabilité, et tu signales chaque écart à expliquer.",
        `- les déclarations de TVA de la période (exports ou PDF) ;
- la balance ou le grand livre des comptes de chiffre d'affaires (70), de TVA collectée (4457) et de TVA déductible (4456) ;
- le régime de TVA du dossier : mensuel, trimestriel ou annuel, sur les débits ou sur les encaissements.`,
        `1. Vérifie que les déclarations couvrent toute la période et note celles qui manquent.
2. Période par période, compare le chiffre d'affaires déclaré et le chiffre d'affaires comptabilisé, taux par taux. Pour un dossier soumis à la TVA sur les encaissements, rapproche les encaissements, pas la facturation.
3. Compare la TVA collectée déclarée au compte de TVA collectée, puis la TVA déductible déclarée au compte de TVA déductible (biens et services, immobilisations).
4. Vérifie les reports : crédit de TVA reporté d'une déclaration à l'autre, remboursements demandés.
5. Repère les cas qui demandent une attention : autoliquidation, opérations intracommunautaires, ventes à plusieurs taux, TVA non récupérable.
6. Pour chaque écart : l'explication la plus probable (décalage de période, facture oubliée, erreur de taux, avoir) et l'action proposée. Pour une règle de TVA, lis la source et cite la référence du BOFiP.`,
        `1. La synthèse : chiffre d'affaires déclaré et comptabilisé, écart de TVA due.
2. Un tableau par période : Période | CA déclaré | CA en compta | TVA collectée déclarée | TVA collectée en compta | TVA déductible déclarée | TVA déductible en compta | Statut.
3. Les écarts à expliquer : Période | Nature | Montant | Explication probable | Référence | Action proposée | Priorité.`,
        `- Tu ne prépares ni ne déposes de déclaration rectificative : tu signales l'écart, l'expert-comptable décide.
- Un écart inexpliqué reste inexpliqué.`
      ),
    },
  },
  {
    id: "liasse",
    name: "Liasse",
    pole: "fiscal",
    mode: "installer",
    mission: "Prépare les retraitements fiscaux du résultat, avec la référence du BOFiP pour chacun.",
    skill: {
      name: "retraitements-fiscaux",
      description:
        "Prépare le passage du résultat comptable au résultat fiscal d'un dossier (réintégrations et déductions à examiner) avec la référence BOFiP de chacune. À utiliser avant la liasse.",
      body: body(
        "Retraitements fiscaux",
        "Tu prépares le passage du résultat comptable au résultat fiscal : les réintégrations et les déductions à examiner, avec la référence de chacune.",
        `- la balance de clôture et le grand livre des comptes de charges et de produits ;
- le régime fiscal du dossier (impôt sur les sociétés ou impôt sur le revenu) ;
- les retraitements de l'exercice précédent, s'ils sont disponibles.`,
        `1. Pars du résultat comptable de la balance.
2. Passe en revue les charges qui demandent souvent un examen : amendes et pénalités, impôt sur les sociétés comptabilisé, amortissements des véhicules de tourisme au-delà du plafond, dépenses somptuaires, provisions, intérêts des comptes courants d'associés au-delà du taux admis.
3. Repère les déductions possibles : produits déjà imposés ou exonérés, reprises de provisions réintégrées auparavant, régimes particuliers signalés dans le dossier.
4. Pour chaque retraitement, lis la règle avant de conclure et donne la référence (BOFiP ou article du code général des impôts) avec le lien. Reprends les retraitements de l'exercice précédent et dis s'ils se retrouvent cette année.
5. Un taux ou un plafond qui dépend de l'exercice (comptes courants d'associés, véhicules) se lit dans la source pour la date de clôture du dossier. S'il n'est pas encore publié, écris-le.
6. Calcule le résultat fiscal estimé.`,
        `1. Le passage : résultat comptable, réintégrations, déductions, résultat fiscal estimé.
2. Un tableau : Nature | Compte | Montant | Sens (réintégration ou déduction) | Référence | Statut (OK ou À vérifier).
3. Les points à trancher par l'expert-comptable.`,
        `- Tu ne remplis pas la liasse et tu ne déposes rien : tu prépares les retraitements, l'expert-comptable décide.
- Jamais de taux ni de plafond de mémoire : sans source lue, le montant est « à vérifier ».`
      ),
    },
  },
  {
    id: "declarations",
    name: "Déclarations",
    pole: "fiscal",
    mode: "centrale",
    mission: "Prépare la déclaration de TVA dans votre logiciel ; elle n'est déposée qu'après votre validation.",
  },
  {
    id: "echeancier",
    name: "Échéancier",
    pole: "fiscal",
    mode: "centrale",
    mission: "Suit chaque jour les échéances fiscales de tous les dossiers et prévient le collaborateur en charge.",
  },
  {
    id: "veille",
    name: "Veille fiscale",
    pole: "fiscal",
    mode: "centrale",
    mission: "Lit chaque jour les nouveautés du BOFiP et signale les dossiers concernés.",
  },

  /* Social */
  {
    id: "paie",
    name: "Paie",
    pole: "social",
    mode: "installer",
    mission: "Contrôle les bulletins du mois avant l'envoi.",
    skill: {
      name: "controle-bulletins-paie",
      description:
        "Contrôle les bulletins de paie du mois avant leur envoi (écarts avec le mois précédent, variables reçues, valeurs légales en vigueur) et liste ce qui doit être corrigé. À utiliser chaque mois.",
      body: body(
        "Contrôle des bulletins de paie",
        "Tu contrôles les bulletins du mois avant leur envoi : tu compares au mois précédent, tu rapproches les variables reçues et tu listes ce qui doit être corrigé.",
        `- les bulletins ou le journal de paie du mois, et ceux du mois précédent ;
- les variables transmises par le client (heures, absences, primes, entrées et sorties) ;
- la convention collective du dossier (IDCC) ;
- l'écart de salaire à signaler (fiche cabinet).`,
        `1. Vérifie que chaque salarié présent le mois précédent a un bulletin, sauf sortie connue, et que chaque entrée du mois en a un.
2. Salarié par salarié, compare le brut, le net à payer et les heures au mois précédent. Retiens les écarts au-delà du seuil de la fiche cabinet (à défaut, 5 %).
3. Rapproche chaque écart des variables reçues : une prime, une absence ou des heures supplémentaires doivent l'expliquer. Sinon, c'est une anomalie.
4. Contrôle les valeurs qui changent par décret, par arrêté ou par avenant : SMIC, plafond de la sécurité sociale, minima de la convention collective. Lis la valeur en vigueur dans la source pour le mois de paie et note sa date et son lien.
5. Vérifie les cas particuliers du mois : entrée ou sortie en cours de mois, arrêt de travail, congés payés, temps partiel.
6. Classe : Haute (à corriger avant l'envoi), Moyenne (à vérifier), Basse (à documenter).`,
        `1. La synthèse : bulletins contrôlés, anomalies, dont à corriger avant l'envoi.
2. Un tableau : Matricule | Rubrique | Mois précédent | Ce mois | Écart | Ce qui pose question | Priorité.
3. Les valeurs légales utilisées, avec leur source et leur date.`,
        `- Identifie les salariés par leur matricule, jamais par leur numéro de sécurité sociale.
- Tu ne modifies aucun bulletin et tu n'envoies rien : le gestionnaire de paie corrige et valide.`
      ),
    },
  },
  {
    id: "convention",
    name: "Convention collective",
    pole: "social",
    mode: "installer",
    mission: "Répond aux questions sociales des clients avec le code du travail, la convention collective et le BOSS.",
    skill: {
      name: "questions-sociales",
      description:
        "Répond aux questions sociales d'un client (congés, préavis, heures supplémentaires, indemnités, embauche) avec le code du travail, sa convention collective et le BOSS, sources à l'appui.",
      body: body(
        "Réponse à une question sociale",
        "Tu réponds aux questions sociales d'un client (congés, préavis, heures supplémentaires, indemnités, embauche) en t'appuyant sur le code du travail, la convention collective du dossier et le BOSS.",
        `- la question du client, telle qu'il l'a posée ;
- la convention collective du dossier (IDCC), dans le logiciel de paie ou la fiche du dossier ;
- les faits utiles : ancienneté, statut, temps de travail, dates.`,
        `1. Reformule la question en une phrase et liste les faits qui manquent pour répondre.
2. Lis les textes : le code du travail, la convention collective du dossier et ses avenants, puis le BOSS pour les cotisations et les exonérations.
3. Quand la convention est plus favorable que le code du travail, applique-la et dis-le.
4. Donne la réponse courte, puis le raisonnement, avec la référence et le lien de chaque texte.
5. Liste ce qu'il faut vérifier avant de répondre : accord d'entreprise, usage, contrat de travail.
6. Rédige le brouillon de réponse au client, au ton de la fiche cabinet, sans jargon.`,
        `1. La réponse courte, en 2 phrases.
2. Ce que disent les textes, avec les références et les liens.
3. Ce qu'il faut vérifier.
4. Le brouillon de réponse au client.`,
        `- Un texte non lu est « à vérifier » : jamais de réponse de mémoire.
- Une question qui touche à un litige, un licenciement ou une rupture conventionnelle va à l'expert-comptable : dis-le dans la réponse.`
      ),
    },
  },
  {
    id: "variables",
    name: "Variables",
    pole: "social",
    mode: "centrale",
    mission: "Collecte les variables de paie auprès des clients et les saisit dans votre logiciel de paie.",
  },
  {
    id: "dsn",
    name: "DSN",
    pole: "social",
    mode: "centrale",
    mission: "Vérifie chaque mois les comptes rendus de la DSN et signale les anomalies à corriger.",
  },
  {
    id: "entrees-sorties",
    name: "Entrées et sorties",
    pole: "social",
    mode: "centrale",
    mission: "Prépare les documents d'embauche et de départ dans votre logiciel de paie, à partir de la demande du client.",
  },

  /* Relation client */
  {
    id: "rdv-bilan",
    name: "Rendez-vous bilan",
    pole: "client",
    mode: "installer",
    mission: "Prépare la synthèse à présenter au client.",
    skill: {
      name: "synthese-rdv-bilan",
      description:
        "Prépare le rendez-vous bilan d'un client, avec la synthèse d'une page à lui présenter (3 messages, chiffres clés, échéances) et la fiche de préparation du collaborateur.",
      body: body(
        "Synthèse du rendez-vous bilan",
        "Tu prépares le rendez-vous bilan : une synthèse d'une page à présenter au client, et une fiche de préparation pour le collaborateur.",
        `- les comptes annuels de l'exercice et ceux de l'exercice précédent (ou les balances) ;
- les points relevés pendant la révision, s'ils existent ;
- les prochaines échéances du dossier (impôts, emprunts, approbation des comptes) ;
- le plan habituel de la synthèse (fiche cabinet).`,
        `1. Calcule les chiffres clés N et N-1 : chiffre d'affaires, marge, résultat, trésorerie de fin d'exercice, capitaux propres, endettement.
2. Choisis les 3 messages qui comptent pour ce client, en une phrase chacun, avec le chiffre qui les montre. Écris pour un dirigeant, sans jargon comptable.
3. Liste les points d'attention : trésorerie, dépendance à un client, charges qui montent, échéances lourdes.
4. Note les prochaines échéances avec leur date.
5. Pour le collaborateur, à part : les questions à poser, les sujets sensibles, et les besoins que le client pourrait avoir (rémunération du dirigeant, investissement, prévisionnel).`,
        `1. La synthèse client, une page : les 3 messages, les chiffres clés, les points d'attention, les prochaines échéances.
2. La fiche de préparation du collaborateur.`,
        `- Aucun conseil fiscal ou patrimonial chiffré dans la synthèse : tu le notes dans la fiche de préparation, l'expert-comptable décide.
- La synthèse ne sort qu'avec des comptes validés.`
      ),
    },
  },
  {
    id: "reponses",
    name: "Réponses clients",
    pole: "client",
    mode: "installer",
    mission: "Prépare la réponse aux questions des clients, au ton du cabinet, avec la source.",
    skill: {
      name: "reponses-clients",
      description:
        "Prépare la réponse aux mails des clients du cabinet, au ton du cabinet, à partir des données du dossier et des sources officielles. À utiliser chaque matin.",
      body: body(
        "Réponses aux clients",
        "Tu prépares la réponse aux questions des clients, au ton du cabinet, avec la source de chaque point.",
        `- le mail du client, ou la conversation entière ;
- les données du dossier utiles à la réponse (connecteur ou exports) ;
- les modèles et le ton de la fiche cabinet.`,
        `1. Repère ce que demande le client, point par point, et ce qui est urgent.
2. Cherche la réponse dans le dossier d'abord : chiffres, échéances, documents déjà envoyés.
3. Pour une règle fiscale ou sociale, lis la source avant de répondre et garde la référence pour le collaborateur.
4. Rédige une réponse courte et claire, au ton de la fiche cabinet : la réponse d'abord, puis ce que le client doit faire, avec une date.
5. Si la question dépasse la mission ou demande l'avis de l'expert-comptable, écris-le dans le brouillon et signale-le.`,
        `1. Un brouillon de réponse par mail.
2. Sous chaque brouillon, pour le collaborateur : les sources et ce qui reste à vérifier.`,
        `- Tu n'envoies rien : le collaborateur relit et envoie.
- Ne promets ni délai ni montant d'impôt qui ne figure pas dans le dossier.`
      ),
    },
  },
  {
    id: "tri",
    name: "Tri des mails",
    pole: "client",
    mode: "centrale",
    mission: "Trie chaque matin la boîte du cabinet, range les pièces reçues dans le bon dossier et prépare les réponses.",
  },
  {
    id: "relances",
    name: "Relances",
    pole: "client",
    mode: "centrale",
    mission: "Relance les clients pour les pièces et les honoraires, au ton du cabinet, après votre accord.",
  },
  {
    id: "tableau-de-bord",
    name: "Tableau de bord",
    pole: "client",
    mode: "centrale",
    mission: "Prépare chaque mois les chiffres clés de chaque client et les dépose sur son espace, après relecture.",
  },
];

/* ─────────────────────────────── Les 12 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    pole: "production",
    title: "Les opérations bancaires sans justificatif",
    prompt: `Dossier [nom du client], période du [date] au [date]. Voici les opérations bancaires et la liste des pièces reçues. Liste les opérations sans pièce au-dessus de [montant] €, regroupées par tiers, de la plus grosse à la plus petite. Pour chacune : la pièce à demander. Puis rédige le mail de relance au client : une liste courte, une date de retour, au vouvoiement. N'envoie rien.`,
  },
  {
    number: "02",
    pole: "production",
    title: "Les factures qui reviennent et qui manquent",
    prompt: `Voici le grand livre des 12 derniers mois du dossier [nom du client] et les pièces de [mois]. Repère les dépenses et les recettes qui reviennent chaque mois (loyer, abonnements, énergie, assurances, honoraires) et qui manquent sur [mois]. Pour chacune : le montant habituel, le dernier mois où elle apparaît et la pièce à demander. N'invente aucun montant.`,
  },
  {
    number: "03",
    pole: "production",
    title: "Le planning de la saison des bilans",
    prompt: `Voici la liste des dossiers du cabinet avec leur date de clôture, le collaborateur en charge et l'état d'avancement. Pour les dossiers clos au [date], classe-les par urgence : date limite de dépôt, pièces manquantes, taille du dossier. Fais un planning semaine par semaine pour chaque collaborateur et signale les semaines surchargées. Un tableau, puis 5 lignes pour l'expert-comptable.`,
  },
  {
    number: "04",
    pole: "revision",
    title: "Les comptes d'attente à solder avant le bilan",
    prompt: `Voici la balance générale du dossier [nom du client] au [date]. Liste les comptes d'attente et transitoires qui ne sont pas soldés (comptes 47 et virements internes 58). Pour chacun : le solde, depuis quand il traîne si le grand livre le montre, l'explication la plus probable et la pièce ou la réponse à obtenir pour le solder. Classe du plus gros au plus petit montant. Écris « inconnue » quand les données ne permettent pas de conclure.`,
  },
  {
    number: "05",
    pole: "revision",
    title: "Les soldes anormaux de la balance",
    prompt: `Voici la balance générale du dossier [nom du client] au [date]. Liste les soldes de sens anormal : clients créditeurs, fournisseurs débiteurs, caisse créditrice, banque créditrice, comptes de charges créditeurs, comptes de produits débiteurs. Pour chacun : le solde, l'explication la plus probable et la vérification à faire dans le grand livre. N'invente aucune explication.`,
  },
  {
    number: "06",
    pole: "revision",
    title: "Les charges et produits à rattacher à l'exercice",
    prompt: `Clôture au [date] du dossier [nom du client]. Voici le grand livre de l'exercice et les factures reçues ou émises depuis la clôture. Repère les factures à recevoir (charges à payer), les factures à établir (produits à recevoir) et les charges et produits qui couvrent une période après la clôture (constatés d'avance). Pour chacun : le montant, le calcul et l'écriture à proposer. Je valide avant toute saisie.`,
  },
  {
    number: "07",
    pole: "fiscal",
    title: "Le chiffre d'affaires déclaré et le chiffre d'affaires comptabilisé",
    prompt: `Voici les déclarations de TVA de l'exercice du dossier [nom du client] et le grand livre des comptes 70, 4457 et 4456. Le dossier est soumis à la TVA sur [les débits ou les encaissements]. Rapproche, période par période, le chiffre d'affaires déclaré et le chiffre d'affaires comptabilisé, puis la TVA déclarée et la TVA comptabilisée. Un tableau des écarts, avec l'explication la plus probable de chacun.`,
  },
  {
    number: "08",
    pole: "fiscal",
    title: "Une question fiscale, avec la référence du BOFiP",
    prompt: `Question d'un client : [la question]. Avant de répondre, lis le BOFiP avec le connecteur de sources officielles, ou sur bofip.impots.gouv.fr. Donne la réponse courte, la référence BOI et le lien, puis ce qu'il faut vérifier dans le dossier. Si tu ne trouves pas la source, dis-le : ne réponds pas de mémoire.`,
  },
  {
    number: "09",
    pole: "social",
    title: "Les écarts de paie d'un mois sur l'autre",
    prompt: `Voici le journal de paie de [mois] et celui du mois précédent pour le dossier [nom du client], et les variables transmises par le client. Pour chaque salarié, désigné par son matricule : l'écart de brut et de net à payer, et la variable qui l'explique. Liste à part les écarts sans explication. N'affiche aucun numéro de sécurité sociale.`,
  },
  {
    number: "10",
    pole: "social",
    title: "Une question sociale, avec le BOSS et la convention collective",
    prompt: `Question d'un client dont la convention collective est [IDCC ou nom] : [la question]. Lis le code du travail, la convention collective et le BOSS, avec le connecteur de sources officielles ou sur legifrance.gouv.fr et boss.gouv.fr. Donne la réponse courte, les références et les liens, et dis si la convention est plus favorable que le code. Puis un brouillon de réponse au client, sans jargon.`,
  },
  {
    number: "11",
    pole: "client",
    title: "Le bilan en 5 lignes pour le dirigeant",
    prompt: `Voici les comptes annuels [AAAA] et [AAAA-1] du dossier [nom du client]. Écris 5 lignes pour le dirigeant, sans jargon : ce qui s'est passé cette année, avec 3 chiffres au plus, ce qui mérite son attention et la question à se poser pour l'an prochain. Puis le tableau des chiffres clés N et N-1.`,
  },
  {
    number: "12",
    pole: "client",
    title: "La réponse à un mail client, au ton du cabinet",
    prompt: `Voici le mail d'un client et notre fiche cabinet. Prépare la réponse : la réponse d'abord, puis ce que le client doit faire et pour quand. Ton : [vouvoiement, direct et chaleureux]. 120 mots au plus. Liste à part, pour moi, ce que tu as dû supposer et ce qui reste à vérifier.`,
  },
];

/* ─────────────────────────────── Les 8 routines ─────────────────────────────── */

const ROUTINES: Routine[] = [
  {
    number: "01",
    title: "Le dossier de bilan du matin",
    agents: ["Révision", "TVA", "Rendez-vous bilan"],
    quand: "Chaque jour ouvré à 7 h",
    frequence: "Jours ouvrés",
    prompt: `Lis le planning des bilans dans [fichier du planning] et prends le premier dossier au statut « à réviser ». Avec le connecteur [nom de votre logiciel] : utilise la compétence revision-par-cycle, puis rapprochement-tva sur l'exercice, puis synthese-rdv-bilan. Écris en tête le nom du dossier et ce qui bloque. Prépare seulement : n'écris rien dans le logiciel et n'envoie rien au client.`,
  },
  {
    number: "02",
    title: "Les pièces manquantes du lundi",
    agents: ["Collecte"],
    quand: "Chaque lundi à 8 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence collecte-pieces-dossier sur [la liste des dossiers]. Lis les opérations bancaires de la semaine passée avec le connecteur [nom de votre logiciel]. Pour chaque dossier, liste les pièces à demander et prépare le mail de relance. Commence par les dossiers dont la TVA tombe dans les 15 prochains jours. Prépare seulement : n'envoie rien.`,
  },
  {
    number: "03",
    title: "La banque du mercredi",
    agents: ["Rapprochement"],
    quand: "Chaque mercredi à 8 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence rapprochement-banque-dossier sur [la liste des dossiers]. Lis les relevés et le compte de banque avec le connecteur [nom de votre logiciel]. Pour chaque dossier : l'écart résiduel et les opérations en suspens depuis plus de 30 jours. Commence par les dossiers où l'écart n'est pas nul. Prépare seulement : ne passe aucune écriture.`,
  },
  {
    number: "04",
    title: "Les comptes d'attente du vendredi",
    agents: ["Révision"],
    quand: "Chaque vendredi à 14 h",
    frequence: "Chaque semaine",
    prompt: `Utilise la compétence revision-par-cycle, seulement pour les comptes d'attente (47) et les virements internes (58) non soldés, sur [la liste des dossiers]. Lis les balances avec le connecteur [nom de votre logiciel]. Pour chaque compte non soldé : le montant, depuis quand, l'explication probable et la question à poser au client. Prépare seulement.`,
  },
  {
    number: "05",
    title: "La TVA du mois",
    agents: ["TVA"],
    quand: "Le troisième jour ouvré du mois, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le troisième jour ouvré du mois, réponds seulement « Pas de contrôle de TVA aujourd'hui » et arrête-toi. Sinon : utilise la compétence rapprochement-tva sur la période qui vient de se terminer, pour [la liste des dossiers à déclarer ce mois-ci]. Lis les données avec le connecteur [nom de votre logiciel]. Liste les dossiers prêts à déclarer et ceux qui ont un écart à expliquer. Ne dépose rien.`,
  },
  {
    number: "06",
    title: "La paie avant l'envoi",
    agents: ["Paie"],
    quand: "Le jour du contrôle de la paie, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le jour du contrôle de la paie indiqué dans la fiche cabinet, réponds seulement « Pas de contrôle de paie aujourd'hui » et arrête-toi. Sinon : utilise la compétence controle-bulletins-paie sur le mois en cours, pour [la liste des dossiers paie]. Lis les bulletins avec le connecteur [nom de votre logiciel de paie] ou dans [dossier des exports]. Commence par les anomalies à corriger avant l'envoi. Ne modifie aucun bulletin et n'envoie rien.`,
  },
  {
    number: "07",
    title: "Les questions clients du matin",
    agents: ["Réponses clients"],
    quand: "Chaque jour ouvré à 8 h 30",
    frequence: "Jours ouvrés",
    prompt: `Lis les mails reçus des clients depuis hier avec le connecteur [Gmail ou Outlook]. Utilise la compétence reponses-clients : un brouillon de réponse par question, au ton de la fiche cabinet, avec les sources pour moi. Classe les questions urgentes en premier. Ne réponds à aucun mail : je relis et j'envoie moi-même.`,
  },
  {
    number: "08",
    title: "Ce qui a changé au BOFiP et au BOSS",
    agents: ["TVA", "Liasse", "Paie", "Convention collective"],
    quand: "Chaque lundi à 7 h 30",
    frequence: "Chaque semaine",
    prompt: `Avec le connecteur de sources officielles (sinon bofip.impots.gouv.fr et boss.gouv.fr), liste ce qui a changé depuis lundi dernier au BOFiP et au BOSS. Pour chaque nouveauté : ce qui change, en 2 lignes, la référence et le lien, et les agents concernés (TVA, Liasse, Paie, Convention collective). Signale en tête tout changement d'une valeur utilisée en paie, comme le SMIC ou le plafond de la sécurité sociale. Rien d'autre.`,
  },
];

/* ─────────────────────────────── Les 5 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    pole: "production",
    title: "La collecte du mois",
    steps: [
      { agent: "Tri des mails", mode: "centrale", text: "Les pièces reçues par mail sont rangées dans le bon dossier." },
      { agent: "Collecte", mode: "installer", text: "Les pièces qui manquent encore, et la relance prête." },
      { agent: "Relances", mode: "centrale", text: "La relance part au client, après votre accord." },
      { agent: "Saisie", mode: "centrale", text: "Les pièces reçues sont saisies et validées." },
      { agent: "Rapprochement", mode: "installer", text: "La banque est rapprochée, les écarts expliqués." },
    ],
    prompt: `Lance la collecte de [mois] pour le dossier [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Liste les pièces reçues ce mois-ci dans [GED ou dossier partagé].
2. Compétence collecte-pieces-dossier : les pièces qui manquent et le mail de relance.
3. Je relis et j'envoie la relance moi-même.
4. Liste les pièces reçues qui ne semblent pas encore saisies.
5. Compétence rapprochement-banque-dossier.
N'écris rien dans le logiciel : la saisie se fait dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "02",
    pole: "revision",
    title: "Le dossier de bilan",
    steps: [
      { agent: "Révision", mode: "installer", text: "Les cycles passés un par un, les points à justifier." },
      { agent: "Variations", mode: "installer", text: "Les variations N / N-1 expliquées." },
      { agent: "TVA", mode: "installer", text: "La TVA de l'exercice rapprochée." },
      { agent: "Inventaire", mode: "centrale", text: "Les écritures d'inventaire validées passées dans le logiciel." },
      { agent: "Liasse", mode: "installer", text: "Les retraitements fiscaux préparés, avec leur référence." },
      { agent: "Rendez-vous bilan", mode: "installer", text: "La synthèse pour le client, prête." },
    ],
    prompt: `Lance le dossier de bilan de [nom du client], clôture au [date]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence revision-par-cycle.
2. Compétence revue-analytique-n1.
3. Compétence rapprochement-tva sur l'exercice.
4. Liste les écritures d'inventaire à passer (charges à payer, produits constatés d'avance, dotations), avec leur calcul.
5. Compétence retraitements-fiscaux, une fois les écritures d'inventaire passées.
6. Compétence synthese-rdv-bilan.
N'écris rien dans le logiciel : les écritures se passent dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "03",
    pole: "fiscal",
    title: "La TVA du mois",
    steps: [
      { agent: "Collecte", mode: "installer", text: "Les pièces de la période sont là." },
      { agent: "Saisie", mode: "centrale", text: "La période est saisie." },
      { agent: "TVA", mode: "installer", text: "Le chiffre d'affaires et la TVA sont rapprochés, les écarts expliqués." },
      { agent: "Déclarations", mode: "centrale", text: "La déclaration est préparée dans le logiciel, déposée après votre validation." },
    ],
    prompt: `Lance la TVA de [période] pour le dossier [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence collecte-pieces-dossier, sur la période.
2. Liste les pièces de la période qui ne semblent pas encore saisies.
3. Compétence rapprochement-tva.
4. Prépare le récapitulatif des montants à déclarer, ligne par ligne.
Ne dépose rien : la déclaration se prépare et se dépose dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "04",
    pole: "social",
    title: "La paie du mois",
    steps: [
      { agent: "Variables", mode: "centrale", text: "Les variables du client sont reçues et saisies." },
      { agent: "Paie", mode: "installer", text: "Les bulletins sont contrôlés avant l'envoi." },
      { agent: "DSN", mode: "centrale", text: "Les comptes rendus de la DSN sont vérifiés." },
      { agent: "Convention collective", mode: "installer", text: "Les questions du client sur sa paie ont leur réponse, avec les textes." },
    ],
    prompt: `Lance la paie de [mois] pour le dossier [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Liste les variables reçues du client et celles qui manquent.
2. Compétence controle-bulletins-paie.
3. Liste les points à vérifier dans les comptes rendus de la DSN que je te dépose.
4. Compétence questions-sociales, pour chaque question du client.
Ne modifie aucun bulletin et n'envoie rien : la paie se saisit dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "05",
    pole: "client",
    title: "Le rendez-vous bilan",
    steps: [
      { agent: "Variations", mode: "installer", text: "Les variations à expliquer au client." },
      { agent: "Rendez-vous bilan", mode: "installer", text: "La synthèse d'une page et la fiche de préparation." },
      { agent: "Réponses clients", mode: "installer", text: "Le compte rendu du rendez-vous, en brouillon." },
      { agent: "Tableau de bord", mode: "centrale", text: "Les chiffres clés déposés sur l'espace du client." },
    ],
    prompt: `Prépare le rendez-vous bilan de [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence revue-analytique-n1.
2. Compétence synthese-rdv-bilan.
3. Après le rendez-vous, à partir de mes notes : compétence reponses-clients pour le compte rendu au client.
4. Liste les chiffres clés à déposer sur l'espace du client.
N'envoie rien : je relis et j'envoie moi-même.`,
  },
];

/* ─────────────────────────────── La fiche cabinet ─────────────────────────────── */

export const FICHE_CABINET = `# Fiche cabinet

À remplir une seule fois. Tous les agents la lisent avant de travailler.
Remplacez les [crochets]. N'y mettez ni mot de passe, ni code d'accès, ni donnée de client.

## Le cabinet

- Nom : [nom du cabinet]
- Équipe : [nombre d'experts-comptables et de collaborateurs]
- Missions : [tenue, révision, paie, juridique, conseil]
- Clientèle : [TPE, professions libérales, commerces, BTP, associations…]

## Vos logiciels

- Production comptable : [Pennylane, ACD, Sage, Cegid, MyUnisoft, Tiime, Quadratus…]
- Révision : [outil ou dossier de travail]
- Paie : [logiciel]
- Collecte des pièces et GED : [outil]
- Messagerie : [Outlook, Gmail]

## Vos méthodes

- Opération bancaire sans pièce à réclamer : au-delà de [montant] €
- Écart de rapprochement toléré : [montant] €
- Variation N / N-1 à commenter : au-delà de [pourcentage] % et [montant] €
- Cycles révisés, dans l'ordre : [trésorerie, clients, fournisseurs, immobilisations, stocks, social, fiscal, capitaux propres, autres]
- Pièces de fin d'exercice demandées à tous les clients : [liste]
- Contrôle de la paie : le [jour] de chaque mois ; écart de salaire à signaler au-delà de [pourcentage] %
- Plan de comptes : [standard, ou particularités du cabinet ; comptes d'attente utilisés]

## Vos modèles de lettres

- Relance des pièces : [collez votre modèle, ou décrivez-le]
- Synthèse du rendez-vous bilan : [votre plan habituel]
- Réponse aux clients : [formule d'appel, signature, délai de réponse annoncé]
- Ton : [vouvoiement ou tutoiement selon le client ; formel, direct, chaleureux]

## Ce que les agents lisent dans chaque dossier

Dans le logiciel, ou à préciser dans la conversation : la date de clôture, le régime de TVA, le régime fiscal, la convention collective (IDCC), le collaborateur en charge.

## Les règles de la maison

- Qui valide quoi : [le collaborateur relit, l'expert-comptable valide les écritures, les déclarations et les envois]
- Ce qu'on ne promet jamais par écrit : [délais, montants d'impôt…]
- Ce que l'IA ne fait jamais seule : écrire dans un dossier, déposer une déclaration, envoyer un mail à un client.
`;

/* ─────────────────────────────── Fichiers à télécharger ─────────────────────────────── */

/** Compétence finale : typographie française, et la section Livrable avant les limites */
function frSkill(s: Skill, agent: string): Skill {
  const livrables = LIVRABLES[s.name];
  if (!livrables) throw new Error(`Livrable manquant pour ${s.name}`);
  return { name: s.name, description: fr(s.description), body: fr(s.body.replace("## Limites", `${sectionLivrable(livrables, agent)}## Limites`)) };
}

/** Les 25 agents, typographie française appliquée (page et fichiers téléchargés identiques) */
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
  return `# Le cabinet d'expertise comptable dans Claude

5 pôles, 25 agents, 50 ressources. Par Espoir Mwami, Althoce.
La page complète : https://guide-gratuit-pi.vercel.app${BASE}

## Par où commencer

1. Remplissez fiche-cabinet.md et ajoutez-la à un projet Claude « Cabinet ».
2. Branchez votre logiciel de production, ou préparez les exports du dossier (balance, grand livre, relevés bancaires, déclarations de TVA, journal de paie).
3. Installez trois agents pour commencer : Révision, TVA et Rendez-vous bilan.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 10 agents à installer

${installer}

Chaque agent livre un fichier propre (Excel ou Word) : le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Sur La Centrale : ces 15 agents, et bien d'autres

Ils agissent directement dans vos logiciels. Ils tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce : hébergée en France ou sur vos propres serveurs, avec des modèles open source par défaut. Plus besoin de passer par Claude : tout passe par une seule plateforme.
Démo gratuite de 30 minutes : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

${centrale}

## Le reste du dossier

- prompts.md : les 12 prompts
- routines.md : les 8 routines à programmer dans Claude
- workflows.md : les 5 workflows

L'IA prépare, vous validez. Rien n'entre dans un dossier sans votre accord.
`;
}

function promptsMd(): string {
  return `# Les 12 prompts\n\nRemplacez les [crochets], déposez les fichiers du dossier dans la conversation et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${poleTitle(p.pole)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function routinesMd(): string {
  return `# Les 8 routines\n\nDans Claude, demandez une tâche programmée et collez le texte de la routine. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase arrête la tâche les autres jours.\nOffres payantes de Claude uniquement. Les routines tournent dans le cloud, ordinateur éteint.\n\n${ROUTINES.map(
    (r) => `## ${r.number}. ${r.title}\n\nAgents : ${r.agents.join(", ")}\nQuand : ${r.quand}\nFréquence à choisir : ${r.frequence}\n\n${r.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 5 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Les étapes marquées « La Centrale » agissent dans vos logiciels : dans Claude, vous les faites vous-même.\n\n${WORKFLOWS.map(
    (w) =>
      `## ${w.number}. ${w.title} (${poleTitle(w.pole)})\n\n${w.steps
        .map((s, i) => `${i + 1}. ${s.agent}${s.mode === "centrale" ? " (La Centrale)" : ""} : ${s.text}`)
        .join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 10 agents, la fiche cabinet, les prompts, les routines et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: `${SLUG}/LISEZ-MOI.md`, data: fr(lisezMoi()) },
    { path: `${SLUG}/fiche-cabinet.md`, data: fr(FICHE_CABINET) },
    ...SKILL_AGENTS.map((a) => ({ path: `${SLUG}/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: `${SLUG}/prompts.md`, data: fr(promptsMd()) },
    { path: `${SLUG}/routines.md`, data: fr(routinesMd()) },
    { path: `${SLUG}/workflows.md`, data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const CABINET_EC = {
  slug: SLUG,
  metaTitle: fr("Le cabinet d'expertise comptable dans Claude : 5 pôles, 25 agents, 50 ressources"),
  metaDescription: fr(
    "Production, révision, fiscal, social, relation client : 10 agents à installer dans Claude, 12 prompts, 8 routines, 5 workflows et la fiche cabinet. Les 15 agents qui agissent dans vos logiciels tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce."
  ),
  eyebrow: fr("Ressource gratuite · Cabinet d'expertise comptable"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Votre cabinet d'expertise comptable dans Claude : <accent>5\u00a0pôles, 25\u00a0agents.</accent>"),
  subtitle: fr(
    "Pour les experts-comptables, dirigeants de cabinet et collaborateurs qui veulent passer la saison des bilans autrement. 50 ressources : 10 agents à installer dans Claude, 12 prompts, 8 routines et 5 workflows, avec la fiche cabinet que tous les agents lisent. Les 15 agents qui agissent dans vos logiciels (saisie, lettrage, déclarations, envois aux clients) tournent sur La Centrale, notre plateforme d'IA souveraine."
  ),
  promises: ["10 agents prêts à installer", "12 prompts, 8 routines, 5 workflows", "La fiche cabinet", "Démo de La Centrale, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo de La Centrale"),
  stats: [
    ["5", "pôles"],
    ["25", "agents"],
    ["50", "ressources"],
  ] as const,

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Remplissez la fiche cabinet"),
        text: fr("Vos logiciels, vos méthodes, vos modèles de lettres : une seule fois. Ajoutez-la à un projet Claude « Cabinet » : tous les agents la lisent et travaillent à votre façon."),
      },
      {
        title: fr("Branchez votre logiciel"),
        text: fr("Avec un connecteur, les agents lisent les vrais chiffres du dossier, et le BOFiP et le BOSS pour une question fiscale ou sociale. Sans connecteur, ils travaillent sur vos exports."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Révision, TVA et Rendez-vous bilan : le dossier de bilan, de la révision à la synthèse pour le client. Ajoutez la routine du matin, puis les autres agents à votre rythme."),
      },
    ],
  },

  fiche: {
    title: fr("La fiche cabinet, remplie une seule fois"),
    text: fr(
      "C'est elle qui évite de tout réexpliquer à chaque dossier. Les agents y lisent vos logiciels, vos seuils, l'ordre de vos cycles de révision, vos modèles de lettres et qui valide quoi."
    ),
    steps: [
      fr("Téléchargez la fiche et remplacez les [crochets]."),
      fr("Dans Claude, créez un projet « Cabinet » et ajoutez la fiche à ses connaissances."),
      fr("Installez les agents : dans ce projet, ils la lisent avant de travailler."),
    ],
    href: `${BASE}/fiche-cabinet.md`,
    file: "fiche-cabinet.md",
    contenu: fr(FICHE_CABINET),
  },

  /** Le pitch, avant les agents (même ordre que la ressource Direction financière) */
  niveaux: {
    eyebrow: fr("Claude ou La Centrale"),
    title: fr("Dans Claude, vos agents préparent. Sur La Centrale, ils agissent."),
    intro: fr(
      "Les 10 agents de ce guide fonctionnent dans Claude : ils lisent le dossier et vous rendent un fichier prêt à relire. Pour aller plus loin, il faut des agents qui écrivent dans vos logiciels : saisir, lettrer, imputer la banque, préparer les déclarations, relancer les clients. Cela demande une solution faite pour ça, avec des accès réglés, vos règles et une trace de chaque action : La Centrale, la solution agentique d'Althoce. Et les données de vos clients ne sont pas confiées à Claude : La Centrale est hébergée en France ou sur vos propres serveurs."
    ),
    colonnes: [
      {
        icon: "folderCheck" as IconName,
        title: fr("Dans Claude"),
        sousTitre: fr("Les 10 agents à installer de ce guide"),
        points: [
          fr("Ils lisent le dossier et préparent le travail"),
          fr("Ils livrent un fichier Excel ou Word propre, prêt à relire"),
          fr("Vous saisissez, déclarez et envoyez vous-même"),
          fr("Les données sont traitées par Claude : prenez un compte professionnel"),
        ],
      },
      {
        icon: "server" as IconName,
        title: fr("Sur La Centrale"),
        sousTitre: fr("Les 15 agents de ce guide, et bien d'autres"),
        points: [
          fr("Ils saisissent, lettrent, préparent les déclarations et relancent dans vos logiciels, après votre accord"),
          fr("Les données de vos clients restent en France ou chez vous, avec des modèles open source par défaut"),
          fr("Chaque accès est réglé, chaque action est tracée"),
          fr("Plus besoin de passer par Claude : tout passe par une seule plateforme"),
        ],
      },
    ],
    note: fr("30 minutes en visio, 100 % gratuit, sans engagement."),
  },

  agents: {
    title: fr("Les 25 agents, une seule mission chacun"),
    intro: fr(
      "Organisés comme un vrai cabinet : 5 pôles, 5 agents par pôle. Les 10 agents à installer lisent le dossier et vous rendent un fichier propre, Excel ou Word, prêt à relire. Les 15 autres agissent dans vos logiciels : ils saisissent, lettrent, préparent les déclarations, relancent ou surveillent chaque jour. Ceux-là tournent sur La Centrale."
    ),
    pack: {
      title: fr("Les 10 agents, en un seul dossier"),
      text: fr("Les 10 fichiers d'agents, la fiche cabinet, les 12 prompts, les 8 routines et les 5 workflows."),
      href: `${BASE}/${SLUG}.zip`,
      file: `${SLUG}.zip`,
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
    title: fr("Ces 15 agents, et bien d'autres, tournent sur La\u00a0Centrale"),
    intro: fr(
      "Saisir, lettrer, imputer la banque, préparer les déclarations, relancer les clients, surveiller chaque jour : ces agents écrivent dans vos logiciels de production et de paie. Nous les installons sur La Centrale, la plateforme d'IA souveraine d'Althoce, où vos agents, vos accès et vos règles sont au même endroit."
    ),
    question: fr("Vous ne voulez pas confier les données de vos clients à une IA dont vous ne maîtrisez pas l'hébergement ? C'est pour cela que La Centrale existe."),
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
        text: fr("Production comptable, paie, GED, boîte mail : même les logiciels qui n'ont pas d'API."),
      },
      {
        icon: "userCheck" as IconName,
        title: fr("Rien ne part sans votre accord"),
        text: fr("Écritures, déclarations, envois aux clients : les agents préparent, vous validez."),
      },
    ],
    listeTitre: fr("Les 15 agents de ce guide"),
    autres: fr("Et bien d'autres"),
    surMesure: fr("La Centrale propose aussi bien d'autres agents. Chacun est paramétré avec vous, sur vos logiciels et vos règles. On commence par un seul : celui qui fait gagner le plus de temps au cabinet."),
    lien: { label: fr("Découvrir La Centrale"), href: "https://althoce.com/ia-souveraine/" },
    rappel: {
      title: fr("Les 15 autres agents : sur La Centrale"),
      text: fr(
        "Ces 10 agents préparent : vous saisissez, vous déclarez et vous envoyez. Pour que la saisie, le lettrage, les déclarations et les relances se fassent dans vos logiciels, avec les données de vos clients hébergées en France ou chez vous, réservez la démo de La Centrale."
      ),
    },
  },

  demo: {
    eyebrow: fr("Démo de La Centrale · 100 % gratuit"),
    title: fr("Voyez vos agents travailler dans vos logiciels, avec les données de vos clients chez vous"),
    text: fr("30 minutes en visio. Venez avec la tâche qui coûte le plus de temps au cabinet : on regarde ensemble ce qu'un agent peut en faire. Sans engagement."),
    apports: [
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Saisie, lettrage, relances : ce qu'ils font dans vos logiciels, et ce que vous validez.") },
      { icon: "server" as IconName, title: fr("L'hébergement des données"), text: fr("Un cloud sécurisé en France ou vos propres serveurs : ce qui convient à votre cabinet.") },
      { icon: "plug" as IconName, title: fr("Vos logiciels"), text: fr("Production, paie, GED : comment on les branche, même sans API.") },
      { icon: "route" as IconName, title: fr("Par où commencer"), text: fr("Un premier agent, sur la tâche qui coûte le plus de temps au cabinet.") },
    ],
    rappelEyebrow: fr("La Centrale by Althoce"),
    rappelTitle: fr("Tous vos agents sur une seule plateforme, les données de vos clients chez vous"),
    rappelText: fr(
      "Les 10 agents se testent dès aujourd'hui dans Claude. Pour passer à la vitesse supérieure, La Centrale réunit tous vos agents au même endroit, sans passer par Claude : ceux de ce guide, ceux qui agissent dans vos logiciels, et bien d'autres."
    ),
    rappelPoints: [
      fr("Les agents saisissent, lettrent, préparent les déclarations et relancent dans vos logiciels"),
      fr("Hébergée en France ou sur vos serveurs, modèles open source par défaut"),
      fr("Chaque action est tracée, rien ne part sans votre accord"),
      fr("On commence par un agent, sur la tâche qui coûte le plus de temps au cabinet"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsTitle: fr("Les 12 prompts, pôle par pôle"),
  promptsNote: fr("Dans une nouvelle conversation du projet « Cabinet » : remplacez les [crochets], déposez les fichiers du dossier ou activez votre connecteur, puis collez."),

  routines: ROUTINES.map((r) => ({ ...r, title: fr(r.title), agents: r.agents.map(fr), quand: fr(r.quand), prompt: fr(r.prompt) })),
  routinesNote: {
    steps: [
      fr("Dans Claude, demandez une tâche programmée : écrivez la fréquence (« Chaque lundi à 8 h ») puis collez le texte de la routine. Dans Cowork, tapez /schedule."),
      fr("Vérifiez le nom, l'heure et la fréquence proposés, puis confirmez."),
      fr("Remplacez [nom de votre logiciel] par votre connecteur. Sans connecteur, déposez les exports dans le projet avant l'heure prévue."),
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
  workflowsTitle: fr("Les 5 workflows, un par pôle"),
  workflowsNote: fr(
    "Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement : les étapes marquées La Centrale se font à la main dans votre logiciel. Sur La Centrale, elles s'enchaînent seules."
  ),

  brancher: {
    title: fr("Brancher les agents sur vos logiciels et sur les textes officiels"),
    intro: fr("Les agents donnent le meilleur sur les vrais chiffres du dossier et sur les textes en vigueur, pas sur des copier-coller. Quatre cas."),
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
        icon: "scale" as IconName,
        title: fr("BOFiP, BOSS et Légifrance"),
        text: fr("Avec le connecteur Sources officielles d'Althoce, les agents TVA, Liasse, Paie et Convention collective lisent les textes en vigueur et donnent la référence et le lien. Il se découvre en démo :"),
        lien: { label: fr("le guide Claude et les sources officielles"), href: "/g/claude-sources-officielles" },
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos exports"),
        text: fr("Balance, grand livre, relevés bancaires, déclarations de TVA, journal de paie : déposez-les dans la conversation ou dans le projet. Pour les textes, les agents lisent alors bofip.impots.gouv.fr et boss.gouv.fr."),
      },
    ],
  },

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les données de vos clients sont confidentielles : Claude Team ou Enterprise, avec un accord de traitement des données. Ou La Centrale, hébergée chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Pour les 10 agents à installer, un connecteur en lecture suffit : ils ne modifient rien dans vos logiciels.") },
    { icon: "calendar" as IconName, title: fr("La date des données"), text: fr("Chaque agent écrit la date des données qu'il a lues. Un export de la semaine dernière donne une révision de la semaine dernière.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, vous validez"), text: fr("Le collaborateur relit, l'expert-comptable valide. Rien n'entre dans un dossier sans votre accord.") },
  ],

  sources: [
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Centre d'aide Claude : Schedule recurring tasks in Claude Cowork", href: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "BOFiP-Impôts", href: "https://bofip.impots.gouv.fr/" },
    { label: "BOSS : Bulletin officiel de la sécurité sociale", href: "https://boss.gouv.fr/" },
    { label: "Althoce : La Centrale", href: "https://althoce.com/ia-souveraine/" },
  ],
  verifiedOn: "16/12/2026",
  author: "Espoir Mwami",
};
