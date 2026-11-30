/**
 * Ressource « Claude dans Sage » (post d'Espoir « J'ai connecté Claude à Sage », mot clé SAGE,
 * lien sg1). Le post promet « les 10 prompts que j'utilise dans Sage, et la démo sur un vrai
 * dossier ». Périmètre repris du post : lecture des pièces, comptes de tiers manquants,
 * écritures d'achat et de vente, lettrage clients et fournisseurs, contrôle de la balance et
 * de la TVA avant validation ; compatible Sage 100, Sage 300 et Sage Génération Experts ;
 * connecteur Althoce en lecture et en écriture, « Claude propose, tu valides ». Sage
 * Génération Experts en lecture et écriture : liste donnée par Espoir le 28/10/2026
 * (config/rdvPages.ts). Ce n'est pas un connecteur officiel de Sage (même mention que le
 * post ACD du 22/11/2026). La démo se réserve sur l'agenda « Connecteurs IA MCP - By Althoce »
 * (le même que la page /rdv/audit-connecteurs).
 *
 * Faits vérifiés le 30/11/2026 (centre d'aide Claude, article 11175166) : les connecteurs
 * personnalisés sont ouverts sur Free, Pro, Max, Team et Enterprise ; sur Team, seuls les
 * propriétaires les ajoutent, puis chacun s'y connecte ; Claude demande l'autorisation avant
 * d'utiliser un outil, « Allow always » seulement pour un outil de confiance.
 * Copilot, ajouté à la demande d'Espoir le 30/11/2026 (« dis ce que l'IA fait, intègre aussi
 * Copilot ») ; faits vérifiés le 30/11/2026 sur Microsoft Learn : un agent Copilot Studio se
 * connecte à un serveur MCP existant (mcp-add-existing-server-to-agent), il se publie dans
 * Microsoft 365 Copilot et Teams (publication-add-bot-to-microsoft-teams), l'usage professionnel
 * de Copilot est couvert par le DPA et les Product Terms de Microsoft (enterprise-data-protection).
 * La confirmation avant exécution d'un outil Copilot Studio est désactivée par défaut et la doc ne
 * dit pas si elle existe pour les outils MCP : la page ne l'affirme pas, l'accord est porté par
 * le réglage du connecteur à l'installation et par les prompts. ChatGPT : « les écritures
 * demandent une confirmation par défaut », fait déjà publié sur /rdv/audit-connecteurs.
 * Consigne d'Espoir du 30/11/2026 : préciser que ces actions passent par le MCP Sage développé
 * par Althoce, et pousser à réserver la démo en live, objectif principal de la page.
 * Comptes du plan comptable général cités à titre de proposition (401, 411, 44551, 44562,
 * 44566, 44567, 44571, 471 à 475, classes 2, 6 et 7) : toujours « à valider ».
 */
import type { IconName } from "@/components/icons/lucide";

/** Typographie française : espaces insécables avant : ; ? ! » % € et après « */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (\d{3})\b/g, "$1\u00a0$2");
}

export interface SagePrompt {
  number: string;
  title: string;
  result: string;
  prompt: string;
}

/** Ce que l'IA fait dans Sage : les 5 lignes du post, dans l'ordre */
const capacites: { icon: IconName; title: string; text: string }[] = [
  { icon: "scanSearch", title: "Elle lit les pièces du dossier", text: "Factures d'achat et de vente, notes de frais : tiers, date, HT, TVA, TTC, sans ressaisie." },
  { icon: "users", title: "Elle crée les comptes de tiers manquants", text: "Les fournisseurs et les clients absents du dossier, proposés avant les écritures." },
  { icon: "receipt", title: "Elle propose les écritures d'achat et de vente", text: "Équilibrées, avec les comptes déjà utilisés dans le dossier, chaque nouveau compte à valider." },
  { icon: "arrowLeftRight", title: "Elle lettre les clients et les fournisseurs", text: "Les règlements rapprochés des factures, les restes mis à part." },
  { icon: "scale", title: "Elle contrôle la balance et la TVA", text: "Soldes anormaux, comptes d'attente, TVA comptabilisée et TVA à déclarer, avant validation." },
];

/** Écrire dans Sage : toujours après l'accord explicite (post : « rien ne passe dans Sage sans ton accord ») */
const ACCORD = "N'enregistre rien dans Sage avant mon accord explicite.";
const EXCEL = "Sans connecteur vers Sage, travaille sur l'export joint et livre le résultat dans un fichier Excel (.xlsx).";

const prompts: SagePrompt[] = [
  {
    number: "01",
    title: "Faire le point sur le dossier",
    result: "L'état du dossier avant de toucher à quoi que ce soit, et la règle de la séance : vous validez tout.",
    prompt: `Tu travailles dans le dossier Sage [DOSSIER], en lecture seule pour l'instant.

Fais le point sur [PÉRIODE] :
1. L'exercice en cours et la dernière date saisie.
2. Les journaux utilisés (achats, ventes, banque, opérations diverses) et la date de leur dernière écriture.
3. Les pièces du dossier qui n'ont pas encore d'écriture, si tu y as accès.
4. Le solde des comptes d'attente (471 à 475).

Pour toute la conversation : tu proposes, je valide. Tu n'enregistres rien dans Sage sans mon accord explicite, et tu marques « à valider » chaque compte que tu choisis.
Sans connecteur vers Sage, travaille sur la balance et le grand livre exportés, joints à ce message, et dis-moi ce qui manque.`,
  },
  {
    number: "02",
    title: "Lire les pièces du dossier",
    result: "Une ligne par pièce, montants recopiés à l'identique, pièces illisibles mises de côté.",
    prompt: `Lis les pièces de [DOSSIER] pour [PÉRIODE] : factures d'achat, factures de vente, notes de frais.

Pour chaque pièce, relève : type, tiers, numéro, date, montant HT, TVA par taux, montant TTC, échéance.
Recopie les montants à l'identique, sans arrondir. Écris ILLISIBLE si un caractère ne se lit pas.
Vérifie HT + TVA = TTC et signale les doublons possibles (même tiers, même numéro ou même montant), y compris avec les pièces déjà comptabilisées dans le dossier.
Mets à part les pièces illisibles ou incomplètes, avec la raison. N'invente rien.`,
  },
  {
    number: "03",
    title: "Créer les comptes de tiers manquants",
    result: "Les fournisseurs et les clients absents du dossier, proposés avant toute écriture.",
    prompt: `Compare les tiers des pièces relevées avec les comptes de tiers du dossier Sage [DOSSIER].

Pour chaque fournisseur ou client absent, propose la fiche : intitulé, compte collectif (401 ou 411), numéro de compte selon la codification déjà utilisée dans le dossier, SIREN ou numéro de TVA s'il figure sur la pièce.
Signale les tiers proches d'un compte existant (même nom écrit autrement) : c'est peut-être un doublon.

Montre-moi la liste et attends mon accord explicite avant de créer un compte.
Sans connecteur vers Sage, livre la liste dans un fichier Excel (.xlsx).`,
  },
  {
    number: "04",
    title: "Proposer les écritures d'achat",
    result: "Les écritures d'achat équilibrées, avec les comptes habituels du dossier, prêtes à relire.",
    prompt: `Pour chaque facture d'achat relevée sans écart, propose l'écriture dans le journal des achats :
compte de charge (classe 6) au débit pour le HT, 44566 au débit pour la TVA, compte du fournisseur au crédit pour le TTC.
Reprends le compte de charge déjà utilisé pour ce fournisseur dans le dossier. S'il n'y en a pas, propose-en un et marque-le « à valider ».
Mets à part les factures qui pourraient être des immobilisations (classe 2, TVA en 44562) : le cabinet tranche.

Présente les écritures dans un tableau : journal, date, numéro de pièce, compte, libellé, débit, crédit.
${ACCORD}
${EXCEL}`,
  },
  {
    number: "05",
    title: "Proposer les écritures de vente",
    result: "Les écritures de vente équilibrées, les trous de numérotation signalés.",
    prompt: `Pour chaque facture de vente relevée sans écart, propose l'écriture dans le journal des ventes :
compte du client au débit pour le TTC, compte de produit (classe 7) au crédit pour le HT, 44571 au crédit pour la TVA, taux par taux.
Signale les numéros de facture qui ne se suivent pas et les factures déjà comptabilisées dans le dossier.

Présente les écritures dans un tableau : journal, date, numéro de pièce, compte, libellé, débit, crédit.
${ACCORD}
${EXCEL}`,
  },
  {
    number: "06",
    title: "Passer dans Sage les écritures validées",
    result: "Seules les écritures que vous avez validées passent dans Sage, avec la liste de ce qui a été enregistré.",
    prompt: `J'ai relu les écritures proposées. Celles que je valide : [NUMÉROS DE PIÈCE, ou « toutes, sauf … »].

Avant d'enregistrer, vérifie que chaque écriture est équilibrée (total débit = total crédit) et que sa date tombe dans une période ouverte du dossier.
Enregistre dans Sage seulement les écritures validées, sans en modifier une seule.
Donne-moi ensuite la liste de ce qui a été enregistré, puis celle de ce qui a été laissé de côté, avec la raison.

Sans connecteur vers Sage, prépare le fichier d'import des écritures validées, que j'importerai moi-même : colonnes journal, date, numéro de pièce, compte, libellé, débit, crédit ; date au format JJ/MM/AAAA, décimales avec une virgule, séparateur point-virgule.`,
  },
  {
    number: "07",
    title: "Lettrer les comptes clients",
    result: "Les règlements rapprochés des factures, les restes et les retards de paiement listés à part.",
    prompt: `Dans le dossier Sage [DOSSIER], sur les comptes clients (411) :
1. Rapproche chaque règlement de la ou des factures qu'il solde : montant identique, ou somme de factures du même client.
2. Propose le lettrage des montants qui tombent juste.
3. Liste à part les restes : paiements partiels, écarts de quelques euros, règlements sans facture, factures non réglées depuis plus de 60 jours.

Applique le lettrage dans Sage seulement après mon accord explicite.
Sans connecteur vers Sage, travaille sur le grand livre clients joint et livre le résultat dans un fichier Excel (.xlsx).`,
  },
  {
    number: "08",
    title: "Lettrer les comptes fournisseurs",
    result: "Les factures soldées lettrées, les avoirs et les fournisseurs débiteurs isolés.",
    prompt: `Dans le dossier Sage [DOSSIER], sur les comptes fournisseurs (401) :
1. Rapproche chaque paiement de la ou des factures qu'il solde, avoirs compris.
2. Propose le lettrage des montants qui tombent juste.
3. Liste à part les restes : fournisseurs débiteurs, avoirs non imputés, paiements sans facture (pièces à demander au client), factures non payées à leur échéance.

Applique le lettrage dans Sage seulement après mon accord explicite.
Sans connecteur vers Sage, travaille sur le grand livre fournisseurs joint et livre le résultat dans un fichier Excel (.xlsx).`,
  },
  {
    number: "09",
    title: "Contrôler la balance avant validation",
    result: "Les soldes anormaux et les comptes à revoir, avec le montant en jeu et la question à poser.",
    prompt: `Sors la balance du dossier Sage [DOSSIER] au [DATE] et contrôle-la :
1. Total débit = total crédit.
2. Les comptes au solde anormal : fournisseurs débiteurs, clients créditeurs, banque ou caisse créditrice, charges créditrices, produits débiteurs.
3. Les comptes d'attente (471 à 475) non soldés.
4. Les comptes qui varient de plus de 20 % par rapport à l'exercice précédent, s'il est dans le dossier.

Pour chaque point : le compte, le solde, le montant en jeu et la question à poser au client.
Ne corrige rien toi-même.
${EXCEL}`,
  },
  {
    number: "10",
    title: "Contrôler la TVA avant la déclaration",
    result: "La TVA comptabilisée rapprochée de la TVA à déclarer, chaque écart expliqué en euros.",
    prompt: `Pour [PÉRIODE], dans le dossier Sage [DOSSIER], contrôle la TVA avant la déclaration :
1. TVA collectée : le solde des comptes 44571 rapproché du chiffre d'affaires de la période, taux par taux (20, 10, 5,5 ou 2,1). Attention aux prestations de services, dont la TVA est due à l'encaissement.
2. TVA déductible : les comptes 44566 et 44562, avec les factures sans TVA ou à un taux inhabituel.
3. Le montant à déclarer, ou le crédit, et le report de la période précédente (44551 ou 44567).
4. Les écritures de TVA datées hors de la période.

Donne chaque écart en euros, avec l'écriture qui l'explique.
Ne passe aucune écriture de régularisation sans mon accord explicite.
${EXCEL}`,
  },
];

/** Les IA qui travaillent dans Sage avec le connecteur Althoce */
const ias: { name: string; text: string }[] = [
  { name: "Claude", text: "Le MCP Sage d'Althoce s'ajoute dans Claude. Sur Team ou Enterprise, un propriétaire de l'organisation l'ajoute d'abord, puis chacun s'y connecte." },
  { name: "ChatGPT", text: "Le même MCP se branche sur ChatGPT, avec un compte Business ou Enterprise. Les écritures demandent une confirmation par défaut." },
  { name: "Copilot", text: "Le MCP s'ajoute à un agent Copilot Studio, publié dans Microsoft 365 Copilot : vous l'utilisez depuis Copilot ou Teams." },
];

export const CLAUDE_SAGE = {
  slug: "claude-sage",
  metaTitle: fr("L'IA dans Sage : les 10 prompts et la démo sur un vrai dossier"),
  metaDescription: fr(
    "Votre IA travaille dans Sage via le MCP Sage développé par Althoce, avec Claude, ChatGPT ou Copilot : pièces, comptes de tiers, écritures, lettrage, balance et TVA. La démo en live et les 10 prompts."
  ),
  eyebrow: "Ressource gratuite · L'IA dans Sage",
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Une matinée de saisie par dossier, <accent>préparée en quelques minutes</accent> dans Sage."),
  subtitle: fr(
    "Via le MCP Sage développé par Althoce, votre IA travaille directement dans le dossier : pièces, comptes de tiers, écritures, lettrage, balance. Avec Claude, ChatGPT ou Copilot. Réservez la démo pour le voir en live sur un vrai dossier, et récupérez les 10 prompts que j'utilise."
  ),
  promises: ["Démo en live, 100 % gratuite", "Claude, ChatGPT ou Copilot", "10 prompts prêts à copier", "Sage 100, Sage 300 et Sage Génération Experts"].map(fr),
  ctaDemo: "Réserver ma démo gratuite",
  capacites: capacites.map((c) => ({ ...c, title: fr(c.title), text: fr(c.text) })),
  capacitesIntro: fr("Ces actions passent par le MCP Sage développé par Althoce : il donne à votre IA l'accès au dossier, en lecture et en écriture. Sans lui, l'IA ne voit que des exports."),
  capacitesCta: fr("Le voir en live sur un vrai dossier"),
  ias: ias.map((i) => ({ name: i.name, text: fr(i.text) })),
  before: [
    { icon: "plug" as IconName, title: "Le MCP Sage d'Althoce", text: fr("Développé par Althoce, en lecture et en écriture, installé avec vous, pour Claude, ChatGPT ou Copilot. Ce n'est pas un connecteur officiel de Sage.") },
    { icon: "shieldCheck" as IconName, title: "Un compte IA professionnel", text: fr("Les dossiers contiennent des données de vos clients : Claude Team ou Enterprise, ChatGPT Business ou Enterprise, ou Copilot avec votre compte Microsoft professionnel, avec un accord de traitement des données.") },
    { icon: "userCheck" as IconName, title: "Votre accord à chaque écriture", text: fr("À l'installation, le MCP Sage est réglé pour demander votre accord avant d'écrire dans Sage, quelle que soit l'IA. Ne l'autorisez pas une fois pour toutes : validez à chaque fois.") },
    { icon: "download" as IconName, title: fr("Pas encore le MCP Sage ?"), text: fr("Les prompts marchent aussi sur un export de Sage (balance, grand livre, pièces en PDF) : l'IA vous rend un fichier Excel, que vous reprenez ou importez vous-même. Pour qu'elle travaille directement dans Sage, réservez la démo.") },
  ],
  prompts: prompts.map((p) => ({ ...p, title: fr(p.title), result: fr(p.result), prompt: fr(p.prompt) })),
  promptsNote: fr("Dans la même conversation, dans l'ordre : on fait le point (01), on lit et on propose (02 à 05), vous validez, on enregistre (06), puis le lettrage et les contrôles (07 à 10). Pour Claude, ChatGPT, Copilot ou une autre IA."),
  guarantee: fr("Votre IA propose, vous validez : rien ne passe dans Sage sans votre accord."),
  demo: {
    eyebrow: fr("Démo en live · 100 % gratuit"),
    title: fr("Voyez votre IA travailler dans Sage, en live"),
    text: fr("30 minutes en visio, sur un vrai dossier : l'IA lit les pièces, crée les tiers, propose les écritures et lettre dans Sage, via le MCP Sage d'Althoce. Sans engagement."),
    apports: [
      { icon: "plug" as IconName, title: fr("Les 5 actions en direct"), text: fr("Pièces, tiers, écritures, lettrage, contrôles : dans un dossier Sage, sous vos yeux.") },
      { icon: "listChecks" as IconName, title: fr("Ce que votre Sage permet"), text: fr("Sage 100, Sage 300 ou Sage Génération Experts : ce que l'IA peut lire et écrire chez vous.") },
      { icon: "route" as IconName, title: fr("Les tâches à confier en premier"), text: fr("Et le temps gagné sur chacune.") },
      { icon: "userCheck" as IconName, title: fr("Le bon compte IA"), text: fr("Claude, ChatGPT ou Copilot, pour traiter des données clients.") },
    ],
    rappelTitle: fr("Le voir en live sur un vrai dossier ?"),
    rappelText: fr("30 minutes pour voir le MCP Sage d'Althoce à l'œuvre, et savoir ce que votre IA peut prendre en charge dans vos dossiers."),
  },
  sources: [
    { label: "Centre d'aide Claude : Getting started with custom connectors", href: "https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
    { label: "Microsoft Learn : connecter un agent Copilot Studio à un serveur MCP", href: "https://learn.microsoft.com/fr-fr/microsoft-copilot-studio/mcp-add-existing-server-to-agent" },
    { label: "Microsoft Learn : publier un agent dans Microsoft 365 Copilot", href: "https://learn.microsoft.com/fr-fr/microsoft-copilot-studio/publication-add-bot-to-microsoft-teams" },
    { label: "Microsoft Learn : protection des données en entreprise dans Copilot", href: "https://learn.microsoft.com/fr-fr/copilot/microsoft-365/enterprise-data-protection" },
  ],
  verifiedOn: "30/11/2026",
  author: "Espoir Mwami",
};
