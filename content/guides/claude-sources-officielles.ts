/**
 * Ressource « Claude et les sources officielles » (post d'Espoir du 04/12/2026 « J'ai branché
 * Claude sur le BOFiP, le BOSS et Légifrance », experts-comptables, collaborateurs, gestionnaires
 * de paie, juristes, DAF ; mot clé SOURCES, lien so1). Le post promet « la démarche pour brancher
 * Claude aux sources officielles, étape par étape, avec 10 questions à tester ».
 *
 * Consigne d'Espoir du 04/12/2026 : dire qu'Althoce propose un connecteur à brancher dans Claude,
 * qui regroupe les sources officielles et permet de les interroger directement ; pousser à
 * réserver la démo (agenda « Connecteurs IA MCP - By Althoce », le même que /rdv/audit-connecteurs
 * et la démo Sage) ; donner ce qui se branche seul et gratuitement (un skill, le serveur officiel
 * de data.gouv.fr).
 *
 * Périmètre du connecteur : outils du serveur MCP Sources officielles d'Althoce, relevés le
 * 04/12/2026 (BOFiP en vigueur et actualités, calendrier fiscal, conventions fiscales, réponses
 * ministérielles, taux des comptes courants d'associés ; BOSS, conventions collectives (IDCC),
 * accords d'entreprise, SMIC et plafonds, taux AT/MP, versement mobilité ; codes en vigueur,
 * Journal officiel, Cour de cassation, cours d'appel, Conseil d'État, Conseil constitutionnel ;
 * Sirene, RNE, BODACC et procédures collectives, comptes annuels déposés, TVA intracommunautaire,
 * marques ; plan comptable général, règlements ANC, NEP, taux d'usure, taux de l'intérêt légal).
 * Liste complète des sources (7 familles) : voir `familles` plus bas, recoupée le 04/12/2026 avec
 * agent-flow.pro/sources. IA compatibles : Claude, ChatGPT, Mistral, Perplexity, et Copilot
 * (confirmé par Espoir le 04/12/2026).
 * Exemple réel du 04/12/2026 : pour une clôture au 31/12/2026, le connecteur déclare le taux des
 * comptes courants d'associés « non déterminable » (taux du 4e trimestre 2026 pas encore publié),
 * donne la méthode et le lien BOFiP (BOI-BIC-CHG-50-50-30) et n'avance aucun chiffre. Second
 * exemple du même jour : plafond de la sécurité sociale 2027 = 4 075 €/mois, 48 900 €/an (arrêté du
 * 18/11/2026, JORFTEXT000055159295), plafond 2026 = 4 005 € jusqu'au 31/12.
 *
 * Faits vérifiés : connecteurs personnalisés ouverts sur Free, Pro, Max, Team et Enterprise ; sur
 * Team et Enterprise, un propriétaire l'ajoute, puis chacun s'y connecte (centre d'aide Claude,
 * article 11175166, vérifié le 30/11/2026). Skills : exécution de code requise, nom ≤ 64 et
 * description ≤ 200 caractères (article 12512180, vérifié le 17/11/2026). Serveur officiel
 * data.gouv.fr : https://mcp.data.gouv.fr/mcp, sans compte ni clé (guide Gouv d'août 2026,
 * serveur joignable le 04/12/2026).
 */
import type { IconName } from "@/components/icons/lucide";
import { createZip } from "@/lib/zip";

/** Typographie française : espaces insécables avant : ; ? ! » % € et après « */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) (\d{3})\b/g, "$1 $2");
}

export interface SourcesQuestion {
  number: string;
  /** Domaine et source interrogée, affichés en étiquette */
  tag: string;
  title: string;
  prompt: string;
}

/**
 * Ce que le connecteur regroupe, famille par famille. Chaque ligne correspond à un outil réel du
 * serveur MCP Sources officielles, relevé et recoupé le 04/12/2026 avec la page agent-flow.pro/sources
 * transmise par Espoir (« annonces légales » non reprises : dans le connecteur, ce sont les annonces
 * BODACC). Ne rien ajouter ici sans outil correspondant dans le connecteur.
 */
const familles: { icon: IconName; title: string; sources: string[] }[] = [
  {
    icon: "landmark",
    title: "Fiscal",
    sources: [
      "BOFiP : doctrine en vigueur et actualités",
      "Conventions fiscales internationales",
      "États et territoires non coopératifs",
      "Barème kilométrique",
      "Taux des impôts locaux, commune par commune",
      "Taux maximal des intérêts de comptes courants",
      "Calendrier fiscal",
      "Taux de change douaniers",
      "Facturation électronique : obligations par taille d'entreprise",
      "Plateformes agréées (liste DGFiP)",
    ],
  },
  {
    icon: "users",
    title: "Social et paie",
    sources: [
      "BOSS",
      "Code du travail",
      "Code de la sécurité sociale",
      "Conventions collectives : grilles, minima, avenants",
      "Accords d'entreprise publiés",
      "Versement mobilité, par commune",
      "Taux AT/MP",
      "Bonus-malus assurance chômage",
      "Barème des saisies sur rémunérations",
      "SMIC et plafond de la sécurité sociale",
    ],
  },
  {
    icon: "receipt",
    title: "Comptabilité et audit",
    sources: ["Plan comptable général", "Règlements de l'ANC", "Normes d'exercice professionnel (NEP)"],
  },
  {
    icon: "scale",
    title: "Juridique",
    sources: [
      "Codes en vigueur : CGI, LPF, commerce, civil…",
      "Cour de cassation",
      "Conseil d'État, cours administratives d'appel, tribunaux administratifs",
      "Cours d'appel",
      "Conseil constitutionnel",
      "Journal officiel",
      "Réponses ministérielles",
      "Circulaires",
      "Dossiers législatifs et lois de finances",
      "Taux d'usure",
      "Taux de l'intérêt légal",
    ],
  },
  {
    icon: "building",
    title: "Entreprises",
    sources: [
      "Sirene",
      "Registre national des entreprises : actes et comptes annuels",
      "BODACC : vie juridique, dépôts des comptes, procédures collectives",
      "BALO",
      "Registre des associations (RNA)",
      "Journal officiel des associations (JOAFE)",
      "Marques déposées (INPI)",
      "TVA intracommunautaire",
      "Aides publiques aux entreprises",
    ],
  },
  {
    icon: "route",
    title: "Immobilier et urbanisme",
    sources: [
      "Valeurs foncières (DVF)",
      "Cadastre",
      "Indices INSEE : ILC, ILAT, IRL, IPC",
      "Taxe d'aménagement, par commune",
      "Documents d'urbanisme : PLU, PLUi, servitudes",
    ],
  },
  {
    icon: "trendingUp",
    title: "Économie et administration",
    sources: [
      "Séries économiques de l'INSEE",
      "Climat des affaires",
      "Défaillances et créations d'entreprises, par département",
      "Fiches service-public.fr",
      "Annuaire de l'administration : SIE, Urssaf, greffe…",
    ],
  },
];

/** IA compatibles : Claude, ChatGPT, Mistral et Perplexity (agent-flow.pro/sources), Copilot (Espoir, 04/12/2026) */
const IAS = ["Claude", "ChatGPT", "Copilot", "Mistral", "Perplexity"];

/** Nombre de sources du connecteur, repris dans les rappels du skill */
const TOTAL = familles.reduce((n, f) => n + f.sources.length, 0);

/** Comment il répond */
const reponse: { icon: IconName; title: string; text: string }[] = [
  { icon: "scanSearch", title: "Il lit avant de répondre", text: "Le texte en vigueur, interrogé au moment de la question, pas une réponse de mémoire." },
  { icon: "listChecks", title: "La référence et le lien", text: "BOI, article, numéro de décision : vous ouvrez la source en un clic." },
  { icon: "calendar", title: "La date, et ce qu'il n'a pas trouvé", text: "Une source absente ou pas encore publiée est signalée, jamais remplacée par un chiffre plausible." },
];

/** Ligne commune : chaque question demande la source vérifiable */
const SOURCE = "Donne la référence, le lien officiel et la date de la source. Si tu ne la trouves pas, dis-le, n'invente rien.";

const questions: SourcesQuestion[] = [
  {
    number: "01",
    tag: "Fiscal · BOFiP",
    title: "Le taux des comptes courants d'associés",
    prompt: `Via les sources officielles : quel est le taux maximal des intérêts déductibles des comptes courants d'associés pour un exercice de 12 mois clos le [DATE DE CLÔTURE] ?
Donne le taux et la méthode de calcul. Si le taux n'est pas encore publié pour cette date, dis-le et n'avance aucun chiffre.
${SOURCE}`,
  },
  {
    number: "02",
    tag: "Fiscal · BOFiP",
    title: "La franchise en base de TVA",
    prompt: `Via les sources officielles : que dit le BOFiP sur la franchise en base de TVA ?
Donne les seuils applicables en [ANNÉE] et les conditions de sortie du régime, avec la référence BOI et la date de mise à jour du paragraphe.
${SOURCE}`,
  },
  {
    number: "03",
    tag: "Social et paie · BOSS",
    title: "L'avantage en nature d'un véhicule électrique",
    prompt: `Via les sources officielles : comment évaluer en [ANNÉE] l'avantage en nature d'un véhicule électrique mis à la disposition d'un salarié ?
Donne le mode de calcul et l'abattement éventuel, avec la référence du BOSS.
${SOURCE}`,
  },
  {
    number: "04",
    tag: "Social et paie · Conventions collectives",
    title: "La convention collective d'un client",
    prompt: `Via les sources officielles : quelle convention collective est déclarée pour l'entreprise [SIREN OU SIRET] ?
Donne le code IDCC et l'intitulé officiel, puis dis si l'activité principale déclarée (code NAF) la confirme.
${SOURCE}`,
  },
  {
    number: "05",
    tag: "Juridique · Jurisprudence",
    title: "La requalification d'un CDD",
    prompt: `Via les sources officielles : que dit la Cour de cassation sur la requalification d'un CDD en CDI pour [MOTIF : absence de motif, renouvellements, délai de carence] ?
Donne trois décisions récentes : date, numéro de pourvoi, solution en une phrase.
${SOURCE}`,
  },
  {
    number: "06",
    tag: "Entreprises · BODACC",
    title: "Un client en procédure collective ?",
    prompt: `Via les sources officielles : l'entreprise [SIREN] fait-elle l'objet d'une procédure collective ?
Donne les annonces BODACC trouvées : nature du jugement, date. S'il n'y en a aucune, dis-le, en rappelant qu'une absence d'annonce reste à vérifier.
${SOURCE}`,
  },
  {
    number: "07",
    tag: "Entreprises · TVA intracommunautaire",
    title: "Un numéro de TVA intracommunautaire",
    prompt: `Via les sources officielles : le numéro de TVA intracommunautaire [NUMÉRO] est-il valide ?
Donne le nom et l'adresse enregistrés, et la date de la vérification.
${SOURCE}`,
  },
  {
    number: "08",
    tag: "Comptabilité · Plan comptable général",
    title: "Comptabiliser une opération",
    prompt: `Via les sources officielles : comment comptabiliser [OPÉRATION] selon le plan comptable général ?
Donne les comptes à utiliser et l'article du règlement de l'ANC qui s'applique. Distingue ce que dit le texte de ce qui relève de la pratique.
${SOURCE}`,
  },
  {
    number: "09",
    tag: "Juridique · Codes en vigueur",
    title: "Les délais de paiement entre entreprises",
    prompt: `Via les sources officielles : quels sont les délais de paiement maximum entre entreprises et les pénalités de retard prévues par le code de commerce ?
Donne les articles en vigueur et la date de leur dernière modification.
${SOURCE}`,
  },
  {
    number: "10",
    tag: "Veille · Journal officiel",
    title: "La veille de la semaine",
    prompt: `Via les sources officielles : quels textes publiés au Journal officiel du [DATE] au [DATE] concernent la fiscalité des entreprises, la paie ou la comptabilité ?
Pour chacun : le titre, la date de publication et ce qui change, en une phrase.
${SOURCE}`,
  },
];

/** Skill Claude : fichier SKILL.md (nom ≤ 64 caractères, description ≤ 200, sans deux-points dans l'en-tête YAML) */
export const SKILL = {
  name: "reponses-sources-officielles",
  description:
    "Répond aux questions fiscales, sociales, juridiques et comptables à partir des sources officielles françaises, avec la référence, le lien et la date. À utiliser pour tout taux, seuil ou texte.",
  body: `# Réponses sourcées : les sources officielles françaises

## Rôle

Tu réponds aux questions fiscales, sociales, juridiques et comptables d'un cabinet ou d'une direction financière, et tu vérifies des entreprises, uniquement à partir des sources officielles.

## Où chercher, dans cet ordre

1. Un connecteur de sources officielles, s'il est disponible dans la conversation (BOFiP, BOSS, Légifrance, registres d'entreprises) : utilise-le en premier.
2. Sinon, la recherche web, limitée aux sites officiels :
   - fiscal : bofip.impots.gouv.fr, impots.gouv.fr
   - social et paie : boss.gouv.fr, urssaf.fr, code.travail.gouv.fr
   - textes et jurisprudence : legifrance.gouv.fr, courdecassation.fr, conseil-etat.fr
   - entreprises : annuaire-entreprises.data.gouv.fr, bodacc.fr, data.inpi.fr, le service VIES de la Commission européenne
   - comptabilité : anc.gouv.fr
   - démarches : entreprendre.service-public.fr
3. Une source secondaire (presse, blog, éditeur) sert seulement à trouver la référence officielle. Ne la cite jamais comme source.

## Règles

- Ne réponds jamais de mémoire sur un taux, un seuil, un montant, une date ou une référence. Si tu ne trouves pas la source, dis-le.
- N'invente jamais une référence BOI, un numéro d'article ou un numéro de pourvoi.
- Vérifie que le texte est en vigueur à la date qui compte pour la question (date de clôture, période de paie, date de l'opération). Signale une modification récente.
- Dans une recherche web, n'écris ni le nom ni les chiffres d'un client. Seule exception : vérifier une entreprise dans un registre public.
- Tu donnes une piste de lecture, pas un avis : le professionnel lit la source et tranche.

## Format de la réponse

1. La réponse, en trois phrases au plus.
2. Sources : pour chacune, la référence exacte (BOI, article, numéro de décision), le lien officiel et la date de la source (mise à jour, publication ou décision).
3. À vérifier : ce qui dépend du dossier, ce que tu n'as pas pu lire, les textes en cours de modification.
4. Consulté le : la date du jour.`,
};

/** Texte complet du fichier SKILL.md, tel qu'il doit être copié */
export function skillFile(): string {
  return `---\nname: ${SKILL.name}\ndescription: ${SKILL.description}\n---\n\n${SKILL.body}\n`;
}

/** ZIP au format attendu par claude.ai : `<nom>/SKILL.md` */
export function skillZip(): Uint8Array {
  return createZip([{ path: `${SKILL.name}/SKILL.md`, data: skillFile() }]);
}

export const CLAUDE_SOURCES = {
  slug: "claude-sources-officielles",
  metaTitle: fr("Claude et les sources officielles : la démarche, le skill et 10 questions à tester"),
  metaDescription: fr(
    "BOFiP, BOSS, Légifrance, jurisprudence, conventions collectives, registres d'entreprises : le connecteur Sources officielles d'Althoce dans Claude, la démarche étape par étape, le skill offert et les 10 questions à tester."
  ),
  eyebrow: "Ressource gratuite · Claude et les sources officielles",
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Votre IA lit le BOFiP, le BOSS et Légifrance <accent>avant de vous répondre.</accent>"),
  subtitle: fr(
    "Le connecteur Sources officielles d'Althoce regroupe plus de 50 sources officielles dans votre IA : doctrine fiscale, paie, textes, jurisprudence, conventions collectives, registres d'entreprises, normes comptables, urbanisme. Chaque réponse arrive avec la référence, le lien officiel et la date. Réservez la démo pour le voir en live, et récupérez la démarche, le skill et les 10 questions à tester."
  ),
  promises: ["Démo en live, 100 % gratuite", "Plus de 50 sources, un seul connecteur", "Skill Claude offert", "10 questions à tester"].map(fr),
  ctaDemo: "Réserver ma démo gratuite",
  sourcesTitle: fr("Plus de 50 sources officielles, dans votre IA"),
  sourcesIntro: fr(
    "Un seul connecteur, ajouté une fois dans votre IA. Il interroge les sources officielles au moment de la question et renvoie le texte en vigueur, avec sa référence, son lien et sa date. Quand une donnée n'est pas publiée, il dit ce qui manque et où le lire, sans inventer de chiffre. Développé par Althoce."
  ),
  familles: familles.map((f) => ({ ...f, title: fr(f.title), sources: f.sources.map(fr) })),
  totalSources: TOTAL,
  ias: IAS,
  veille: fr("En plus, la veille : ce qui a changé au BOFiP, au BOSS, au Journal officiel et à l'ANC, en une question."),
  reponse: reponse.map((r) => ({ ...r, title: fr(r.title), text: fr(r.text) })),
  /** Deux réponses réelles du connecteur, interrogé le 04/12/2026 */
  exemples: [
    {
      label: fr("Exemple réel, 4 décembre 2026 · Fiscal"),
      question: fr("« Quel taux de compte courant d'associé puis-je déduire pour une clôture au 31/12/2026 ? »"),
      reponse: fr(
        "Le connecteur répond que le taux n'est pas encore déterminable : celui du 4e trimestre 2026 n'est pas publié. Il donne la méthode de calcul et le lien BOFiP (BOI-BIC-CHG-50-50-30), sans avancer de chiffre. Une IA sans connecteur aurait donné un taux."
      ),
    },
    {
      label: fr("Exemple réel, 4 décembre 2026 · Paie"),
      question: fr("« Quel plafond de la sécurité sociale pour la paie de janvier 2027 ? »"),
      reponse: fr(
        "4 075 € par mois, 48 900 € par an : arrêté du 18 novembre 2026, applicable au 1er janvier 2027, avec le lien Légifrance. Le connecteur précise que le plafond 2026 (4 005 €) reste en vigueur jusqu'au 31 décembre. Sans connecteur, rien ne garantit que le chiffre donné soit celui de la bonne année."
      ),
    },
  ],
  sourcesCta: fr("Le voir en live sur vos questions"),
  demo: {
    eyebrow: fr("Démo en live · 100 % gratuit"),
    title: fr("Voyez Claude interroger les sources officielles, en live"),
    text: fr("30 minutes en visio : vos questions de la semaine posées en direct, avec la référence, le lien et la date. Sans engagement."),
    apports: [
      { icon: "messageSquareText" as IconName, title: fr("Vos questions, en direct"), text: fr("Apportez 2 ou 3 questions de la semaine : fiscal, paie, juridique ou une vérification client.") },
      { icon: "listChecks" as IconName, title: fr("Les sources de votre métier"), text: fr("Cabinet, paie, juridique ou direction financière : ce que le connecteur couvre pour vous.") },
      { icon: "plug" as IconName, title: fr("L'installation dans votre IA"), text: fr("Claude, ChatGPT, Copilot, Mistral ou Perplexity : pour vous seul ou pour toute l'équipe.") },
      { icon: "shieldCheck" as IconName, title: fr("Le bon compte IA"), text: fr("Pour poser des questions qui parlent de vos clients.") },
    ],
    rappelTitle: fr("Le voir en live sur vos questions ?"),
    rappelText: fr("30 minutes pour voir le connecteur Sources officielles d'Althoce répondre à vos questions de la semaine, et savoir comment l'ajouter à votre IA."),
  },
  /** La démarche avec le connecteur Althoce */
  etapesNote: fr("La démarche ci-dessous est celle de Claude. Pour ChatGPT, Copilot, Mistral ou Perplexity, on l'installe avec vous pendant la démo."),
  etapes: [
    { title: fr("Choisissez le bon compte"), text: fr("Vos questions parlent souvent de vos clients : Claude Team ou Enterprise, avec un accord de traitement des données. Les connecteurs personnalisés sont ouverts sur toutes les offres.") },
    { title: fr("Ajoutez le connecteur"), text: fr("Dans Claude, Paramètres > Connecteurs, puis « Ajouter un connecteur personnalisé », avec l'adresse que nous vous donnons à l'installation : prenez rendez-vous pour l'obtenir. Sur Team ou Enterprise, un propriétaire l'ajoute une fois, puis chacun s'y connecte.") },
    { title: fr("Installez le skill"), text: fr("Il oblige Claude à citer la référence, le lien et la date, et à dire quand il ne trouve pas. Il est offert plus bas, mais il ne remplace pas le connecteur.") },
    { title: fr("Posez la question, ouvrez le lien"), text: fr("Commencez par « Via les sources officielles ». Cliquez sur la référence et lisez le paragraphe cité avant de l'utiliser dans un dossier.") },
  ],
  /** Ce qui se branche seul, gratuitement */
  gratuit: {
    intro: fr("Deux choses se branchent dès aujourd'hui, sans nous attendre. Elles ne remplacent pas le connecteur : les sources officielles réunies dans un seul connecteur, c'est sur rendez-vous."),
    skill: {
      title: fr("Le skill « Réponses sourcées »"),
      text: fr(
        "Il fait chercher Claude sur les sites officiels (BOFiP, BOSS, Légifrance, Cour de cassation, BODACC…), dans le bon ordre, et impose la réponse en quatre temps : la réponse, les sources, ce qui reste à vérifier, la date de consultation. Avec le connecteur, il l'utilise en premier."
      ),
      href: "/g/claude-sources-officielles/skill-reponses-sourcees.zip",
      file: "skill-reponses-sourcees.zip",
      steps: [
        fr("Téléchargez le fichier ZIP, sans l'ouvrir."),
        fr("Dans Claude, ouvrez Personnaliser > Compétences, cliquez sur « + » puis importez une compétence."),
        fr("Choisissez le fichier : le skill apparaît dans votre liste."),
      ],
      prerequisite: fr("Prérequis : l'exécution de code activée (Paramètres > Capacités). Sur Team et Enterprise, un propriétaire l'active d'abord pour tous."),
      phrase: fr("Crée une compétence à partir de ce fichier SKILL.md. Garde exactement le nom, la description et la procédure, sans rien ajouter."),
      /** Rappel affiché à chaque endroit où le skill est donné (Espoir, 04/12/2026 : « il faut vraiment insister ») */
      connecteur: {
        title: fr(`Toutes les sources dans un seul connecteur : sur rendez-vous`),
        text: fr(
          `Le skill seul ne branche aucune source : il fait chercher Claude sur le web, site par site, sans garantie de tomber sur le bon article. Pour avoir les ${TOTAL} sources officielles dans un seul connecteur, prenez rendez-vous : on vous le montre en live sur vos questions et on voit ensemble comment l'ajouter à votre IA.`
        ),
      },
      rappelCopie: fr(`Rappel : ce skill organise la réponse, il ne branche pas les sources. Pour les ${TOTAL} sources dans un seul connecteur, réservez la démo.`),
    },
    datagouv: {
      title: fr("Le serveur officiel de data.gouv.fr"),
      text: fr(
        "Publié par l'État, gratuit, sans compte ni clé. Il ouvre le catalogue des données publiques : Sirene, valeurs foncières, ratios des comptes déposés. Il ne lit ni le BOFiP, ni le BOSS, ni Légifrance."
      ),
      url: "https://mcp.data.gouv.fr/mcp",
      steps: [fr("Dans Claude, Paramètres > Connecteurs, puis « Ajouter un connecteur personnalisé »."), fr("Nom : data.gouv. Adresse : celle ci-dessous. Laissez les champs OAuth vides.")],
    },
    limite: fr(
      `Sans connecteur, Claude passe par la recherche web : il trouve souvent la bonne page, pas toujours l'article ou la décision précise, et certains sites officiels refusent la lecture automatique. Le connecteur Althoce interroge les ${TOTAL} sources directement : réservez la démo pour l'avoir.`
    ),
  },
  questions: questions.map((q) => ({ ...q, tag: fr(q.tag), title: fr(q.title), prompt: fr(q.prompt) })),
  questionsNote: fr(
    "Dans une nouvelle conversation, connecteur activé : remplacez les [crochets] et collez. Sans le connecteur, le skill fait chercher Claude sur les sites officiels, et la réponse dépend de ce que la recherche web trouve. Pour avoir toutes les sources dans un seul connecteur, réservez la démo."
  ),
  before: [
    { icon: "shieldCheck" as IconName, title: fr("Un compte IA professionnel"), text: fr("Les sources sont publiques, mais vos questions parlent souvent de vos clients : Claude Team ou Enterprise, avec un accord de traitement des données.") },
    { icon: "lock" as IconName, title: fr("Rien du client dans une recherche web"), text: fr("Ni nom, ni chiffres, sauf pour vérifier une entreprise dans un registre public. Le skill applique cette règle.") },
    { icon: "calendar" as IconName, title: fr("La bonne date"), text: fr("Un taux ou un seuil dépend de la date de clôture, de la période de paie ou de l'opération : donnez-la dans la question.") },
    { icon: "userCheck" as IconName, title: fr("L'IA cherche, vous tranchez"), text: fr("Une réponse sourcée n'est pas un avis : ouvrez le lien et lisez le paragraphe cité avant de conclure.") },
  ],
  guarantee: fr("Chaque réponse arrive avec la référence, le lien officiel et la date : vous vérifiez en un clic."),
  sources: [
    { label: "Centre d'aide Claude : Getting started with custom connectors", href: "https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp" },
    { label: "Centre d'aide Claude : Using skills in Claude", href: "https://support.claude.com/en/articles/12512180-using-skills-in-claude" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "data.gouv.fr : serveur MCP officiel", href: "https://github.com/datagouv/datagouv-mcp" },
    { label: "BOFiP : BOI-BIC-CHG-50-50-30", href: "https://bofip.impots.gouv.fr/bofip/5505-PGP.html/identifiant=BOI-BIC-CHG-50-50-30-20261125" },
    { label: "Légifrance : arrêté du 18 novembre 2026, plafond de la sécurité sociale pour 2027", href: "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055159295" },
  ],
  verifiedOn: "04/12/2026",
  author: "Espoir Mwami",
};
