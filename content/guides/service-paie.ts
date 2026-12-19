/**
 * Ressource « Le service paie dans Claude » (post « La paie de fin de mois : 3 jours de variables,
 * de contrôles et de déclarations », transmis par Espoir le 18/12/2026, mot clé PAIE). Le post promet
 * 5 pôles, 20 agents et 40 ressources (20 agents, 10 prompts, 6 routines, 4 workflows), la fiche de
 * chaque dossier, la méthode RGPD pour masquer les données des salariés et par où commencer.
 * Elle remplace la ressource Claude dans Silae (post retiré le 18/12, consigne d'Espoir du 19/12).
 *
 * Même schéma que les ressources Direction financière et Cabinet d'expertise comptable (consigne
 * d'Espoir du 10/12/2026, à reprendre pour les ressources d'agents) : 10 agents à installer dans Claude
 * (ils lisent et préparent, et livrent un fichier Excel ou Word propre) et 10 agents sur La Centrale
 * (ils agissent dans les logiciels ou tournent seuls chaque jour), avec la démo de La Centrale sur la page
 * et la page merci. Les 5 agents cités dans le post (Variables, Contrôle, Embauche, DSN, Questions) sont
 * à installer. Aucun éditeur de logiciel de paie n'est nommé.
 *
 * Vérifié le 19/12/2026 :
 * - Compétences Claude : Personnaliser > Compétences, import d'un ZIP, exécution de code activée
 *   (centre d'aide « Using skills in Claude ») ; nom ≤ 64, description ≤ 200.
 * - Tâches programmées : offres payantes ; fréquences horaire, quotidienne, hebdomadaire, jours ouvrés
 *   ou manuelle ; pas de fréquence mensuelle : les routines du mois tournent les jours ouvrés et
 *   s'arrêtent seules (centre d'aide, article 13854387).
 * - Offres Team et Enterprise : contenus non utilisés pour entraîner les modèles par défaut (centre de
 *   confidentialité, article 7996868) ; addendum de traitement des données (article 7996862).
 * - RGPD : minimisation (article 5) ; des données pseudonymisées restent des données personnelles
 *   (considérant 26).
 * - BOSS, Code du travail, conventions collectives : les agents lisent la source au moment de la
 *   question (connecteur Sources officielles d'Althoce, ressource /g/claude-sources-officielles, sinon
 *   boss.gouv.fr et legifrance.gouv.fr) ; aucun taux, plafond, minimum ni délai n'est écrit dans les agents.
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
    .replace(/ ([:;?!»%€])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (\d{3})\b/g, "$1\u00a0$2");
}

export const SLUG = "service-paie-claude";
const BASE = `/g/${SLUG}`;

export type PoleId = "variables" | "bulletins" | "mouvements" | "declarations" | "salaries";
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
  { id: "variables", title: "Variables", icon: "listChecks" },
  { id: "bulletins", title: "Bulletins", icon: "receipt" },
  { id: "mouvements", title: "Entrées et sorties", icon: "arrowLeftRight" },
  { id: "declarations", title: "Déclarations", icon: "landmark" },
  { id: "salaries", title: "Questions des salariés", icon: "messageSquareText" },
];

/* ─────────────────────── Ce que partagent les 10 compétences ─────────────────────── */

const AVANT = `1. Lis la fiche du dossier si elle est disponible (fichier « fiche-dossier » du projet ou de la conversation, au nom du dossier) : convention collective, temps de travail, primes habituelles, calendrier de la paie, logiciels, qui valide quoi. Si elle manque, demande seulement ce qui est indispensable à la tâche.
2. Identifie le dossier et le mois de paie. Si un connecteur vers le logiciel de paie est disponible, lis les données avec lui. Sinon, travaille sur les fichiers déposés (journal de paie, bulletins, exports Excel ou CSV, PDF).
3. Pour une règle sociale, lis la source avant de conclure : un connecteur de sources officielles s'il est disponible (BOSS, Légifrance, conventions collectives), sinon boss.gouv.fr et legifrance.gouv.fr (Code du travail et convention collective du dossier). Donne la référence et le lien. Si tu ne peux pas lire la source, écris « à vérifier » : ne réponds jamais de mémoire.`;

const LIMITES = `- Tu prépares, le gestionnaire de paie relit et valide. Tu n'écris rien dans le logiciel de paie, tu ne déposes aucune déclaration et tu n'envoies rien au client ni au salarié.
- N'invente aucun montant, aucune date, aucune référence. Une donnée manquante ou illisible est signalée comme telle.
- Indique toujours la date des données utilisées (date de l'export ou de la lecture).
- Désigne les salariés par leur matricule. Ne recopie jamais un numéro de sécurité sociale, un IBAN ni une donnée de santé : le motif d'un arrêt de travail n'apparaît jamais.`;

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
    sous_titre: "[Dossier] · [mois de paie]",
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

Les montants sont des nombres (1234.5, sans espace ni symbole), les dates au format AAAA-MM-JJ, les pourcentages en fraction (0.12 pour 12 %). Le nom du fichier reprend le dossier et la période, sans espace, et jamais le nom d'un salarié.

2. Lance le script de cette compétence : \`python3 scripts/livrable_althoce.py livrable.json\` (le dossier scripts est à côté de ce fichier SKILL.md). Il met le fichier en forme : titre, date des données, en-têtes, montants au format comptable, couleurs des priorités, filtres, mise en page pour l'impression et la mention discrète « Préparé avec l'agent ${agent} · Althoce » en pied de page. ${livrables.length > 1 ? "Lance-le une fois par fichier." : ""}
3. Présente ${livrables.length > 1 ? "les fichiers créés" : "le fichier créé"}. Dans la conversation, écris 5 lignes au plus : ce que contient le fichier, ce qui demande une décision, la date des données. Ne recopie pas le tableau.
4. Si la bibliothèque openpyxl ou python-docx manque, installe-la (pip install openpyxl python-docx) et relance. Si c'est impossible, crée le fichier avec tes outils habituels en gardant la même présentation.

`;
}

const MAIL_CLIENT = "Bonjour [Prénom],\n\n…\n\nBien cordialement,\n[Signature du service paie]";
const MAIL_SALARIE = "Bonjour,\n\n…\n\nBien cordialement,\n[Signature du service paie]";

/** Les fichiers rendus par chacun des 10 agents à installer */
const LIVRABLES: Record<string, Livrable[]> = {
  "variables-paie-mois": [
    {
      type: "xlsx",
      fichier: "Variables-[dossier]-AAAA-MM.xlsx",
      titre: "Variables de paie",
      contenu: "le tableau des variables à saisir, salarié par salarié, et ce qui manque encore",
      chiffres: [["Salariés du dossier", "nombre"], ["Salariés avec des variables", "nombre"], ["Variables à vérifier", "nombre"], ["Éléments manquants", "nombre"]],
      messages: "Ce qui bloque la paie, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Variables",
          colonnes: [["Matricule", "texte"], ["Rubrique", "texte"], ["Quantité", "nombre"], ["Montant", "euros"], ["Période", "texte"], ["Source", "texte"], ["Statut", "statut"]],
          total: ["Montant"],
          notes: "Statut : OK ou À vérifier ; la date de chaque envoi du client",
        },
        { nom: "À demander", colonnes: [["Matricule", "texte"], ["Ce qui manque", "texte"], ["Pourquoi", "texte"], ["Priorité", "statut"]] },
      ],
    },
    {
      type: "docx",
      fichier: "Relance-variables-[dossier]-AAAA-MM.docx",
      titre: "Relance des variables",
      contenu: "le mail de relance au client, prêt à relire et à envoyer",
      blocs: [{ titre: "[Dossier]", mail: { a: "[adresse du client]", objet: "…", corps: MAIL_CLIENT } }],
    },
  ],
  "absences-conges-paie": [
    {
      type: "xlsx",
      fichier: "Absences-[dossier]-AAAA-MM.xlsx",
      titre: "Absences et congés",
      contenu: "les absences du mois, les compteurs de congés et les justificatifs à demander",
      chiffres: [["Absences du mois", "nombre"], ["Jours d'absence", "nombre"], ["Justificatifs manquants", "nombre"]],
      messages: "Ce qui change la paie du mois, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Absences",
          colonnes: [["Matricule", "texte"], ["Type", "texte"], ["Du", "date"], ["Au", "date"], ["Jours", "nombre"], ["Justificatif", "texte"], ["Statut", "statut"]],
          total: ["Jours"],
          notes: "Type : congés payés, arrêt de travail, absence autorisée… jamais le motif médical",
        },
        { nom: "Congés", colonnes: [["Matricule", "texte"], ["Acquis", "nombre"], ["Pris", "nombre"], ["Solde", "nombre"], ["Remarque", "texte"]] },
        { nom: "À demander", colonnes: [["Matricule", "texte"], ["Ce qui manque", "texte"], ["Pour quand", "date"], ["Priorité", "statut"]] },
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
          colonnes: [["Matricule", "texte"], ["Rubrique", "texte"], ["Comparé à", "texte"], ["Attendu", "euros"], ["Ce mois", "euros"], ["Écart", "euros"], ["Ce qui pose question", "texte"], ["Priorité", "statut"]],
          notes: "Comparé à : mois précédent, contrat ou convention collective",
        },
        { nom: "Valeurs utilisées", colonnes: [["Valeur", "texte"], ["Montant", "euros"], ["En vigueur depuis", "date"], ["Source", "lien"]] },
      ],
    },
  ],
  "convention-collective-salaires": [
    {
      type: "xlsx",
      fichier: "Convention-[dossier]-AAAA-MM.xlsx",
      titre: "Convention collective",
      contenu: "les salariés face aux minima de leur classification et les règles de la convention qui touchent la paie, avec leur article",
      chiffres: [["Salariés vérifiés", "nombre"], ["Sous le minimum conventionnel", "nombre"], ["Primes conventionnelles à vérifier", "nombre"]],
      messages: "Ce qui doit être corrigé, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Salariés",
          colonnes: [["Matricule", "texte"], ["Classification", "texte"], ["Salaire de base", "euros"], ["Minimum conventionnel", "euros"], ["Écart", "euros"], ["Source", "lien"], ["Statut", "statut"]],
          notes: "La convention, son IDCC et la date de l'avenant de salaires utilisé",
        },
        { nom: "Règles du dossier", colonnes: [["Sujet", "texte"], ["Règle", "texte"], ["Article", "texte"], ["Lien", "lien"], ["En vigueur depuis", "date"]] },
      ],
    },
  ],
  "embauche-contrat-dpae": [
    {
      type: "docx",
      fichier: "Contrat-[poste]-AAAA-MM-JJ.docx",
      titre: "Projet de contrat de travail : [poste]",
      contenu: "le projet de contrat, à relire avant la signature",
      blocs: [
        { encadre: "**Projet à relire.** Les points à vérifier et les informations du salarié restent entre [crochets]." },
        { titre: "Article 1. Engagement", texte: "…" },
        { titre: "Article 2. Fonctions et classification", texte: "…" },
        { titre: "Article 3. Durée du contrat et période d'essai", texte: "…" },
        { titre: "Article 4. Durée du travail", texte: "…" },
        { titre: "Article 5. Rémunération", texte: "…" },
        { titre: "Article 6. Convention collective et dispositions diverses", texte: "…" },
        { titre: "Les références", tableau: { colonnes: [["Texte", "texte"], ["Ce qu'il dit", "texte"], ["Lien", "lien"]], lignes: [["…", "…", "https://…"]] } },
      ],
    },
    {
      type: "xlsx",
      fichier: "Embauche-[poste]-AAAA-MM-JJ.xlsx",
      titre: "Embauche : déclaration et démarches",
      contenu: "les informations de la déclaration préalable à l'embauche et les démarches avec leur échéance",
      chiffres: [["Démarches", "nombre"], ["Dont avant la prise de poste", "nombre"]],
      messages: "Ce qui manque pour embaucher, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Déclaration d'embauche",
          colonnes: [["Information", "texte"], ["Valeur", "texte"], ["Statut", "statut"]],
          notes: "Les informations d'identité du salarié restent entre [crochets] : le gestionnaire les complète",
        },
        { nom: "Démarches", colonnes: [["Démarche", "texte"], ["Pour quand", "date"], ["Qui", "texte"], ["Source", "lien"], ["Statut", "statut"]] },
      ],
    },
  ],
  "sortie-salarie-solde": [
    {
      type: "xlsx",
      fichier: "Sortie-[matricule]-AAAA-MM-JJ.xlsx",
      titre: "Sortie du salarié [matricule]",
      contenu: "le calcul des sommes dues, avec leur source, et les documents de fin de contrat",
      chiffres: [["Indemnité de rupture", "euros"], ["Indemnité compensatrice de congés payés", "euros"], ["Indemnité compensatrice de préavis", "euros"], ["Total brut estimé", "euros"]],
      messages: "Les points à trancher, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Calcul",
          colonnes: [["Élément", "texte"], ["Base", "texte"], ["Calcul", "texte"], ["Montant", "euros"], ["Source", "lien"], ["Statut", "statut"]],
          total: ["Montant"],
          notes: "L'ancienneté retenue, le salaire de référence et le texte le plus favorable",
        },
        { nom: "Documents", colonnes: [["Document", "texte"], ["Statut", "statut"], ["Remarque", "texte"]], notes: "Statut : Fait ou À faire" },
      ],
    },
  ],
  "controle-dsn-mensuelle": [
    {
      type: "xlsx",
      fichier: "Controle-DSN-[dossier]-AAAA-MM.xlsx",
      titre: "Contrôle de la DSN",
      contenu: "le rapprochement avec le journal de paie, les anomalies à corriger avant l'envoi et le suivi des comptes rendus",
      chiffres: [["Salariés déclarés", "nombre"], ["Bulletins du mois", "nombre"], ["Écart de salaire brut", "euros"], ["Anomalies bloquantes", "nombre"]],
      messages: "Ce qui bloque l'envoi, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Rapprochement",
          colonnes: [["Élément", "texte"], ["DSN", "euros"], ["Journal de paie", "euros"], ["Écart", "euros"], ["Statut", "statut"]],
          notes: "Le mois, l'établissement et la date de la DSN contrôlée",
        },
        { nom: "Anomalies", colonnes: [["Rubrique", "texte"], ["Matricule", "texte"], ["Ce qui pose question", "texte"], ["Action proposée", "texte"], ["Priorité", "statut"]] },
        { nom: "Comptes rendus", colonnes: [["Compte rendu", "texte"], ["Anomalie", "texte"], ["Statut", "statut"]], notes: "Statut : Corrigée, Expliquée ou À traiter" },
      ],
    },
  ],
  "rapprochement-charges-sociales": [
    {
      type: "xlsx",
      fichier: "Charges-sociales-[dossier]-AAAA-MM.xlsx",
      titre: "Charges sociales",
      contenu: "le rapprochement par organisme entre le journal de paie, la DSN et les paiements, et les écarts à expliquer",
      chiffres: [["Cotisations du journal de paie", "euros"], ["Cotisations déclarées en DSN", "euros"], ["Montants payés", "euros"], ["Écart", "euros"]],
      messages: "Ce qu'il faut retenir, en une phrase par point (3 au plus)",
      onglets: [
        {
          nom: "Par organisme",
          colonnes: [["Organisme", "texte"], ["Journal de paie", "euros"], ["DSN", "euros"], ["Payé", "euros"], ["Écart", "euros"], ["Statut", "statut"]],
          total: ["Journal de paie", "DSN", "Payé", "Écart"],
          notes: "Le mois, l'établissement et la source des montants payés",
        },
        {
          nom: "Écarts",
          colonnes: [["Organisme", "texte"], ["Montant", "euros"], ["Explication probable", "texte"], ["Action proposée", "texte"], ["Priorité", "statut"]],
          total: ["Montant"],
        },
      ],
    },
  ],
  "questions-salaries-net": [
    {
      type: "docx",
      fichier: "Reponse-salarie-[matricule]-AAAA-MM.docx",
      titre: "Réponse au salarié [matricule]",
      contenu: "l'explication ligne par ligne et le brouillon de réponse au salarié",
      blocs: [
        { encadre: "**La réponse courte :** …" },
        {
          titre: "Ce qui a changé",
          tableau: { colonnes: [["Ligne", "texte"], ["Mois précédent", "euros"], ["Ce mois", "euros"], ["Écart", "euros"], ["Pourquoi", "texte"]], lignes: [["…", 0, 0, 0, "…"]] },
        },
        { titre: "Le brouillon de réponse au salarié", mail: { a: "[adresse du salarié]", objet: "Votre bulletin de [mois]", corps: MAIL_SALARIE } },
        { encadre: "**Pour le gestionnaire :** points à vérifier et références…" },
      ],
    },
  ],
  "question-sociale-sources": [
    {
      type: "docx",
      fichier: "Note-sociale-[sujet]-AAAA-MM-JJ.docx",
      titre: "Note : [la question en quelques mots]",
      contenu: "une note courte pour le gestionnaire, avec les textes, et le brouillon de réponse",
      blocs: [
        { encadre: "**La réponse courte :** …" },
        { titre: "Ce que disent les textes", texte: "…" },
        { titre: "Les références", tableau: { colonnes: [["Texte", "texte"], ["Ce qu'il dit", "texte"], ["Lien", "lien"]], lignes: [["…", "…", "https://…"]] } },
        { titre: "À vérifier avant de répondre", puces: ["…"] },
        { saut_de_page: true, titre: "Le brouillon de réponse", mail: { a: "[adresse]", objet: "…", corps: MAIL_CLIENT } },
      ],
    },
  ],
};

/* ─────────────────────────────── Les 20 agents ─────────────────────────────── */

const AGENTS: Agent[] = [
  /* Variables */
  {
    id: "variables",
    name: "Variables",
    pole: "variables",
    mode: "installer",
    mission: "Relance les clients et rassemble les primes, les heures et les absences du mois dans un tableau prêt à saisir.",
    skill: {
      name: "variables-paie-mois",
      description:
        "Rassemble les variables de paie du mois (primes, heures, absences, entrées et sorties) reçues par mail ou en fichier, prépare le tableau à saisir et la relance des clients en retard.",
      body: body(
        "Variables de paie du mois",
        "Tu rassembles les variables de paie du mois d'un dossier, reçues par mail ou en fichier, tu prépares le tableau à saisir et tu prépares la relance du client pour ce qui manque.",
        `- les mails et fichiers du client reçus depuis la dernière paie (relevés d'heures, tableaux de primes, absences, entrées et sorties) ;
- la liste des salariés du dossier, par matricule, et le journal de paie du mois précédent ;
- les primes habituelles, le temps de travail et la date limite de réception des variables (fiche du dossier).`,
        `1. Fixe le dossier et le mois de paie. Rassemble tout ce que le client a transmis pour ce mois, et note la date de chaque envoi.
2. Pour chaque salarié, relève les variables : heures supplémentaires ou complémentaires, primes, absences (congés payés, arrêts de travail, absences autorisées ou non), acomptes, entrées et sorties.
3. Rapproche chaque variable de la fiche du dossier : une prime habituelle qui manque ce mois-ci, une prime inconnue ou des heures loin de l'habitude du salarié sont « à vérifier ».
4. Compare avec le mois précédent : un salarié payé le mois dernier, absent des variables et sans sortie connue, est une question à poser.
5. Liste ce qui manque, avec la raison et la priorité : Haute si la paie ne peut pas partir sans, Moyenne à confirmer, Basse à documenter.
6. Rédige la relance au client, au ton de la fiche du dossier : une liste courte, la date limite et la façon de transmettre.`,
        `1. Le tableau des variables à saisir : Matricule | Rubrique | Quantité | Montant | Période | Source | Statut.
2. Ce qui manque : Matricule | Ce qui manque | Pourquoi | Priorité.
3. Le brouillon du mail de relance au client.`,
        `- Tu prépares la saisie : tu ne saisis rien dans le logiciel de paie, et tu prépares la relance sans l'envoyer.
- Une variable ambiguë (une quantité sans unité, une prime sans montant) reste « à vérifier » : ne la complète jamais toi-même.`
      ),
    },
  },
  {
    id: "absences",
    name: "Absences",
    pole: "variables",
    mode: "installer",
    mission: "Rapproche les absences du mois, les arrêts de travail et les congés, et liste les justificatifs qui manquent.",
    skill: {
      name: "absences-conges-paie",
      description:
        "Rapproche les absences du mois (arrêts de travail, congés payés, absences diverses) des justificatifs et des compteurs de congés, et liste ce qui manque avant la paie. À utiliser chaque mois.",
      body: body(
        "Absences et congés du mois",
        "Tu rapproches les absences du mois, les arrêts de travail et les congés des justificatifs et des compteurs, et tu listes ce qui manque avant la paie.",
        `- les absences transmises par le client pour le mois (congés payés, arrêts de travail, absences autorisées ou non) ;
- les justificatifs reçus (arrêts de travail, demandes de congés validées) ;
- les compteurs de congés payés du mois précédent ;
- les règles du dossier : maintien de salaire, subrogation, décompte des congés (fiche du dossier et convention collective).`,
        `1. Liste toutes les absences du mois, salarié par salarié : type, dates de début et de fin, nombre de jours.
2. Vérifie que chaque arrêt de travail a son justificatif, et qu'une prolongation suit bien l'arrêt du mois précédent. Note seulement « arrêt de travail », jamais le motif.
3. Vérifie que chaque congé payé pris est couvert par le solde du compteur. Signale les soldes négatifs et les congés pris sans demande validée.
4. Repère ce qui change la paie : premiers jours d'un arrêt, maintien de salaire prévu par la convention collective, subrogation, arrêt à cheval sur deux mois. Pour chaque règle, lis la convention collective et le Code du travail, et donne l'article.
5. Mets à jour les compteurs de congés : acquis, pris, solde.
6. Liste les justificatifs et les informations à demander au client, avec la priorité.`,
        `1. Les absences du mois : Matricule | Type | Du | Au | Jours | Justificatif | Statut.
2. Les compteurs de congés : Matricule | Acquis | Pris | Solde | Remarque.
3. Ce qu'il faut demander au client : Matricule | Ce qui manque | Pour quand | Priorité.`,
        `- Jamais de motif médical, ni dans le tableau ni dans les remarques : seulement « arrêt de travail ».
- Un délai de carence ou un taux de maintien de salaire se lit dans la convention collective du dossier : sans source lue, écris « à vérifier ».`
      ),
    },
  },
  {
    id: "relances",
    name: "Relances",
    pole: "variables",
    mode: "centrale",
    mission: "Demande les variables à chaque client en début de mois et relance ceux qui n'ont pas répondu, après votre accord.",
  },
  {
    id: "saisie-variables",
    name: "Saisie des variables",
    pole: "variables",
    mode: "centrale",
    mission: "Saisit dans votre logiciel de paie les variables validées : primes, heures, absences.",
  },

  /* Bulletins */
  {
    id: "controle",
    name: "Contrôle",
    pole: "bulletins",
    mode: "installer",
    mission: "Compare chaque bulletin au mois précédent, au contrat et à la convention collective, et liste les écarts.",
    skill: {
      name: "controle-bulletins-paie",
      description:
        "Contrôle les bulletins du mois avant l'envoi (écarts avec le mois précédent, le contrat et la convention collective, valeurs légales en vigueur) et liste ce qui doit être corrigé.",
      body: body(
        "Contrôle des bulletins de paie",
        "Tu contrôles les bulletins du mois avant leur envoi : tu les compares au mois précédent, au contrat de chaque salarié et à la convention collective, et tu listes ce qui doit être corrigé.",
        `- les bulletins ou le journal de paie du mois, et ceux du mois précédent ;
- le tableau des variables du mois (agent Variables) ;
- pour chaque salarié, par matricule : salaire de base, durée du travail et classification prévus au contrat ;
- la convention collective du dossier (IDCC) et l'écart de salaire à signaler (fiche du dossier).`,
        `1. Vérifie que chaque salarié payé le mois précédent a un bulletin, sauf sortie connue, et que chaque entrée du mois en a un.
2. Salarié par salarié, compare le brut, le net à payer, les heures et les cotisations au mois précédent. Retiens les écarts au-delà du seuil de la fiche du dossier (à défaut, 5 %).
3. Rapproche chaque écart des variables du mois : une prime, une absence ou des heures supplémentaires doivent l'expliquer. Sinon, c'est une anomalie.
4. Compare chaque bulletin au contrat : salaire de base, durée du travail, classification. Un écart sans avenant connu est une anomalie.
5. Contrôle les valeurs qui changent par décret, par arrêté ou par avenant : SMIC, plafond de la sécurité sociale, minima de la convention collective. Lis la valeur en vigueur dans la source pour le mois de paie et note sa date et son lien.
6. Vérifie les cas particuliers du mois : entrée ou sortie en cours de mois, arrêt de travail, congés payés, temps partiel.
7. Classe : Haute (à corriger avant l'envoi), Moyenne (à vérifier), Basse (à documenter).`,
        `1. La synthèse : bulletins contrôlés, anomalies, dont à corriger avant l'envoi.
2. Un tableau : Matricule | Rubrique | Comparé à | Attendu | Ce mois | Écart | Ce qui pose question | Priorité.
3. Les valeurs légales utilisées, avec leur source et leur date.`,
        `- Identifie les salariés par leur matricule, jamais par leur numéro de sécurité sociale.
- Tu ne modifies aucun bulletin et tu n'envoies rien : le gestionnaire de paie corrige et valide.`
      ),
    },
  },
  {
    id: "convention",
    name: "Convention collective",
    pole: "bulletins",
    mode: "installer",
    mission: "Vérifie les minima, l'ancienneté et les primes de la convention collective du dossier, avec l'article pour chacun.",
    skill: {
      name: "convention-collective-salaires",
      description:
        "Vérifie les règles de la convention collective d'un dossier qui touchent la paie (minima par classification, ancienneté, primes, heures supplémentaires) avec l'article et le lien de chacune.",
      body: body(
        "Convention collective et salaires",
        "Tu vérifies, pour un dossier, les règles de sa convention collective qui touchent la paie, et tu contrôles chaque salarié : salaire minimum de sa classification, ancienneté, primes conventionnelles.",
        `- l'IDCC ou le nom de la convention collective du dossier, et ses accords d'entreprise s'il y en a (fiche du dossier) ;
- pour chaque salarié, par matricule : classification (niveau, coefficient ou position), date d'entrée, durée du travail, salaire de base ;
- les bulletins du mois.`,
        `1. Retrouve la convention collective du dossier et son avenant de salaires en vigueur pour le mois de paie. Lis-les dans la source (connecteur de sources officielles ou Légifrance) et note la date et le lien de chaque texte.
2. Relève les règles qui touchent la paie : grille des salaires minima, prime d'ancienneté, primes conventionnelles (treizième mois, vacances, panier…), majoration des heures supplémentaires, maintien de salaire en cas d'arrêt, indemnité de licenciement.
3. Pour chaque salarié, compare le salaire de base, et ce qui doit s'y ajouter selon la convention, au minimum de sa classification pour sa durée du travail.
4. Vérifie l'ancienneté de chaque salarié et la prime qui en découle, s'il y en a une.
5. Liste les primes conventionnelles dues ce mois-ci ou bientôt, et vérifie qu'elles figurent sur le bulletin.
6. Une classification absente ou une règle qui demande une interprétation devient une question pour le gestionnaire, avec l'article.`,
        `1. Les salariés : Matricule | Classification | Salaire de base | Minimum conventionnel | Écart | Source | Statut.
2. Les règles du dossier : Sujet | Règle | Article | Lien | En vigueur depuis.
3. Les questions pour le gestionnaire.`,
        `- Jamais de minimum ni de taux de mémoire : sans texte lu, la valeur est « à vérifier ».
- Un accord d'entreprise peut changer la règle : s'il en existe un et que tu ne l'as pas, dis-le.`
      ),
    },
  },
  {
    id: "calcul",
    name: "Calcul",
    pole: "bulletins",
    mode: "centrale",
    mission: "Lance le calcul des bulletins dans votre logiciel de paie une fois les variables saisies, et vous signale les erreurs.",
  },
  {
    id: "envoi-bulletins",
    name: "Envoi des bulletins",
    pole: "bulletins",
    mode: "centrale",
    mission: "Dépose les bulletins validés dans l'espace des salariés ou les transmet au client, après votre accord.",
  },

  /* Entrées et sorties */
  {
    id: "embauche",
    name: "Embauche",
    pole: "mouvements",
    mode: "installer",
    mission: "Prépare le contrat de travail et la déclaration d'embauche, avec la liste des démarches à faire.",
    skill: {
      name: "embauche-contrat-dpae",
      description:
        "Prépare une embauche (projet de contrat de travail selon la convention collective, informations de la déclaration préalable à l'embauche, démarches et échéances). À relire avant signature.",
      body: body(
        "Embauche d'un salarié",
        "Tu prépares une embauche : le projet de contrat de travail, les informations de la déclaration préalable à l'embauche et la liste des démarches, à relire avant toute signature ou tout envoi.",
        `- la demande du client : poste, type de contrat (CDI, CDD, temps partiel), date d'entrée, durée du travail, salaire, classification, lieu de travail ;
- pour un CDD : le motif et la durée, ou l'événement qui y met fin ;
- la convention collective du dossier et le modèle de contrat du dossier (fiche du dossier) ;
- les informations d'identité du salarié restent hors de la conversation : le contrat et la déclaration les laissent entre [crochets], le gestionnaire les complète.`,
        `1. Vérifie que la demande est complète : poste, classification, date d'entrée, durée du travail, salaire, lieu de travail. Liste ce qui manque avant de rédiger.
2. Vérifie le salaire face au minimum de la classification, lu dans la convention collective.
3. Rédige le projet de contrat à partir du modèle de la fiche du dossier. Pour un CDD ou un temps partiel, lis dans le Code du travail les mentions obligatoires et vérifie qu'elles y sont toutes, article à l'appui. Pour la période d'essai, lis la durée maximale dans le Code du travail et dans la convention collective.
4. Prépare les informations de la déclaration préalable à l'embauche : employeur, date et heure d'embauche, type de contrat, durée de la période d'essai. Les informations d'identité restent entre [crochets].
5. Liste les démarches et leur échéance, chacune avec sa source : déclaration préalable à l'embauche avant la prise de poste, registre unique du personnel, visite d'information et de prévention, affiliation à la mutuelle et à la prévoyance du dossier.
6. Signale tout point qui demande l'avis du gestionnaire ou de l'expert-comptable : motif de CDD fragile, clause particulière, salaire sous le minimum.`,
        `1. Le projet de contrat, prêt à relire.
2. Les informations de la déclaration d'embauche : Information | Valeur | Statut.
3. Les démarches : Démarche | Pour quand | Qui | Source | Statut.`,
        `- Tu prépares un projet : le gestionnaire le relit, l'employeur le signe. Tu n'envoies pas la déclaration d'embauche.
- Jamais de durée, de délai ni de mention obligatoire de mémoire : lis le Code du travail et la convention collective, et donne l'article.`
      ),
    },
  },
  {
    id: "sortie",
    name: "Sortie",
    pole: "mouvements",
    mode: "installer",
    mission: "Prépare le départ d'un salarié : les sommes dues, avec leur calcul, et les documents de fin de contrat.",
    skill: {
      name: "sortie-salarie-solde",
      description:
        "Prépare la sortie d'un salarié (démission, licenciement, rupture conventionnelle, fin de CDD) avec les sommes dues, leur calcul et leur source, et les documents de fin de contrat à établir.",
      body: body(
        "Sortie d'un salarié",
        "Tu prépares la sortie d'un salarié : les sommes dues avec leur calcul et leur source, et les documents de fin de contrat à établir.",
        `- le motif de la sortie (démission, licenciement, rupture conventionnelle, fin de CDD, départ ou mise à la retraite) et les dates : notification, fin du préavis, dernier jour travaillé ;
- le contrat, la date d'entrée, la classification et les 12 derniers bulletins du salarié, désigné par son matricule ;
- le compteur de congés payés ;
- la convention collective du dossier.`,
        `1. Vérifie les dates : ancienneté à la date de fin du contrat, durée du préavis selon le Code du travail, la convention collective et le contrat, préavis effectué ou non.
2. Calcule le salaire de référence comme le prévoit le texte applicable, en montrant le calcul.
3. Si une indemnité de rupture est due, calcule l'indemnité légale et l'indemnité conventionnelle, lues dans le Code du travail et dans la convention collective, et retiens la plus favorable au salarié. Pour une rupture conventionnelle, compare le montant convenu au minimum prévu par les textes.
4. Calcule l'indemnité compensatrice de congés payés à partir du compteur, et l'indemnité compensatrice de préavis si le préavis n'est pas effectué à la demande de l'employeur.
5. Pour une fin de CDD, vérifie si l'indemnité de fin de contrat est due, et les cas où elle ne l'est pas.
6. Liste les documents de fin de contrat à établir et le signalement de fin de contrat à faire en DSN, avec la source de chacun.`,
        `1. Le calcul : Élément | Base | Calcul | Montant | Source | Statut.
2. Les documents de fin de contrat : Document | Statut | Remarque.
3. Les points à trancher par le gestionnaire ou l'expert-comptable.`,
        `- Le régime social et fiscal des indemnités dépend de plafonds qui changent : lis le BOSS pour l'année de la rupture, et écris « à vérifier » sans source lue.
- Tu prépares le calcul : tu ne modifies aucun bulletin et tu n'établis aucun document dans le logiciel.`
      ),
    },
  },
  {
    id: "dossier-salarie",
    name: "Dossier salarié",
    pole: "mouvements",
    mode: "centrale",
    mission: "Crée le salarié dans votre logiciel de paie à partir du contrat signé, et envoie la déclaration d'embauche après votre validation.",
  },
  {
    id: "fin-contrat",
    name: "Fin de contrat",
    pole: "mouvements",
    mode: "centrale",
    mission: "Établit dans le logiciel les documents de fin de contrat validés et les remet au salarié.",
  },

  /* Déclarations */
  {
    id: "dsn",
    name: "DSN",
    pole: "declarations",
    mode: "installer",
    mission: "Vérifie la déclaration avant l'envoi : effectif, montants, entrées, sorties et arrêts, et signale les anomalies.",
    skill: {
      name: "controle-dsn-mensuelle",
      description:
        "Vérifie la DSN du mois avant l'envoi (effectif, salaires et cotisations rapprochés du journal de paie, entrées, sorties et arrêts) et relit les comptes rendus précédents. À utiliser chaque mois.",
      body: body(
        "Contrôle de la DSN",
        "Tu vérifies la DSN du mois avant son envoi : tu la rapproches du journal de paie, tu contrôles les entrées, les sorties et les arrêts, et tu signales les anomalies.",
        `- la DSN du mois avant l'envoi (fichier ou restitution du logiciel de paie) ;
- le journal de paie du mois et la liste des entrées, des sorties et des arrêts de travail ;
- les comptes rendus des DSN précédentes (anomalies signalées par les organismes) ;
- l'échéance de la DSN du dossier (fiche du dossier).`,
        `1. Vérifie que la DSN porte sur le bon mois et le bon établissement, et que son effectif correspond au nombre de bulletins du mois.
2. Rapproche, au total et salarié par salarié, la DSN et le journal de paie : salaire brut, bases de cotisations, cotisations par organisme (Urssaf, retraite complémentaire, prévoyance, mutuelle), prélèvement à la source.
3. Vérifie que chaque entrée et chaque sortie du mois apparaît, avec ses dates et son motif, et que les arrêts de travail du mois sont signalés.
4. Relis les comptes rendus des DSN précédentes : chaque anomalie signalée doit être corrigée ou expliquée.
5. Repère les incohérences habituelles : salarié sans contrat déclaré, base ou taux à zéro, organisme de prévoyance ou de mutuelle absent, écart d'arrondi qui revient.
6. Pour une règle de déclaration, lis la documentation officielle de la DSN sur net-entreprises.fr et donne le lien. Classe chaque anomalie : Haute (bloque l'envoi), Moyenne (à corriger), Basse (à documenter).`,
        `1. Le rapprochement : Élément | DSN | Journal de paie | Écart | Statut.
2. Les anomalies : Rubrique | Matricule | Ce qui pose question | Action proposée | Priorité.
3. Les anomalies des comptes rendus précédents et leur statut.`,
        `- Tu ne déposes pas la DSN et tu ne la corriges pas dans le logiciel : le gestionnaire corrige et dépose.
- Une échéance de dépôt se lit dans la fiche du dossier ou sur net-entreprises.fr, jamais de mémoire.`
      ),
    },
  },
  {
    id: "charges",
    name: "Charges sociales",
    pole: "declarations",
    mode: "installer",
    mission: "Rapproche les cotisations du journal de paie, de la DSN et des montants payés à chaque organisme.",
    skill: {
      name: "rapprochement-charges-sociales",
      description:
        "Rapproche les cotisations sociales du mois entre le journal de paie, la DSN et les montants payés à chaque organisme (Urssaf, retraite complémentaire, prévoyance, mutuelle) et liste les écarts.",
      body: body(
        "Rapprochement des charges sociales",
        "Tu rapproches les cotisations sociales du mois entre le journal de paie, la DSN et les montants payés à chaque organisme, et tu listes les écarts à expliquer.",
        `- le journal de paie du mois (cotisations salariales et patronales par organisme) ;
- la DSN du mois, ou son récapitulatif par organisme ;
- les montants payés ou prélevés par organisme (relevé bancaire ou grand livre des comptes de charges sociales) ;
- les organismes du dossier : Urssaf, retraite complémentaire, prévoyance, mutuelle (fiche du dossier).`,
        `1. Vérifie que les trois sources portent sur le même mois et le même établissement.
2. Pour chaque organisme, compare le total des cotisations du journal de paie, le montant déclaré en DSN et le montant payé ou prélevé.
3. Explique chaque écart : régularisation d'un mois précédent, réduction ou exonération, taux qui a changé, organisme oublié, décalage de date de prélèvement.
4. Vérifie les taux propres au dossier (taux d'accident du travail notifié, taux de prévoyance et de mutuelle prévus au contrat) : lis-les dans la notification ou le contrat, et note leur date.
5. Pour un dossier tenu en comptabilité, rapproche les dettes sociales du grand livre (comptes 431, 437 et suivants) des montants qui restent à payer.
6. Classe chaque écart : Haute (à corriger avant le prochain paiement), Moyenne (à expliquer), Basse (à documenter).`,
        `1. Par organisme : Organisme | Journal de paie | DSN | Payé | Écart | Statut.
2. Les écarts : Organisme | Montant | Explication probable | Action proposée | Priorité.`,
        `- Tu ne passes aucune écriture et tu ne modifies aucune déclaration : tu signales l'écart, le gestionnaire décide.
- Un écart inexpliqué reste inexpliqué.`
      ),
    },
  },
  {
    id: "depot-dsn",
    name: "Dépôt DSN",
    pole: "declarations",
    mode: "centrale",
    mission: "Dépose la DSN validée et récupère les comptes rendus des organismes.",
  },
  {
    id: "echeancier",
    name: "Échéancier social",
    pole: "declarations",
    mode: "centrale",
    mission: "Suit chaque jour les échéances sociales de tous les dossiers et prévient le gestionnaire en charge.",
  },

  /* Questions des salariés */
  {
    id: "questions",
    name: "Questions",
    pole: "salaries",
    mode: "installer",
    mission: "Explique au salarié pourquoi son net a changé, ligne par ligne, et prépare la réponse.",
    skill: {
      name: "questions-salaries-net",
      description:
        "Explique à un salarié pourquoi son net à payer a changé d'un mois sur l'autre, ligne par ligne, d'après ses bulletins, et prépare une réponse claire, sans jargon.",
      body: body(
        "Pourquoi mon net a changé",
        "Tu expliques à un salarié pourquoi son net à payer a changé, ligne par ligne, d'après ses bulletins, et tu prépares une réponse claire, sans jargon.",
        `- la question du salarié, telle qu'il l'a posée ;
- son bulletin du mois et celui du mois précédent, identifiés par son matricule ;
- les variables du mois et, si besoin, la fiche du dossier (primes habituelles, mutuelle, prévoyance).`,
        `1. Calcule l'écart de net à payer entre les deux mois, puis l'écart de net avant impôt.
2. Décompose l'écart ligne par ligne : salaire de base, heures, primes, absences, cotisations, prélèvement à la source, avantages en nature, acomptes et remboursements.
3. Pour chaque ligne qui bouge, donne la raison en une phrase simple : une prime le mois précédent, une absence, un changement de taux de prélèvement à la source, une régularisation.
4. Une ligne qui ne s'explique ni par les variables ni par une règle est peut-être une erreur : signale-la au gestionnaire, ne l'explique pas au salarié.
5. Pour une règle (cotisation, absence, congés), lis le BOSS, le Code du travail ou la convention collective, et garde la référence pour le gestionnaire.
6. Rédige la réponse au salarié : la raison principale d'abord, puis le détail, 150 mots au plus, sans sigle ni jargon.`,
        `1. La réponse courte, en une phrase.
2. Ce qui a changé : Ligne | Mois précédent | Ce mois | Écart | Pourquoi.
3. Le brouillon de réponse au salarié.
4. Pour le gestionnaire : les points à vérifier et les références.`,
        `- Tu prépares la réponse, tu ne l'envoies pas : le gestionnaire la relit.
- Le taux de prélèvement à la source est transmis par l'administration fiscale : ne l'explique pas à la place du salarié, renvoie-le vers son espace sur impots.gouv.fr.`
      ),
    },
  },
  {
    id: "question-sociale",
    name: "Question sociale",
    pole: "salaries",
    mode: "installer",
    mission: "Répond à une question sociale avec le BOSS, le Code du travail et la convention collective, références à l'appui.",
    skill: {
      name: "question-sociale-sources",
      description:
        "Répond à une question sociale d'un salarié ou d'un employeur (congés, heures supplémentaires, absences, indemnités) en lisant le BOSS, le Code du travail et la convention collective du dossier.",
      body: body(
        "Réponse à une question sociale",
        "Tu réponds à une question sociale d'un salarié ou d'un employeur en lisant le BOSS, le Code du travail et la convention collective du dossier, et tu prépares la réponse avec les références.",
        `- la question, telle qu'elle a été posée, et qui la pose (salarié, employeur, gestionnaire) ;
- la convention collective du dossier (IDCC) et ses accords d'entreprise s'il y en a (fiche du dossier) ;
- les faits utiles à la réponse : contrat, ancienneté, temps de travail, dates, désignés par matricule.`,
        `1. Reformule la question en une phrase et liste les faits qui manquent pour y répondre.
2. Lis les textes dans cet ordre : le Code du travail, la convention collective du dossier et ses avenants, l'accord d'entreprise s'il existe, puis le BOSS pour les cotisations et les exonérations. Garde la référence et le lien de chaque texte.
3. Dis quel texte s'applique : la convention ou l'accord peut être plus favorable que la loi, ou l'aménager quand la loi le permet.
4. Pour un montant, un taux ou un plafond, lis la valeur en vigueur à la date de la situation et note sa date.
5. Écris la réponse courte, puis les conditions et les exceptions.
6. Rédige la réponse au ton de la fiche du dossier : pour un salarié, sans jargon ; pour un employeur, avec ce qu'il doit faire et pour quand.`,
        `1. La réponse courte, en 2 phrases.
2. Ce que disent les textes, avec la référence et le lien de chacun.
3. Ce qu'il faut vérifier avant de répondre.
4. Le brouillon de réponse.`,
        `- Si le texte ne tranche pas, dis-le et propose de demander l'avis de l'expert-comptable ou d'un avocat : ne tranche pas à sa place.
- Une question qui touche à un litige, un licenciement ou une rupture conventionnelle va au gestionnaire ou à l'expert-comptable : dis-le dans la réponse.`
      ),
    },
  },
  {
    id: "boite-paie",
    name: "Boîte paie",
    pole: "salaries",
    mode: "centrale",
    mission: "Trie les mails des salariés et des clients, range les pièces dans le bon dossier et prépare la réponse.",
  },
  {
    id: "attestations",
    name: "Attestations",
    pole: "salaries",
    mode: "centrale",
    mission: "Prépare les attestations demandées par les salariés et les dépose dans leur espace, après votre accord.",
  },
];

/* ─────────────────────────────── Les 10 prompts ─────────────────────────────── */

const PROMPTS: Prompt[] = [
  {
    number: "01",
    pole: "variables",
    title: "La demande de variables du mois",
    prompt: `Prépare le mail de demande des variables de [mois] pour le dossier [nom du client], à partir de la fiche du dossier. Liste ce qu'on attend : heures supplémentaires, primes habituelles, absences, entrées et sorties, et rappelle la date limite du [date]. Ton : [vouvoiement, direct et chaleureux]. 100 mots au plus, puis un tableau simple à remplir par le client.`,
  },
  {
    number: "02",
    pole: "variables",
    title: "Les heures supplémentaires du mois",
    prompt: `Voici les relevés d'heures de [mois] pour le dossier [nom du client], salariés désignés par leur matricule, et la durée du travail de la fiche du dossier. Calcule, semaine par semaine, les heures au-delà de la durée prévue, puis le total du mois par salarié et par taux de majoration. Lis les taux dans l'accord d'entreprise ou la convention collective, sinon dans le Code du travail, et donne l'article. Un tableau, puis les semaines qui posent question.`,
  },
  {
    number: "03",
    pole: "bulletins",
    title: "Les écarts de paie d'un mois sur l'autre",
    prompt: `Voici le journal de paie de [mois] et celui du mois précédent pour le dossier [nom du client], et les variables transmises par le client. Pour chaque salarié, désigné par son matricule : l'écart de brut et de net à payer, et la variable qui l'explique. Liste à part les écarts sans explication. N'affiche aucun numéro de sécurité sociale.`,
  },
  {
    number: "04",
    pole: "bulletins",
    title: "Les salaires face aux minima de la convention",
    prompt: `Voici les salariés du dossier [nom du client], par matricule, avec leur classification, leur durée du travail et leur salaire de base. Convention collective : [IDCC ou nom]. Lis la grille des salaires minima en vigueur pour [mois] dans la convention et ses avenants, avec le connecteur de sources officielles ou sur legifrance.gouv.fr. Pour chaque salarié : le minimum de sa classification, l'écart et la référence de l'avenant. Les salaires sous le minimum en premier.`,
  },
  {
    number: "05",
    pole: "mouvements",
    title: "Les mentions obligatoires d'un CDD",
    prompt: `Voici un projet de contrat à durée déterminée pour le dossier [nom du client]. Lis dans le Code du travail les mentions obligatoires d'un CDD et les cas de recours autorisés. Vérifie, une par une, que le projet contient chaque mention et que le motif est précis. Un tableau : Mention | Présente ou non | Article | Ce qu'il faut corriger. N'écris aucune donnée personnelle du salarié.`,
  },
  {
    number: "06",
    pole: "mouvements",
    title: "L'indemnité de licenciement, légale ou conventionnelle",
    prompt: `Salarié [matricule] du dossier [nom du client] : entré le [date], licenciement notifié le [date], préavis de [durée], salaires des 12 derniers mois : [montants]. Convention collective : [IDCC ou nom]. Lis dans le Code du travail le calcul de l'indemnité légale, et dans la convention celui de l'indemnité conventionnelle. Calcule les deux en montrant chaque étape, puis dis laquelle est la plus favorable. Donne les articles et les liens.`,
  },
  {
    number: "07",
    pole: "declarations",
    title: "Les anomalies d'un compte rendu de DSN",
    prompt: `Voici le compte rendu de la DSN de [mois] du dossier [nom du client]. Pour chaque anomalie : ce qu'elle veut dire en une phrase, la rubrique et le salarié concernés (par matricule), et ce qu'il faut corriger dans le logiciel de paie ou dans la prochaine DSN. Appuie-toi sur la documentation de net-entreprises.fr et donne le lien. Les anomalies bloquantes en premier.`,
  },
  {
    number: "08",
    pole: "declarations",
    title: "La paie face à la comptabilité",
    prompt: `Voici le journal de paie de [mois] du dossier [nom du client] et le grand livre des comptes 421, 431, 437, 4421 et 641 à 647 sur le même mois. Vérifie que l'écriture de paie reprend bien le journal : salaires bruts, charges patronales, cotisations dues, net à payer, prélèvement à la source. Un tableau des écarts, avec l'explication la plus probable de chacun. N'invente aucun montant.`,
  },
  {
    number: "09",
    pole: "salaries",
    title: "Pourquoi mon net a changé",
    prompt: `Un salarié (matricule [matricule]) demande pourquoi son net de [mois] est différent de celui de [mois précédent]. Voici ses deux bulletins. Explique l'écart ligne par ligne, puis écris-lui une réponse de 120 mots au plus, sans jargon : la raison principale d'abord. Liste à part, pour moi, ce qui ne s'explique pas et mérite une vérification.`,
  },
  {
    number: "10",
    pole: "salaries",
    title: "Une question sociale, avec le BOSS et la convention collective",
    prompt: `Question d'un salarié ou d'un client dont la convention collective est [IDCC ou nom] : [la question]. Lis le Code du travail, la convention collective et le BOSS, avec le connecteur de sources officielles ou sur legifrance.gouv.fr et boss.gouv.fr. Donne la réponse courte, les références et les liens, et dis si la convention est plus favorable que le Code du travail. Puis un brouillon de réponse, sans jargon.`,
  },
];

/* ─────────────────────────────── Les 6 routines ─────────────────────────────── */

const ROUTINES: Routine[] = [
  {
    number: "01",
    title: "Les variables reçues, chaque matin",
    agents: ["Variables", "Absences"],
    quand: "Chaque jour ouvré à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Lis les mails reçus des clients depuis hier avec le connecteur [Gmail ou Outlook], et les fichiers déposés dans [dossier partagé]. Pour chaque dossier qui a envoyé des variables : compétence variables-paie-mois, puis absences-conges-paie. Termine par la liste des dossiers qui n'ont encore rien envoyé, avec leur date limite. Prépare seulement : ne saisis rien et n'envoie rien.`,
  },
  {
    number: "02",
    title: "La relance des variables en retard",
    agents: ["Variables"],
    quand: "Le lendemain de la date limite des variables, à 9 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le lendemain de la date limite des variables indiquée dans la fiche d'un des dossiers de [la liste des dossiers paie], réponds seulement « Pas de relance aujourd'hui » et arrête-toi. Sinon : pour chaque dossier dont les variables sont incomplètes, compétence variables-paie-mois, et prépare la relance de ce qui manque. Prépare seulement : je relis et j'envoie moi-même.`,
  },
  {
    number: "03",
    title: "La paie du 25, à 8 h",
    agents: ["Contrôle", "Convention collective"],
    quand: "Le jour du contrôle de la paie (le 25 par défaut), à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le jour du contrôle de la paie indiqué dans la fiche du dossier (le 25 du mois par défaut, ou le jour ouvré qui précède), réponds seulement « Pas de contrôle de paie aujourd'hui » et arrête-toi. Sinon : pour [la liste des dossiers paie], lis les bulletins calculés avec le connecteur [nom de votre logiciel de paie] ou dans [dossier des exports]. Compétence controle-bulletins-paie, puis convention-collective-salaires. Termine par la liste des écarts, dossier par dossier, en commençant par ce qui est à corriger avant l'envoi. Ne modifie aucun bulletin et n'envoie rien.`,
  },
  {
    number: "04",
    title: "La DSN avant l'envoi",
    agents: ["DSN", "Charges sociales"],
    quand: "Le jour du contrôle de la DSN, à 8 h",
    frequence: "Jours ouvrés",
    prompt: `Si nous ne sommes pas le jour du contrôle de la DSN indiqué dans la fiche du dossier (deux jours ouvrés avant l'échéance par défaut), réponds seulement « Pas de contrôle de DSN aujourd'hui » et arrête-toi. Sinon : pour [la liste des dossiers paie], compétence controle-dsn-mensuelle sur la DSN du mois, puis rapprochement-charges-sociales. Commence par les anomalies qui bloquent l'envoi. Ne dépose rien.`,
  },
  {
    number: "05",
    title: "Les questions des salariés du matin",
    agents: ["Questions", "Question sociale"],
    quand: "Chaque jour ouvré à 8 h 30",
    frequence: "Jours ouvrés",
    prompt: `Lis les mails reçus des salariés et des clients depuis hier avec le connecteur [Gmail ou Outlook], dans [la boîte ou le dossier de la paie]. Pour une question sur un bulletin : compétence questions-salaries-net. Pour une autre question sociale : compétence question-sociale-sources. Un brouillon de réponse par question, les urgentes en premier. Ne réponds à aucun mail : je relis et j'envoie moi-même.`,
  },
  {
    number: "06",
    title: "Ce qui a changé au BOSS et dans les conventions",
    agents: ["Contrôle", "Convention collective", "Question sociale"],
    quand: "Chaque lundi à 7 h 30",
    frequence: "Chaque semaine",
    prompt: `Avec le connecteur de sources officielles (sinon boss.gouv.fr et legifrance.gouv.fr), liste ce qui a changé depuis lundi dernier au BOSS et dans les conventions collectives de [la liste des IDCC de vos dossiers]. Pour chaque nouveauté : ce qui change, en 2 lignes, la référence et le lien, et les dossiers concernés. Signale en tête tout changement d'une valeur utilisée en paie, comme le SMIC, le plafond de la sécurité sociale ou un minimum conventionnel. Rien d'autre.`,
  },
];

/* ─────────────────────────────── Les 4 workflows ─────────────────────────────── */

const WORKFLOWS: Workflow[] = [
  {
    number: "01",
    pole: "variables",
    title: "Les variables du mois",
    steps: [
      { agent: "Relances", mode: "centrale", text: "La demande de variables part à chaque client, après votre accord." },
      { agent: "Variables", mode: "installer", text: "Les variables reçues sont rassemblées, ce qui manque est relancé." },
      { agent: "Absences", mode: "installer", text: "Les absences et les congés sont rapprochés des justificatifs." },
      { agent: "Saisie des variables", mode: "centrale", text: "Les variables validées sont saisies dans le logiciel de paie." },
    ],
    prompt: `Lance les variables de [mois] pour le dossier [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Prépare la demande de variables au client, avec la date limite de la fiche du dossier. Je l'envoie moi-même.
2. Compétence variables-paie-mois, sur ce que le client a transmis.
3. Compétence absences-conges-paie.
4. Liste les variables prêtes à saisir.
N'écris rien dans le logiciel de paie : la saisie se fait dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "02",
    pole: "bulletins",
    title: "La paie du mois",
    steps: [
      { agent: "Saisie des variables", mode: "centrale", text: "Les variables du mois sont saisies." },
      { agent: "Calcul", mode: "centrale", text: "Les bulletins sont calculés dans le logiciel de paie." },
      { agent: "Contrôle", mode: "installer", text: "Chaque bulletin est comparé au mois précédent, au contrat et à la convention." },
      { agent: "Convention collective", mode: "installer", text: "Les minima et les primes de la convention sont vérifiés." },
      { agent: "Envoi des bulletins", mode: "centrale", text: "Les bulletins validés partent aux salariés, après votre accord." },
    ],
    prompt: `Lance le contrôle de la paie de [mois] pour le dossier [nom du client], une fois les bulletins calculés. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Compétence controle-bulletins-paie.
2. Compétence convention-collective-salaires.
3. Liste les corrections à faire avant l'envoi.
Ne modifie aucun bulletin et n'envoie rien : la saisie, le calcul et l'envoi se font dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "03",
    pole: "mouvements",
    title: "Les entrées et les sorties du mois",
    steps: [
      { agent: "Embauche", mode: "installer", text: "Le contrat et la déclaration d'embauche sont préparés." },
      { agent: "Dossier salarié", mode: "centrale", text: "Le salarié est créé dans le logiciel, la déclaration d'embauche part après votre validation." },
      { agent: "Sortie", mode: "installer", text: "Les sommes dues et les documents de fin de contrat sont préparés." },
      { agent: "Fin de contrat", mode: "centrale", text: "Les documents validés sont établis et remis au salarié." },
    ],
    prompt: `Lance les entrées et les sorties de [mois] pour le dossier [nom du client]. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Pour chaque embauche : compétence embauche-contrat-dpae.
2. Je fais relire et signer le contrat, et j'envoie la déclaration d'embauche moi-même.
3. Pour chaque départ : compétence sortie-salarie-solde.
4. Liste les documents de fin de contrat à établir, salarié par salarié.
N'écris rien dans le logiciel de paie : les salariés et les documents de fin de contrat se créent dans le logiciel, à la main ou par La Centrale.`,
  },
  {
    number: "04",
    pole: "declarations",
    title: "La DSN du mois",
    steps: [
      { agent: "Contrôle", mode: "installer", text: "Les bulletins du mois sont contrôlés et validés." },
      { agent: "DSN", mode: "installer", text: "La DSN est rapprochée du journal de paie, les anomalies sont signalées." },
      { agent: "Charges sociales", mode: "installer", text: "Les cotisations sont rapprochées, organisme par organisme." },
      { agent: "Dépôt DSN", mode: "centrale", text: "La DSN validée est déposée, les comptes rendus sont récupérés." },
    ],
    prompt: `Lance la DSN de [mois] pour le dossier [nom du client], une fois la paie validée. Étape par étape, et arrête-toi après chacune pour que je valide :
1. Vérifie que le contrôle des bulletins du mois est fait (compétence controle-bulletins-paie si besoin).
2. Compétence controle-dsn-mensuelle.
3. Compétence rapprochement-charges-sociales.
4. Liste ce qu'il faut corriger avant le dépôt.
Ne dépose rien : la DSN se dépose depuis le logiciel de paie, à la main ou par La Centrale.`,
  },
];

/* ─────────────────────────────── La fiche dossier ─────────────────────────────── */

export const FICHE_DOSSIER = `# Fiche dossier paie

À remplir une seule fois par dossier, et à mettre à jour quand il change. Tous les agents la lisent avant de travailler.
Faites une copie par dossier : fiche-dossier-[nom du dossier].md. Remplacez les [crochets].
N'y mettez ni mot de passe, ni code d'accès, ni donnée personnelle de salarié (nom, numéro de sécurité sociale, IBAN, santé).

## Le dossier

- Entreprise : [nom], [activité]
- Effectif : [nombre de salariés], établissements : [nombre]
- Convention collective : [nom et IDCC]
- Accords d'entreprise : [liste, ou aucun]
- Gestionnaire de paie en charge : [prénom]

## Le temps de travail

- Durée du travail : [35 h par semaine, forfait jours, autre]
- Temps partiels : [oui ou non]
- Heures supplémentaires : [payées ou récupérées ; accord d'entreprise ou convention]
- Relevé des heures transmis par : [client, badgeuse, outil]

## Les primes habituelles

- [Nom de la prime] : [qui y a droit], [montant ou calcul], [quel mois]
- [Nom de la prime] : …
- Avantages en nature : [véhicule, logement, repas, ou aucun]

## Absences et congés

- Maintien de salaire en cas d'arrêt : [selon la convention, l'accord, ou à vérifier]
- Subrogation : [oui ou non]
- Congés payés : [jours ouvrables ou ouvrés], période de référence : [dates]

## Mutuelle, prévoyance et retraite

- Mutuelle : [organisme], [qui est couvert]
- Prévoyance : [organisme], [cadres, non-cadres]
- Retraite complémentaire : [organisme]

## Le calendrier de la paie

- Demande des variables au client : le [jour] du mois
- Date limite de réception des variables : le [jour]
- Contrôle de la paie : le [jour] (le 25 par défaut)
- Paiement des salaires : le [jour]
- Échéance de la DSN : le [jour] du mois suivant ; contrôle de la DSN : le [jour]

## Vos outils

- Logiciel de paie : [logiciel]
- Réception des variables : [mail, dossier partagé, portail]
- Envoi des bulletins : [coffre-fort numérique, mail, portail]
- Messagerie : [Outlook, Gmail]

## Vos seuils et vos modèles

- Écart de salaire à signaler d'un mois sur l'autre : au-delà de [pourcentage] %
- Demande et relance des variables : [collez votre modèle, ou décrivez-le]
- Réponse aux salariés : [formule d'appel, signature, délai annoncé]
- Ton : [vouvoiement ou tutoiement ; formel, direct, chaleureux]

## Les règles de la maison

- Qui valide quoi : [le gestionnaire relit et valide les bulletins, la DSN et les envois ; l'expert-comptable ou le RAF tranche les cas délicats]
- Ce qu'on ne promet jamais par écrit : [montants d'indemnité, délais…]
- Ce que l'IA ne fait jamais seule : écrire dans le logiciel de paie, déposer une déclaration, envoyer un mail à un client ou à un salarié.
`;

/* ─────────────────────────────── La méthode RGPD ─────────────────────────────── */

const RGPD_ETAPES = [
  {
    title: "Le matricule à la place du nom",
    text: "Dans vos exports, gardez le matricule et retirez le nom et le prénom. La table qui relie les matricules aux noms reste sur votre poste : elle ne part jamais.",
  },
  {
    title: "Seulement les colonnes utiles",
    text: "Retirez le numéro de sécurité sociale, l'adresse, l'IBAN, la date de naissance (gardez l'âge si la tâche en a besoin) et les coordonnées personnelles.",
  },
  {
    title: "Jamais de données de santé",
    text: "Pas de motif d'arrêt, pas de certificat médical, pas de reconnaissance de handicap : « arrêt de travail du … au … » suffit à la paie.",
  },
  {
    title: "Les noms, remis chez vous",
    text: "Les agents rendent leurs fichiers par matricule. Vous remettez les noms sur votre poste, avec la table de correspondance.",
  },
];

const CONNECTEUR = {
  title: "Le connecteur sécurisé entre votre logiciel de paie et Claude",
  text: "Quel que soit votre logiciel de paie, Althoce construit le connecteur qui le relie à Claude de façon sécurisée. Il anonymise les données des salariés avant qu'elles n'arrivent à Claude : le nom devient un matricule, et le numéro de sécurité sociale, l'IBAN, l'adresse et les données de santé ne sortent jamais. Les agents travaillent sur les vraies données du dossier, sans export ni copier-coller.",
  points: [
    "Quel que soit votre logiciel de paie, même sans API",
    "Les données des salariés anonymisées avant d'arriver à Claude",
    "En lecture seule pour les agents de ce guide : rien n'est modifié dans votre logiciel",
    "Installé sur rendez-vous, sur vos serveurs ou sur un serveur hébergé en France",
  ],
};

const RGPD_COMPTE =
  "Claude Team ou Enterprise, jamais un compte personnel. Sur ces offres, vos conversations ne servent pas à entraîner les modèles par défaut, et l'addendum de traitement des données d'Anthropic s'applique. Ou La Centrale, hébergée en France ou sur vos propres serveurs.";

const RGPD_NOTE =
  "Connecteur ou exports masqués, seules les données utiles à la tâche partent : c'est le principe de minimisation du RGPD. Au sens du RGPD, des données rattachées à un matricule restent des données personnelles (on parle de pseudonymisation) : le compte professionnel reste donc indispensable.";

export const METHODE_RGPD = `# La méthode RGPD : masquer les données des salariés avant l'envoi

Une paie, ce sont des données personnelles, et parfois des données de santé. Deux règles avant d'envoyer quoi que ce soit à une IA : un compte professionnel, et seulement les données utiles à la tâche.

## Le plus simple : le connecteur sécurisé

${CONNECTEUR.text}

${CONNECTEUR.points.map((x) => `- ${x}`).join("\n")}

Il se met en place sur rendez-vous : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

## Le compte IA professionnel à utiliser

${RGPD_COMPTE}

## Sans connecteur : masquer vos exports, en 4 étapes

${RGPD_ETAPES.map((e, i) => `${i + 1}. ${e.title}. ${e.text}`).join("\n")}

## À savoir

${RGPD_NOTE}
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
  return `# Le service paie dans Claude

5 pôles, 20 agents, 40 ressources. Par Espoir Mwami, Althoce.
La page complète : https://guide-gratuit-pi.vercel.app${BASE}

## Par où commencer

1. Remplissez fiche-dossier-paie.md pour chaque dossier et ajoutez les fiches à un projet Claude « Paie ».
2. Lisez methode-rgpd.md. Le plus simple : le connecteur sécurisé d'Althoce relie votre logiciel de paie à Claude et anonymise les données des salariés (sur rendez-vous). Sans connecteur : un compte IA professionnel et des exports masqués (le matricule à la place du nom, rien de médical).
3. Installez trois agents pour commencer : Variables, Contrôle et Questions.

## Installer un agent

1. Gardez le fichier ZIP de l'agent tel quel, sans l'ouvrir.
2. Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence.
3. Choisissez le fichier : l'agent apparaît dans votre liste.
Prérequis : l'exécution de code activée (Paramètres > Capacités).

## Les 10 agents à installer

${installer}

Chaque agent livre un fichier propre (Excel ou Word) : le script scripts/livrable_althoce.py, inclus dans chaque agent, le met en forme.

## Sur La Centrale : ces 10 agents, et bien d'autres

Ils agissent directement dans vos logiciels. Ils tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce : hébergée en France ou sur vos propres serveurs, avec des modèles open source par défaut. Plus besoin de passer par Claude : tout passe par une seule plateforme.
Démo gratuite de 30 minutes : https://guide-gratuit-pi.vercel.app${BASE}#creneaux

${centrale}

## Le reste du dossier

- methode-rgpd.md : la méthode pour masquer les données des salariés
- prompts.md : les 10 prompts
- routines.md : les 6 routines à programmer dans Claude
- workflows.md : les 4 workflows

L'IA prépare, le gestionnaire valide. Rien ne part sans son accord.
`;
}

function promptsMd(): string {
  return `# Les 10 prompts\n\nRemplacez les [crochets], déposez les fichiers masqués du dossier dans la conversation et collez le prompt.\n\n${PROMPTS.map(
    (p) => `## ${p.number}. ${p.title} (${poleTitle(p.pole)})\n\n${p.prompt}\n`
  ).join("\n")}`;
}

function routinesMd(): string {
  return `# Les 6 routines\n\nDans Claude, demandez une tâche programmée et collez le texte de la routine. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase arrête la tâche les autres jours.\nOffres payantes de Claude uniquement. Les routines tournent dans le cloud, ordinateur éteint.\n\n${ROUTINES.map(
    (r) => `## ${r.number}. ${r.title}\n\nAgents : ${r.agents.join(", ")}\nQuand : ${r.quand}\nFréquence à choisir : ${r.frequence}\n\n${r.prompt}\n`
  ).join("\n")}`;
}

function workflowsMd(): string {
  return `# Les 4 workflows\n\nUn workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Les étapes marquées « La Centrale » agissent dans vos logiciels : dans Claude, vous les faites vous-même.\n\n${WORKFLOWS.map(
    (w) =>
      `## ${w.number}. ${w.title} (${poleTitle(w.pole)})\n\n${w.steps
        .map((s, i) => `${i + 1}. ${s.agent}${s.mode === "centrale" ? " (La Centrale)" : ""} : ${s.text}`)
        .join("\n")}\n\nPour le lancer dans Claude :\n\n${w.prompt}\n`
  ).join("\n")}`;
}

/** Le dossier complet : les 10 agents, la fiche dossier, la méthode RGPD, les prompts, les routines et les workflows */
export function packZip(): Uint8Array {
  return createZip([
    { path: `${SLUG}/LISEZ-MOI.md`, data: fr(lisezMoi()) },
    { path: `${SLUG}/fiche-dossier-paie.md`, data: fr(FICHE_DOSSIER) },
    { path: `${SLUG}/methode-rgpd.md`, data: fr(METHODE_RGPD) },
    ...SKILL_AGENTS.map((a) => ({ path: `${SLUG}/agents/${agentFile(a.skill)}`, data: agentZip(a.skill) })),
    { path: `${SLUG}/prompts.md`, data: fr(promptsMd()) },
    { path: `${SLUG}/routines.md`, data: fr(routinesMd()) },
    { path: `${SLUG}/workflows.md`, data: fr(workflowsMd()) },
  ]);
}

/* ─────────────────────────────── Contenu de la page ─────────────────────────────── */

export const SERVICE_PAIE = {
  slug: SLUG,
  metaTitle: fr("Le service paie dans Claude : 5 pôles, 20 agents, 40 ressources"),
  metaDescription: fr(
    "Variables, bulletins, entrées et sorties, déclarations, questions des salariés : 10 agents à installer dans Claude, 10 prompts, 6 routines, 4 workflows, la fiche dossier et la méthode RGPD. Les 10 agents qui agissent dans vos logiciels tournent sur La Centrale, la plateforme d'IA souveraine d'Althoce."
  ),
  eyebrow: fr("Ressource gratuite · Service paie"),
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Votre service paie dans Claude : <accent>5 pôles, 20 agents.</accent>"),
  subtitle: fr(
    "Pour les experts-comptables, gestionnaires et responsables de paie, RAF. 40 ressources : 10 agents à installer dans Claude, 10 prompts, 6 routines et 4 workflows, avec la fiche dossier que tous les agents lisent et la méthode RGPD pour masquer les données des salariés. Les 10 agents qui agissent dans vos logiciels (saisie des variables, calcul, dépôt de la DSN, envoi des bulletins) tournent sur La Centrale, notre plateforme d'IA souveraine."
  ),
  promises: ["10 agents prêts à installer", "10 prompts, 6 routines, 4 workflows", "La fiche dossier et la méthode RGPD", "Démo de La Centrale, 100 % gratuite"].map(fr),
  ctaDemo: fr("Réserver ma démo de La Centrale"),
  stats: [
    ["5", "pôles"],
    ["20", "agents"],
    ["40", "ressources"],
  ] as const,

  commencer: {
    title: fr("Par où commencer"),
    etapes: [
      {
        title: fr("Remplissez la fiche de chaque dossier"),
        text: fr("Convention collective, temps de travail, primes habituelles, calendrier de la paie : une seule fois par dossier. Ajoutez les fiches à un projet Claude « Paie » : tous les agents les lisent."),
      },
      {
        title: fr("Branchez votre logiciel de paie, en sécurité"),
        text: fr("Le connecteur sécurisé d'Althoce relie votre logiciel de paie à Claude et anonymise les données des salariés avant qu'elles n'arrivent à Claude. Sans connecteur : un compte IA professionnel et vos exports masqués, avec la méthode juste en dessous."),
      },
      {
        title: fr("Installez trois agents"),
        text: fr("Variables, Contrôle et Questions : les variables du mois, les bulletins contrôlés avant l'envoi et les réponses aux salariés. Ajoutez la routine du 25, puis les autres agents à votre rythme."),
      },
    ],
  },

  fiche: {
    title: fr("La fiche dossier, remplie une seule fois"),
    text: fr(
      "C'est elle qui évite de tout réexpliquer chaque mois. Les agents y lisent la convention collective, le temps de travail, les primes habituelles, le calendrier de la paie et qui valide quoi."
    ),
    steps: [
      fr("Téléchargez la fiche, faites-en une copie par dossier et remplacez les [crochets]."),
      fr("Dans Claude, créez un projet « Paie » et ajoutez les fiches à ses connaissances."),
      fr("Installez les agents : dans ce projet, ils lisent la fiche du dossier avant de travailler."),
    ],
    href: `${BASE}/fiche-dossier-paie.md`,
    file: "fiche-dossier-paie.md",
    contenu: fr(FICHE_DOSSIER),
  },

  /** La méthode RGPD promise par le post : le compte IA professionnel et le masquage des données */
  rgpd: {
    eyebrow: fr("La méthode RGPD"),
    title: fr("Masquer les données des salariés avant l'envoi"),
    intro: fr(
      "Une paie, ce sont des données personnelles, et parfois des données de santé. Deux règles avant d'envoyer quoi que ce soit à une IA : un compte professionnel, et seulement les données utiles à la tâche. Le plus simple : un connecteur qui s'en charge pour vous."
    ),
    connecteur: {
      title: fr(CONNECTEUR.title),
      text: fr(CONNECTEUR.text),
      points: CONNECTEUR.points.map(fr),
      cta: fr("Voir le connecteur en démo"),
    },
    etapesTitre: fr("Sans connecteur : masquer vos exports, en 4 étapes"),
    compte: { title: fr("Le compte IA professionnel à utiliser"), text: fr(RGPD_COMPTE) },
    etapes: RGPD_ETAPES.map((e) => ({ title: fr(e.title), text: fr(e.text) })),
    note: fr(RGPD_NOTE),
    href: `${BASE}/methode-rgpd.md`,
    file: "methode-rgpd.md",
    contenu: fr(METHODE_RGPD),
  },

  /** Le pitch, avant les agents (même ordre que les ressources Direction financière et Cabinet) */
  niveaux: {
    eyebrow: fr("Claude ou La Centrale"),
    title: fr("Dans Claude, vos agents préparent. Sur La Centrale, ils agissent."),
    intro: fr(
      "Les 10 agents de ce guide fonctionnent dans Claude : ils lisent les données de paie et vous rendent un fichier prêt à relire. Pour aller plus loin, il faut des agents qui écrivent dans vos logiciels : saisir les variables, lancer le calcul, déposer la DSN, envoyer les bulletins. Cela demande une solution faite pour ça, avec des accès réglés, vos règles et une trace de chaque action : La Centrale, la solution agentique d'Althoce. Et les données des salariés ne sont pas confiées à Claude : La Centrale est hébergée en France ou sur vos propres serveurs."
    ),
    colonnes: [
      {
        icon: "folderCheck" as IconName,
        title: fr("Dans Claude"),
        sousTitre: fr("Les 10 agents à installer de ce guide"),
        points: [
          fr("Ils lisent les données de paie et préparent le travail"),
          fr("Ils livrent un fichier Excel ou Word propre, prêt à relire"),
          fr("Vous saisissez, déclarez et envoyez vous-même"),
          fr("Les données des salariés passent par le connecteur sécurisé, qui les anonymise"),
        ],
      },
      {
        icon: "server" as IconName,
        title: fr("Sur La Centrale"),
        sousTitre: fr("Les 10 agents de ce guide, et bien d'autres"),
        points: [
          fr("Ils saisissent les variables, déposent la DSN et envoient les bulletins dans vos logiciels, après votre accord"),
          fr("Les données des salariés restent en France ou chez vous, avec des modèles open source par défaut"),
          fr("Chaque accès est réglé, chaque action est tracée"),
          fr("Plus besoin de passer par Claude : tout passe par une seule plateforme"),
        ],
      },
    ],
    note: fr("30 minutes en visio, 100 % gratuit, sans engagement."),
  },

  agents: {
    title: fr("Les 20 agents, une seule mission chacun"),
    intro: fr(
      "Organisés comme un vrai service paie : 5 pôles, 4 agents par pôle. Les 10 agents à installer lisent les données de paie et vous rendent un fichier propre, Excel ou Word, prêt à relire. Les 10 autres agissent dans vos logiciels : ils saisissent, déposent, envoient ou surveillent chaque jour. Ceux-là tournent sur La Centrale."
    ),
    pack: {
      title: fr("Les 10 agents, en un seul dossier"),
      text: fr("Les 10 fichiers d'agents, la fiche dossier, la méthode RGPD, les 10 prompts, les 6 routines et les 4 workflows."),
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
      title: fr("Branchés sur votre logiciel de paie, avec des données anonymisées"),
      text: fr(
        "Quel que soit votre logiciel de paie, Althoce construit le connecteur sécurisé qui le relie à Claude. Les agents lisent les vraies données du dossier, et le connecteur anonymise les données des salariés avant qu'elles n'arrivent à Claude."
      ),
      lien: fr("Voir le connecteur sécurisé"),
    },
  },
  poles: POLES.map((p) => ({ ...p, title: fr(p.title) })),
  liste: LISTE,

  centrale: {
    eyebrow: fr("La Centrale by Althoce"),
    title: fr("Ces 10 agents, et bien d'autres, tournent sur La Centrale"),
    intro: fr(
      "Saisir les variables, lancer le calcul, créer les salariés, déposer la DSN, envoyer les bulletins, surveiller les échéances : ces agents écrivent dans vos logiciels de paie. Nous les installons sur La Centrale, la plateforme d'IA souveraine d'Althoce, où vos agents, vos accès et vos règles sont au même endroit."
    ),
    question: fr("Vous ne voulez pas confier les données de vos salariés à une IA dont vous ne maîtrisez pas l'hébergement ? C'est pour cela que La Centrale existe."),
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
        text: fr("Ce que chaque agent peut consulter, quel gestionnaire accède à quel agent. Chaque action est tracée."),
      },
      {
        icon: "plug" as IconName,
        title: fr("Branchée sur vos logiciels"),
        text: fr("Logiciel de paie, GED, coffre-fort numérique, boîte mail : même les logiciels qui n'ont pas d'API."),
      },
      {
        icon: "userCheck" as IconName,
        title: fr("Rien ne part sans votre accord"),
        text: fr("Bulletins, déclarations, envois aux salariés : les agents préparent, vous validez."),
      },
    ],
    listeTitre: fr("Les 10 agents de ce guide"),
    autres: fr("Et bien d'autres"),
    surMesure: fr("La Centrale propose aussi bien d'autres agents. Chacun est paramétré avec vous, sur vos logiciels et vos règles. On commence par un seul : celui qui fait gagner le plus de temps au service paie."),
    lien: { label: fr("Découvrir La Centrale"), href: "https://althoce.com/ia-souveraine/" },
    rappel: {
      title: fr("Les 10 autres agents : sur La Centrale"),
      text: fr(
        "Ces 10 agents préparent : vous saisissez, vous déclarez et vous envoyez. Pour que la saisie des variables, le dépôt de la DSN et l'envoi des bulletins se fassent dans vos logiciels, avec les données des salariés hébergées en France ou chez vous, réservez la démo de La Centrale."
      ),
    },
  },

  demo: {
    eyebrow: fr("Démo de La Centrale · 100 % gratuit"),
    title: fr("Voyez vos agents travailler dans votre logiciel de paie, avec les données des salariés chez vous"),
    text: fr("30 minutes en visio. Venez avec la tâche qui coûte le plus de temps à votre service paie : on regarde ensemble ce qu'un agent peut en faire. Sans engagement."),
    apports: [
      { icon: "folderCheck" as IconName, title: fr("Les agents en action"), text: fr("Variables, contrôle, DSN : ce qu'ils font dans vos logiciels, et ce que vous validez.") },
      { icon: "server" as IconName, title: fr("L'hébergement des données"), text: fr("Un cloud sécurisé en France ou vos propres serveurs : ce qui convient à vos dossiers.") },
      { icon: "plug" as IconName, title: fr("Vos logiciels"), text: fr("Paie, GED, coffre-fort numérique : comment on les branche, même sans API.") },
      { icon: "route" as IconName, title: fr("Par où commencer"), text: fr("Un premier agent, sur la tâche qui coûte le plus de temps au service paie.") },
    ],
    rappelEyebrow: fr("La Centrale by Althoce"),
    rappelTitle: fr("Tous vos agents sur une seule plateforme, les données des salariés chez vous"),
    rappelText: fr(
      "Les 10 agents se testent dès aujourd'hui dans Claude. Pour passer à la vitesse supérieure, La Centrale réunit tous vos agents au même endroit, sans passer par Claude : ceux de ce guide, ceux qui agissent dans vos logiciels, et bien d'autres."
    ),
    rappelPoints: [
      fr("Les agents saisissent les variables, déposent la DSN et envoient les bulletins dans vos logiciels"),
      fr("Hébergée en France ou sur vos serveurs, modèles open source par défaut"),
      fr("Chaque action est tracée, rien ne part sans votre accord"),
      fr("On commence par un agent, sur la tâche qui coûte le plus de temps au service paie"),
    ],
    rappelNote: fr("Démo de 30 minutes en visio, 100 % gratuite, sans engagement."),
  },

  prompts: PROMPTS.map((p) => ({ ...p, title: fr(p.title), prompt: fr(p.prompt) })),
  promptsTitle: fr("Les 10 prompts, pôle par pôle"),
  promptsNote: fr("Dans une nouvelle conversation du projet « Paie » : remplacez les [crochets], déposez les fichiers masqués du dossier ou activez votre connecteur, puis collez."),

  routines: ROUTINES.map((r) => ({ ...r, title: fr(r.title), agents: r.agents.map(fr), quand: fr(r.quand), prompt: fr(r.prompt) })),
  routinesTitle: fr("Les 6 routines, qui tournent seules"),
  routinesNote: {
    steps: [
      fr("Dans Claude, demandez une tâche programmée : écrivez la fréquence (« Chaque jour ouvré à 8 h ») puis collez le texte de la routine. Dans Cowork, tapez /schedule."),
      fr("Vérifiez le nom, l'heure et la fréquence proposés, puis confirmez."),
      fr("Remplacez [nom de votre logiciel de paie] par votre connecteur. Sans connecteur, déposez les exports masqués dans le projet avant l'heure prévue."),
    ],
    mensuel: fr("Claude propose des routines chaque heure, chaque jour, les jours ouvrés ou chaque semaine, pas chaque mois. Pour une routine du mois, choisissez « jours ouvrés » : la première phrase du texte arrête la tâche les autres jours."),
    prerequis: fr(
      "Les routines demandent une offre payante de Claude (Pro, Max, Team ou Enterprise). Pour la paie, prenez Team ou Enterprise. Elles tournent dans le cloud, ordinateur éteint. Un connecteur réglé sur « Toujours demander » peut bloquer la routine : autorisez la lecture."
    ),
  },

  workflows: WORKFLOWS.map((w) => ({
    ...w,
    title: fr(w.title),
    steps: w.steps.map((s) => ({ ...s, agent: fr(s.agent), text: fr(s.text) })),
    prompt: fr(w.prompt),
  })),
  workflowsTitle: fr("Les 4 workflows, des variables à la DSN"),
  workflowsNote: fr(
    "Un workflow enchaîne plusieurs agents, avec votre validation entre chaque étape. Dans Claude, collez le texte de lancement : les étapes marquées La Centrale se font à la main dans votre logiciel. Sur La Centrale, elles s'enchaînent seules."
  ),

  brancher: {
    title: fr("Brancher les agents sur votre logiciel de paie et sur les textes officiels"),
    intro: fr("Les agents donnent le meilleur sur les vraies données du dossier et sur les textes en vigueur, pas sur des copier-coller. Quatre cas."),
    cas: [
      {
        icon: "plug" as IconName,
        title: fr("Votre logiciel de paie"),
        text: fr("Quel que soit votre logiciel de paie, même sans API, Althoce construit le connecteur sécurisé qui le relie à Claude. Il anonymise les données des salariés avant qu'elles n'arrivent à Claude. Il s'installe sur rendez-vous, sur vos serveurs ou sur un serveur hébergé en France. Les 10 agents à installer n'ont besoin que d'un accès en lecture."),
      },
      {
        icon: "scale" as IconName,
        title: fr("BOSS, Code du travail et conventions collectives"),
        text: fr("Avec le connecteur Sources officielles d'Althoce, les agents lisent le BOSS, le Code du travail et la convention collective du dossier, et donnent la référence et le lien. Il se découvre en démo :"),
        lien: { label: fr("le guide Claude et les sources officielles"), href: "/g/claude-sources-officielles" },
      },
      {
        icon: "mail" as IconName,
        title: fr("Votre messagerie"),
        text: fr("Avec le connecteur Gmail ou Outlook, les agents Variables et Questions lisent les mails reçus des clients et des salariés. Ils préparent les réponses, ils n'envoient rien."),
      },
      {
        icon: "upload" as IconName,
        title: fr("Sans connecteur : vos exports"),
        text: fr("Journal de paie, bulletins, DSN, relevés d'heures : déposez-les dans la conversation ou dans le projet, une fois masqués. Pour les textes, les agents lisent alors boss.gouv.fr et legifrance.gouv.fr."),
      },
    ],
  },

  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les données des salariés sont personnelles : Claude Team ou Enterprise, avec l'addendum de traitement des données, et le connecteur sécurisé qui les anonymise (ou la méthode RGPD de cette page). Ou La Centrale, hébergée chez vous.") },
    { icon: "lock" as IconName, title: fr("Des accès en lecture"), text: fr("Pour les 10 agents à installer, un connecteur en lecture suffit : ils ne modifient rien dans votre logiciel de paie.") },
    { icon: "calendar" as IconName, title: fr("La date des données"), text: fr("Chaque agent écrit la date des données qu'il a lues. Un export d'hier donne un contrôle d'hier.") },
    { icon: "userCheck" as IconName, title: fr("L'IA prépare, le gestionnaire valide"), text: fr("Rien ne part sans son accord : ni bulletin, ni déclaration, ni réponse à un salarié.") },
  ],

  sources: [
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Centre d'aide Claude : Schedule recurring tasks in Claude Cowork", href: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
    { label: "Confidentialité Claude : Is my data used for model training?", href: "https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "RGPD (règlement 2016/679) : article 5 et considérant 26", href: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
    { label: "BOSS : Bulletin officiel de la sécurité sociale", href: "https://boss.gouv.fr/" },
    { label: "Légifrance : Code du travail et conventions collectives", href: "https://www.legifrance.gouv.fr/" },
    { label: "Althoce : La Centrale", href: "https://althoce.com/ia-souveraine/" },
  ],
  verifiedOn: "19/12/2026",
  author: "Espoir Mwami",
};
