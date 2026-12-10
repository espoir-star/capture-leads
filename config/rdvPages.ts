/**
 * Pages de rendez-vous : /rdv/<slug>. Le visiteur réserve directement un créneau
 * dans un agenda de rendez-vous Google, sans formulaire ni email intermédiaire.
 * L'agenda est affiché ouvert dès l'arrivée sur la page (choix d'Espoir du
 * 28/10/2026, components/BookingCalendar.tsx).
 *
 * Une page = un bloc de configuration : tous les textes affichés sont ici, et les
 * blocs sous l'en-tête s'affichent dans l'ordre de `blocks`. La mise en page est
 * commune (app/rdv/[slug]/page.tsx). Uniquement des faits vérifiés ou le texte du
 * post qui mène à la page.
 *
 * audit-connecteurs, post du 29/10/2026 « Catégoriser, lettrer, saisir » (audit
 * d'installation gratuit, texte d'Espoir) : logiciels et temps gagné donnés par
 * Espoir le 28/10/2026 (ACD, Cegid Loop, Sage Génération Experts, MyUnisoft, Inqom en
 * écriture comme Pennylane ; logiciels fermés en sur mesure ; aucune mention du
 * fichier FEC ; « une matinée par dossier […] se relit en quelques minutes », texte
 * du post), lecture seule du MCP Pennylane revérifiée sur pennylane.com/fr/mcp le
 * 28/10/2026, Isacompta édité par AGIRIS pour les cabinets (agiris.fr). Le 21/11/2026,
 * Espoir en fait la page de la démo gratuite du post « connecteur ACD en écriture »
 * (mot clé DEMO, même lien au1) : boutons « Réserver ma démo gratuite » et ACD mis en avant.
 * Le 02/12/2026, Espoir republie le post avec Copilot à côté de Claude et ChatGPT (mot clé
 * CONNECTEURS, lien au2) et demande d'ajouter Copilot à la page. Faits Copilot vérifiés le
 * 30/11/2026 sur Microsoft Learn et déjà publiés dans la ressource Sage (content/guides/
 * claude-sage.ts) : un agent Copilot Studio se connecte à un serveur MCP existant, il se publie
 * dans Microsoft 365 Copilot et Teams. La confirmation avant exécution d'un outil Copilot Studio
 * est désactivée par défaut : la page ne promet donc pas de confirmation propre à Copilot,
 * l'accord est porté par le réglage du connecteur à l'installation (même mention que Sage).
 * Le même jour, Espoir repasse la page en « audit d'installation gratuit », comme le post
 * (« Ce que l'audit d'installation vous apporte », « Audit d'installation 100 % gratuit ») :
 * bandeau, titre de l'onglet, agenda, boutons « Réserver mon audit gratuit ». ACD reste en avant.
 *
 * demo-agents-ia, post du 10/11/2026 « Saisie, rapprochement, collecte des pièces »
 * (démo de la plateforme d'agents IA, texte d'Espoir, dont « plus de 20 cabinets ») :
 * d'abord les tâches automatisées, puis l'agenda, puis ce que la démo apporte, pour
 * que le visiteur se projette avant de réserver (demande d'Espoir du 10/11/2026).
 * Chaque tâche décrit le travail nommé dans le post, avec sa règle « les agents
 * préparent, vos collaborateurs valident ». Agenda « Pré-audit IA offert - Althoce »
 * vérifié le 10/11/2026 (30 min, Google Meet, le même que les guides et les emails) ;
 * « ce qui prend trop de place aujourd'hui » repris du pré-audit offert d'althoce.com.
 *
 * agent-pieces, post « Le vrai temps perdu dans un cabinet, ce n'est pas la saisie.
 * C'est courir après les pièces » (texte d'Espoir du 12/11/2026) : ce que fait l'agent,
 * puis comment les agents passent sur les espaces officiels, d'après la capture de
 * l'onglet Agents de la plateforme fournie par Espoir le 12/11/2026 (un agent par
 * espace : Impôts, URSSAF, URSSAF · TNS, INPI, jedeclare.com, BODACC ; « Dernier
 * passage », « Accès à rétablir », « Pas branché », bouton « Relever maintenant »),
 * puis l'agenda du pré-audit offert. « Aucune donnée client n'est envoyée aux IA grand
 * public » : post du 10/11/2026 sur la même plateforme.
 */
import type { IconName } from "@/components/icons/lucide";

/** Carte : icône, titre, texte */
export interface RdvPoint {
  icon: IconName;
  title: string;
  text: string;
}

/** Phrase précédée d'une icône (honnêteté, preuve) */
export interface RdvNote {
  icon: IconName;
  text: string;
}

/** Ligne de la liste détaillée : tuile d'icône à gauche et pastille à droite, facultatives */
export interface RdvDetail {
  icon?: IconName;
  title: string;
  status?: string;
  text: string;
  source?: { label: string; url: string };
}

/** Blocs affichés sous l'en-tête, dans l'ordre choisi pour chaque page */
export type RdvBlock =
  /** Cartes juste sous l'en-tête : titre discret en petites capitales, phrase en dessous */
  | { kind: "apports"; title: string; items: RdvPoint[]; note: RdvNote }
  /** Section titrée de cartes ; ligne « et d'autres », encadrés et phrase facultatifs */
  | {
      kind: "cartes";
      id: string;
      eyebrow: string;
      title: string;
      items: RdvPoint[];
      more?: string;
      /** Encadré mis en avant (icône, titre, texte) */
      highlight?: RdvPoint;
      /** Encadré de points forts (titre et liste) */
      points?: { title: string; items: string[] };
      note?: RdvNote;
    }
  /** Capture de l'interface (cliquable, taille réelle), légende, explications et phrase facultative */
  | {
      kind: "apercu";
      id: string;
      eyebrow: string;
      title: string;
      /** Fichier de public/, dimensions réelles en pixels */
      image: { src: string; alt: string; width: number; height: number; caption: string };
      items: RdvPoint[];
      note?: RdvNote;
    }
  /** Encadré mis en avant, liste des tâches (la dernière ligne dit qu'elle n'est pas exhaustive) et carte à côté */
  | {
      kind: "travail";
      id: string;
      eyebrow: string;
      title: string;
      highlight: RdvPoint;
      tasks: string[];
      tasksMore: string;
      aside: RdvPoint;
    }
  /** Liste détaillée (logiciels, données…), puis relance vers les créneaux */
  | { kind: "liste"; id: string; eyebrow: string; title: string; items: RdvDetail[]; cta: string }
  /** L'agenda (ancre #creneaux) */
  | { kind: "agenda" };

export interface RdvPage {
  slug: string;
  /** Métadonnées (onglet, partage) */
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: string;
  subtitle: string;
  /** Pastille après la durée et Google Meet (« Gratuit », « Offert ») */
  priceLabel: string;
  /** Texte des boutons qui mènent à l'agenda (par défaut « Choisir mon créneau ») */
  ctaLabel?: string;
  booking: {
    /** Lien public de l'agenda (nouvel onglet) */
    url: string;
    /** Même agenda, version intégrable (gv=true) */
    embedUrl: string;
    title: string;
    durationMin: number;
  };
  host: { name: string; role: string; photo: string };
  blocks: RdvBlock[];
  /** Webinar proposé à ceux qui ne réservent pas (affiché tant que les inscriptions sont ouvertes) */
  webinarSlug?: string;
}

export const ESPOIR = { name: "Espoir Mwami", role: "Fondateur d'Althoce", photo: "/webinar/espoir-mwami.jpg" };

/** Agenda « Pré-audit IA offert - Althoce » : guides, emails, pages merci, démo et pièces (30 min, Google Meet). */
export const PRE_AUDIT_BOOKING_URL = "https://calendar.app.google/JmhxjFqk2kybuFLR9";
export const PRE_AUDIT_BOOKING_EMBED =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3fJwV7FRh514CDPeI7xaMilYOxLNenoXdF9ZNlL4NRkEUuO5fK3TUzHRcdNsf4A3IwA8Xx0Xbl?gv=true&hl=fr";

/** Agenda « Connecteurs IA MCP - By Althoce » (le même que althoce.com/connecteurs) : démo des connecteurs, 30 min, Google Meet. */
export const DEMO_CONNECTEURS_BOOKING_URL = "https://calendar.app.google/m6thfjDsXzEqKdkKA";
export const DEMO_CONNECTEURS_BOOKING_EMBED =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ1V23SISY0aSuyhcnrP4bc_sW4fiTlVVr4FmYIMIGcBSEmD5RiEkyMrrO4YWE9SY_-YTHJxE6I_?gv=true&hl=fr";

/**
 * Agenda affiché sur la page merci des captures (app/r/[slug]/merci). Par défaut le pré-audit ;
 * une ressource qui promet une démo (connecteurs, comme Sage) affiche l'agenda de la démo
 * (lib/ressources.ts, merci.agenda). Le slug sert au suivi GA4 (rdv_slug) : un par agenda.
 */
export const MERCI_AGENDAS = {
  "pre-audit": {
    eyebrow: "PRÉ-AUDIT · 100 % GRATUIT",
    url: PRE_AUDIT_BOOKING_URL,
    embedUrl: PRE_AUDIT_BOOKING_EMBED,
    title: "Pré-audit IA offert",
    slug: "pre-audit-merci",
  },
  "demo-connecteurs": {
    eyebrow: "DÉMO EN DIRECT · 100 % GRATUIT",
    url: DEMO_CONNECTEURS_BOOKING_URL,
    embedUrl: DEMO_CONNECTEURS_BOOKING_EMBED,
    title: "Démo gratuite",
    slug: "demo-connecteurs-merci",
  },
  /** Démo de La Centrale (plateforme d'IA souveraine) : même agenda de 30 min que le pré-audit, suivi à part */
  "demo-centrale": {
    eyebrow: "DÉMO DE LA CENTRALE · 100 % GRATUIT",
    url: PRE_AUDIT_BOOKING_URL,
    embedUrl: PRE_AUDIT_BOOKING_EMBED,
    title: "Démo de La Centrale",
    slug: "demo-centrale-merci",
  },
} as const;
export type MerciAgenda = keyof typeof MERCI_AGENDAS;

export const RDV_PAGES: Readonly<Record<string, RdvPage>> = {
  "audit-connecteurs": {
    slug: "audit-connecteurs",
    metaTitle: "Audit d'installation gratuit : votre IA dans votre logiciel",
    metaDescription:
      "30 minutes en visio pour savoir ce que Claude, ChatGPT ou Copilot peuvent lire et écrire dans votre logiciel, ACD compris, et ce que votre IA peut préparer à votre place.",
    eyebrow: "Audit d'installation · 100 % gratuit",
    title: "Votre IA peut-elle <accent>écrire dans votre logiciel ?</accent>",
    subtitle: "En 30 minutes de visio, vous savez ce que Claude, ChatGPT ou Copilot peuvent faire dans ACD ou dans votre logiciel, et par où commencer.",
    priceLabel: "Gratuit",
    ctaLabel: "Réserver mon audit gratuit",
    booking: {
      // Agenda « Connecteurs IA MCP - By Althoce » (le même que althoce.com/connecteurs) : 30 min, Google Meet.
      url: DEMO_CONNECTEURS_BOOKING_URL,
      embedUrl: DEMO_CONNECTEURS_BOOKING_EMBED,
      title: "Audit d'installation gratuit",
      durationMin: 30,
    },
    host: ESPOIR,
    blocks: [
      {
        kind: "apports",
        title: "Ce que l'audit d'installation vous apporte",
        items: [
          { icon: "plug", title: "Ce qui est branchable", text: "Sur votre logiciel : lecture, écriture, ou les deux." },
          { icon: "route", title: "La méthode adaptée", text: "Connecteur officiel ou sur mesure, adapté aux spécificités de votre logiciel." },
          { icon: "listChecks", title: "Les tâches à confier en premier", text: "Et le temps gagné sur chacune." },
          { icon: "userCheck", title: "Le bon compte Claude, ChatGPT ou Copilot", text: "Pour traiter des données clients." },
        ],
        note: { icon: "shieldCheck", text: "Si votre logiciel ne permet pas l'écriture, on vous le dit dès l'audit." },
      },
      { kind: "agenda" },
      {
        kind: "travail",
        id: "ia",
        eyebrow: "Ce que votre IA prépare à votre place",
        title: "Vous ne saisissez plus, vous validez",
        highlight: {
          icon: "clock",
          title: "Une matinée par dossier, relue en quelques minutes",
          text: "Catégoriser, lettrer, saisir : votre IA le prépare pendant que vous faites autre chose. Vous relisez, vous validez.",
        },
        tasks: [
          "Catégoriser les transactions",
          "Affecter un tiers",
          "Ventiler une facture fournisseur",
          "Lettrer et rapprocher",
          "Passer des écritures",
        ],
        tasksMore: "Et d'autres tâches, selon vos besoins",
        aside: {
          icon: "shieldCheck",
          title: "Votre IA propose, vous décidez.",
          text: "Rien ne part dans le dossier sans votre accord. Dans Claude, chaque type d'action se règle sur « toujours autorisé », « validation requise » ou « bloqué ». Dans ChatGPT, les écritures demandent une confirmation par défaut. Avec Copilot, le connecteur est réglé à l'installation pour demander votre accord avant d'écrire.",
        },
      },
      {
        kind: "liste",
        id: "logiciels",
        eyebrow: "Votre logiciel",
        title: "Chaque connecteur s'adapte à votre logiciel",
        items: [
          {
            title: "ACD",
            status: "Lecture et écriture",
            text: "Connecteur Althoce : votre IA lit vos dossiers ACD et y passe les écritures, avec votre validation.",
          },
          {
            title: "Pennylane",
            status: "Lecture et écriture",
            text: "Le connecteur officiel est en lecture seule à ce jour. Le connecteur Althoce ajoute l'écriture.",
            source: { label: "pennylane.com/fr/mcp", url: "https://www.pennylane.com/fr/mcp" },
          },
          {
            title: "Cegid Loop, Sage Génération Experts, MyUnisoft, Inqom",
            status: "Lecture et écriture",
            text: "Comme pour Pennylane, votre IA lit vos dossiers et y écrit, avec votre validation.",
          },
          {
            title: "Cegid Quadra, Quadratus, Coala, Isacompta (AGIRIS)",
            status: "Sur mesure",
            text: "Logiciels fermés : on construit un connecteur sur mesure.",
          },
        ],
        cta: "Votre logiciel n'est pas dans la liste ? C'est l'objet de l'audit.",
      },
      {
        kind: "liste",
        id: "assistants",
        eyebrow: "Votre IA",
        title: "Claude, ChatGPT ou Copilot : le même connecteur",
        items: [
          {
            title: "Claude",
            text: "Avec un compte Team ou Enterprise : un propriétaire de l'organisation ajoute le connecteur, puis chacun s'y connecte.",
          },
          {
            title: "ChatGPT",
            text: "Avec un compte Business ou Enterprise. Les écritures demandent une confirmation par défaut.",
          },
          {
            title: "Copilot",
            text: "Avec votre compte Microsoft professionnel : le connecteur s'ajoute à un agent Copilot Studio, que vous utilisez depuis Microsoft 365 Copilot ou Teams.",
            source: {
              label: "learn.microsoft.com",
              url: "https://learn.microsoft.com/fr-fr/microsoft-copilot-studio/mcp-add-existing-server-to-agent",
            },
          },
        ],
        cta: "Le bon compte pour traiter vos données comptables dans les règles du RGPD : on le choisit ensemble pendant l'audit.",
      },
    ],
    webinarSlug: "connecteurs-mcp-cabinets",
  },
  "demo-agents-ia": {
    slug: "demo-agents-ia",
    metaTitle: "Démo : tous les agents IA du cabinet sur une seule plateforme",
    metaDescription:
      "30 minutes en visio : la plateforme d'agents IA montrée sur de vrais dossiers, et votre pré-audit offert. Vos données ne quittent jamais l'Europe.",
    eyebrow: "Démo en visio · Pré-audit offert",
    title: "Ce qui prend des jours au cabinet <accent>tourne désormais tout seul</accent>",
    subtitle: "Tous les agents IA du cabinet sur une seule plateforme, installée chez vous. Vos données ne quittent jamais l'Europe.",
    priceLabel: "Offert",
    booking: {
      // Agenda « Pré-audit IA offert - Althoce » (le même que les guides et les emails) : 30 min, Google Meet.
      url: PRE_AUDIT_BOOKING_URL,
      embedUrl: PRE_AUDIT_BOOKING_EMBED,
      title: "Démo et pré-audit",
      durationMin: 30,
    },
    host: ESPOIR,
    blocks: [
      {
        kind: "cartes",
        id: "plateforme",
        eyebrow: "La plateforme",
        title: "Ce qu'elle automatise dans votre cabinet",
        items: [
          {
            icon: "receipt",
            title: "La saisie et la production",
            text: "Les pièces sont saisies, la production avance. Vos collaborateurs relisent et valident.",
          },
          {
            icon: "arrowLeftRight",
            title: "Le rapprochement bancaire",
            text: "Les opérations bancaires sont rapprochées des pièces et des écritures. Vous validez les propositions.",
          },
          {
            icon: "mail",
            title: "La collecte des pièces auprès de vos clients",
            text: "Les pièces manquantes sont demandées à vos clients et réunies dans le dossier. Rien ne part sans votre validation.",
          },
          {
            icon: "landmark",
            title: "Les documents des espaces officiels",
            text: "Impôts, URSSAF, BODACC : les documents sont récupérés pour vous, sans vous connecter site par site.",
          },
        ],
        more: "Et bien d'autres tâches du quotidien",
        points: {
          title: "Ce qui change pour le cabinet",
          items: [
            "Les agents préparent, vos collaborateurs valident",
            "Plus de copier-coller entre cinq outils",
            "Un seul endroit pour suivre tous les dossiers",
          ],
        },
        note: { icon: "building", text: "La solution tourne déjà dans plus de 20 cabinets." },
      },
      { kind: "agenda" },
      {
        kind: "cartes",
        id: "demo",
        eyebrow: "En 30 minutes",
        title: "Ce que la démo vous apporte",
        items: [
          { icon: "video", title: "Des cas d'usage concrets", text: "Montrés en direct, sur de vrais dossiers." },
          { icon: "scanSearch", title: "Votre pré-audit", text: "Ce qui prend trop de place à votre cabinet aujourd'hui." },
          { icon: "route", title: "Par où commencer", text: "Les premiers agents à mettre en place chez vous." },
          { icon: "messageSquareText", title: "Vos questions", text: "Installation, données, validation : on y répond en direct." },
        ],
      },
      {
        kind: "liste",
        id: "donnees",
        eyebrow: "Vos données",
        title: "Vos données restent chez vous",
        items: [
          {
            icon: "server",
            title: "En Europe, ou sur votre serveur",
            text: "Les agents tournent sur des modèles hébergés en Europe, ou directement sur votre serveur.",
          },
          { icon: "lock", title: "Pas d'IA grand public", text: "Aucune donnée client n'y est envoyée." },
          { icon: "shieldCheck", title: "Votre validation d'abord", text: "Rien ne part chez un client sans votre validation." },
        ],
        cta: "Votre cabinet a des exigences particulières ? C'est l'objet du pré-audit.",
      },
    ],
  },
  "agent-pieces": {
    slug: "agent-pieces",
    metaTitle: "Démo : l'agent IA qui court après les pièces à votre place",
    metaDescription:
      "Il repère les pièces manquantes, relance vos clients et récupère les documents sur les espaces impôts et URSSAF. Démo complète sur un vrai dossier, 100 % gratuite.",
    eyebrow: "Démo sur un vrai dossier · 100 % gratuit",
    title: "Le vrai temps perdu au cabinet, <accent>c'est courir après les pièces</accent>",
    subtitle: "Un agent IA repère les pièces manquantes, relance vos clients et récupère les documents sur les espaces impôts et URSSAF.",
    priceLabel: "Gratuit",
    booking: {
      // Agenda « Pré-audit IA offert - Althoce » (le même que la démo du 10/11, les guides et les emails) : 30 min, Google Meet.
      url: PRE_AUDIT_BOOKING_URL,
      embedUrl: PRE_AUDIT_BOOKING_EMBED,
      title: "Démo et pré-audit",
      durationMin: 30,
    },
    host: ESPOIR,
    blocks: [
      {
        kind: "cartes",
        id: "agent",
        eyebrow: "L'agent",
        title: "Ce qu'il fait chaque jour",
        items: [
          { icon: "scanSearch", title: "Il repère les pièces manquantes", text: "Dans chaque dossier suivi, sans que vous ayez à faire le tour." },
          { icon: "mail", title: "Il relance le client", text: "Avec un message prêt. Vous le validez, puis il part." },
          {
            icon: "landmark",
            title: "Il récupère les documents officiels",
            text: "L'avis de CFE sur l'espace impôts, l'attestation URSSAF : il va les chercher pour vous.",
          },
          { icon: "folderCheck", title: "Il range tout au bon dossier", text: "Chaque pièce reçue ou récupérée arrive dans le dossier du client." },
        ],
        highlight: {
          icon: "sunrise",
          title: "Le matin, vous ne voyez que ce qui a changé",
          text: "Pièces reçues, documents récupérés, accès à rétablir : tout est signalé, dossier par dossier.",
        },
      },
      {
        kind: "apercu",
        id: "interface",
        eyebrow: "Comment ça marche",
        title: "Des agents qui vont sur les espaces à votre place",
        image: {
          src: "/rdv/onglet-agents.webp",
          alt: "Onglet Agents de la plateforme : un agent par espace (Impôts, URSSAF, INPI, URSSAF · TNS, jedeclare.com, BODACC), avec les dossiers relevés, l'heure du dernier passage et ce qui bloque.",
          width: 2000,
          height: 1293,
          caption: "L'onglet Agents de la plateforme : chaque espace, ses dossiers relevés et ce qui bloque.",
        },
        items: [
          {
            icon: "landmark",
            title: "Un agent par espace",
            text: "Impôts, URSSAF, URSSAF · TNS, INPI, jedeclare.com, BODACC : chaque agent est branché sur son espace et y relève vos dossiers.",
          },
          { icon: "clock", title: "Un relevé chaque jour", text: "Chaque agent passe sur vos dossiers suivis. L'heure du dernier passage est affichée." },
          { icon: "triangleAlert", title: "Ce qui bloque est signalé", text: "Un accès à rétablir, un dossier pas encore branché : vous savez où agir." },
          { icon: "refreshCw", title: "Un relevé quand vous voulez", text: "Le bouton « Relever maintenant » lance un passage à la demande." },
        ],
        note: {
          icon: "listChecks",
          text: "Ce même agent fait partie d'une plateforme qui gère aussi la saisie et le rapprochement. Commencez par les pièces : c'est là que le temps part.",
        },
      },
      { kind: "agenda" },
      {
        kind: "cartes",
        id: "demo",
        eyebrow: "En 30 minutes",
        title: "Ce que la démo vous apporte",
        items: [
          { icon: "video", title: "Une démo complète", text: "Sur un vrai dossier, de la pièce manquante au document rangé." },
          { icon: "scanSearch", title: "Votre pré-audit", text: "Ce qui prend trop de place à votre cabinet aujourd'hui." },
          { icon: "route", title: "Par où commencer", text: "Les espaces et les dossiers à brancher en premier." },
          { icon: "messageSquareText", title: "Vos questions", text: "Accès, données, validation : on y répond en direct." },
        ],
      },
      {
        kind: "liste",
        id: "donnees",
        eyebrow: "Vos données",
        title: "Vos données restent en Europe, ou chez vous",
        items: [
          {
            icon: "server",
            title: "En Europe, ou sur votre propre serveur",
            text: "Les agents tournent sur des modèles hébergés en Europe, ou directement sur votre serveur.",
          },
          { icon: "shieldCheck", title: "Votre validation d'abord", text: "Aucune relance ne part chez un client sans votre validation." },
          { icon: "lock", title: "Pas d'IA grand public", text: "Aucune donnée client n'y est envoyée." },
        ],
        cta: "Votre cabinet a des exigences particulières ? C'est l'objet du pré-audit.",
      },
    ],
  },
};

export function getRdvPage(slug: string): RdvPage | undefined {
  return Object.hasOwn(RDV_PAGES, slug) ? RDV_PAGES[slug] : undefined;
}

export function getRdvSlugs(): string[] {
  return Object.keys(RDV_PAGES);
}
