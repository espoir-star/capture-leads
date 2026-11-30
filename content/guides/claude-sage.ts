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

/** Ce que Claude fait dans Sage : les 5 lignes du post, dans l'ordre */
const capacites: { icon: IconName; title: string; text: string }[] = [
  { icon: "scanSearch", title: "Il lit les pièces du dossier", text: "Factures d'achat et de vente, notes de frais : tiers, date, HT, TVA, TTC, sans ressaisie." },
  { icon: "users", title: "Il crée les comptes de tiers manquants", text: "Les fournisseurs et les clients absents du dossier, proposés avant les écritures." },
  { icon: "receipt", title: "Il propose les écritures d'achat et de vente", text: "Équilibrées, avec les comptes déjà utilisés dans le dossier, chaque nouveau compte à valider." },
  { icon: "arrowLeftRight", title: "Il lettre les clients et les fournisseurs", text: "Les règlements rapprochés des factures, les restes mis à part." },
  { icon: "scale", title: "Il contrôle la balance et la TVA", text: "Soldes anormaux, comptes d'attente, TVA comptabilisée et TVA à déclarer, avant validation." },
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

export const CLAUDE_SAGE = {
  slug: "claude-sage",
  metaTitle: fr("Claude dans Sage : les 10 prompts et la démo sur un vrai dossier"),
  metaDescription: fr(
    "Les 10 prompts pour faire travailler Claude dans Sage : pièces, comptes de tiers, écritures d'achat et de vente, lettrage, balance et TVA. Claude propose, vous validez."
  ),
  eyebrow: "Ressource gratuite · Claude dans Sage",
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Une matinée de saisie par dossier, <accent>préparée en quelques minutes</accent> dans Sage."),
  subtitle: fr(
    "Claude travaille directement dans le dossier : pièces, comptes de tiers, écritures, lettrage, balance. Voici les 10 prompts que j'utilise dans Sage, et la démo sur un vrai dossier. Claude propose, vous validez."
  ),
  promises: ["10 prompts prêts à copier", "La démo sur un vrai dossier", "Sage 100, Sage 300 et Sage Génération Experts"],
  capacites: capacites.map((c) => ({ ...c, title: fr(c.title), text: fr(c.text) })),
  capacitesCta: fr("Le voir sur un vrai dossier : réservez la démo gratuite"),
  before: [
    { icon: "plug" as IconName, title: "Le connecteur branché sur Sage", text: fr("Connecteur Althoce, en lecture et en écriture, installé avec vous. Ce n'est pas un connecteur officiel de Sage. Sur Claude Team ou Enterprise, un propriétaire de l'organisation l'ajoute d'abord, puis chacun s'y connecte.") },
    { icon: "shieldCheck" as IconName, title: "Un compte IA professionnel", text: fr("Les dossiers contiennent des données de vos clients : Claude Team ou Enterprise, ChatGPT Business ou Enterprise, avec un accord de traitement des données.") },
    { icon: "userCheck" as IconName, title: "Votre accord à chaque écriture", text: fr("Claude demande votre autorisation avant d'utiliser un outil du connecteur. Pour les outils qui écrivent dans Sage, ne l'autorisez pas une fois pour toutes : validez à chaque fois.") },
    { icon: "download" as IconName, title: fr("Pas encore de connecteur ?"), text: fr("Les prompts marchent aussi sur un export de Sage (balance, grand livre, pièces en PDF) : l'IA vous rend un fichier Excel, que vous reprenez ou importez vous-même.") },
  ],
  prompts: prompts.map((p) => ({ ...p, title: fr(p.title), result: fr(p.result), prompt: fr(p.prompt) })),
  promptsNote: fr("Dans la même conversation, dans l'ordre : on fait le point (01), on lit et on propose (02 à 05), vous validez, on enregistre (06), puis le lettrage et les contrôles (07 à 10). Pour Claude, ChatGPT ou une autre IA."),
  guarantee: fr("Claude propose, vous validez : rien ne passe dans Sage sans votre accord."),
  demo: {
    eyebrow: "La démo · 100 % gratuit",
    title: fr("Claude dans Sage, sur un vrai dossier"),
    text: fr("30 minutes en visio : vous voyez Claude lire les pièces, proposer les écritures et lettrer dans Sage, et vous savez ce qu'il peut prendre en charge dans vos dossiers. Sans engagement."),
  },
  sources: [
    { label: "Centre d'aide Claude : Getting started with custom connectors", href: "https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp" },
    { label: "Centre d'aide Claude : addendum de traitement des données", href: "https://support.claude.com/fr/articles/7996862-comment-puis-je-consulter-et-signer-votre-addendum-de-traitement-des-donnees-dpa" },
  ],
  verifiedOn: "30/11/2026",
  author: "Espoir Mwami",
};
