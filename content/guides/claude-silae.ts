/**
 * Ressource « Claude dans Silae » (post du 17/12/2026 « Fin de mois : des jours entiers à monter
 * la paie », mot clé SILAE, lien sl1). Le post promet « la carte des 285 opérations et la marche
 * à suivre pour le brancher dans votre cabinet ».
 *
 * Contenu repris, en plus court, de la page partenaire que m'a donnée Espoir le 16/12/2026
 * (carte des 285 opérations en 10 familles, trois étapes de branchement, ce qu'il faut savoir).
 * Consignes d'Espoir du 16/12/2026 : ne dire NI qui a construit le connecteur (ni le partenaire,
 * ni Althoce), plus synthétique et épuré, et tout fait aboutir au rendez-vous (agenda
 * « Connecteurs IA MCP - By Althoce », le même que /rdv/audit-connecteurs et la page Sage).
 * Faits du post repris tels quels : 285 opérations en lecture et en écriture, sans limite
 * d'usage, données des salariés anonymisées avant d'arriver à l'IA, compatible avec les autres IA
 * comme ChatGPT ou Mistral. 285 = somme des 10 familles (44 + 43 + 41 + 33 + 27 + 24 + 23 + 21
 * + 15 + 14), dont 98 opérations qui écrivent dans Silae.
 */
import type { IconName } from "@/components/icons/lucide";

/** Typographie française : espaces insécables avant : ; ? ! » % € et après « */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) (\d{3})\b/g, "$1 $2");
}

/** Ce que le service paie demande, et ce que Claude fait dans Silae (exemples du post) */
const demandes: { demande: string; resultat: string }[] = [
  { demande: "« Prépare la paie de décembre de tous mes dossiers. »", resultat: "Il saisit les variables envoyées par les clients, compare chaque bulletin au mois précédent, au contrat et à la convention collective, puis rend la paie montée avec ce qui demande votre jugement." },
  { demande: "« Ce client embauche lundi. Occupe-toi de l'entrée. »", resultat: "Il crée le salarié, son contrat et sa grille horaire, puis prépare la déclaration préalable à l'embauche." },
  { demande: "« Vérifie les DSN du mois, puis sors les écritures de paie et les virements. »", resultat: "Il passe les DSN de chaque dossier en revue, puis récupère les écritures comptables et les fichiers de virement." },
  { demande: "« Qui entre et qui sort ce mois-ci, sur tous mes dossiers ? »", resultat: "Un tableau des entrées et des sorties, dossier par dossier." },
  { demande: "« Qu'est-ce qui a bougé sur les bulletins de ce client depuis octobre ? »", resultat: "Il compare les bulletins ligne à ligne et signale les écarts, salarié par salarié." },
  { demande: "« Cette salariée demande pourquoi son net a baissé. »", resultat: "Il trouve la ligne qui explique l'écart et rédige la réponse, à relire avant l'envoi." },
];

/** La carte : 10 familles, 285 opérations */
const familles: { nombre: number; nom: string; detail: string }[] = [
  { nombre: 44, nom: "Salariés, contrats et emplois", detail: "Fiche salarié, contrats, grille horaire, télétravail, congés et repos." },
  { nombre: 43, nom: "États et éditions de paie", detail: "Journal de paie, récapitulatifs, cotisations, coûts salariaux, état des paiements." },
  { nombre: 41, nom: "Dossiers, collaborateurs et accès", detail: "Liste des dossiers, création d'un dossier, collaborateurs affectés, contacts du client." },
  { nombre: 33, nom: "Suivi de la production", detail: "Bulletins produits, entrées et sorties, effectifs, documents signés." },
  { nombre: 27, nom: "Sociétés, établissements et conventions", detail: "Fiche société, établissements, conventions collectives du dossier." },
  { nombre: 24, nom: "Variables, primes, heures et absences", detail: "Variables à saisir, primes, acomptes, heures, absences et arrêts." },
  { nombre: 23, nom: "DSN, DPAE et déclarations", detail: "DSN mensuelles et événementielles, leur état, la DPAE et son reçu." },
  { nombre: 21, nom: "Écritures comptables et paiements", detail: "Écritures de paie, paiement des salaires, fichiers de virement, analytique." },
  { nombre: 15, nom: "Bulletins", detail: "Lignes et cumuls, avancement, duplicatas, contrôle de la période." },
  { nombre: 14, nom: "Spectacle et extras", detail: "Manifestations, vacations et bulletin correspondant." },
];

/** Le brancher dans le cabinet : trois étapes */
const etapes: { title: string; text: string }[] = [
  { title: "Vous demandez votre accès API à Silae", text: "Une seule fois, par le formulaire « usage interne » de Silae ou auprès de votre interlocuteur. Vous recevez trois codes. Si un prestataire porte votre contrat Silae, la demande passe par lui." },
  { title: "Vous collez vos trois codes vous-même", text: "Sur un lien à usage unique, jamais par mail. Silae les vérifie sur-le-champ, puis ils sont chiffrés." },
  { title: "Vous réglez ce que Claude peut faire", text: "Chaque opération se règle une par une : autorisée, à valider ou bloquée. C'est le cabinet qui décide." },
];

/** Ce qu'il faut savoir */
const savoir: { icon: IconName; title: string; text: string }[] = [
  { icon: "lock", title: "Les données des salariés sont anonymisées", text: "Le numéro de sécurité sociale, l'IBAN et les autres identifiants sensibles sont masqués avant d'arriver à l'IA, puis remis dans la réponse. Serveur en France, aucune donnée conservée, accord de traitement des données signé avec le cabinet." },
  { icon: "plug", title: "C'est votre Silae", text: "Mêmes dossiers, mêmes droits, rien à changer dans le logiciel. Le connecteur passe par l'API que Silae ouvre aux cabinets et ne voit que les dossiers que votre clé désigne. Ce n'est pas un connecteur édité par Silae." },
  { icon: "userCheck", title: "Votre gestionnaire relit, il valide", text: "Ce qui sort du cabinet demande toujours une confirmation : aucune déclaration préalable à l'embauche ne part à l'Urssaf sans votre oui." },
  { icon: "users", title: "Sans limite d'usage", text: "Un dossier ou tout le portefeuille. Avec Claude, ou une autre IA compatible comme ChatGPT ou Mistral." },
];

const total = familles.reduce((s, f) => s + f.nombre, 0);

export const CLAUDE_SILAE = {
  slug: "claude-silae",
  metaTitle: fr("Claude dans Silae : la carte des 285 opérations et la marche à suivre"),
  metaDescription: fr(
    "Le connecteur Claude × Silae : 285 opérations de Silae en lecture et en écriture, les données des salariés anonymisées avant d'arriver à l'IA. La carte des opérations et les trois étapes pour le brancher dans votre cabinet."
  ),
  eyebrow: "Ressource gratuite · Claude dans Silae",
  /** <accent>…</accent> = mot mis en avant (bleu du site) */
  title: fr("Le connecteur Claude\u00a0×\u00a0Silae : <accent>la carte des 285 opérations.</accent>"),
  subtitle: fr(
    "Votre gestionnaire écrit sa demande, Claude travaille directement dans Silae, sur un dossier ou tout le portefeuille. Ce qu'il sait faire, opération par opération, et la marche à suivre pour le brancher dans votre cabinet."
  ),
  promises: ["285 opérations, en lecture et en écriture", "Données des salariés anonymisées", "Claude, ChatGPT ou Mistral", "Rendez-vous 100 % gratuit"].map(fr),
  ctaRdv: "Réserver mon rendez-vous",
  ctaCarte: fr("La carte des 285 opérations"),
  demandes: demandes.map((d) => ({ demande: fr(d.demande), resultat: fr(d.resultat) })),
  demandesNote: fr("Ce ne sont que des exemples. Ce que votre service paie fait encore à la main dans Silae, la carte ci-dessous le couvre sans doute."),
  carte: {
    total,
    ecriture: 98,
    intro: fr("Chaque opération est une fonction de l'API de Silae. Claude choisit celles que votre demande appelle : 98 d'entre elles écrivent dans Silae (une prime, une absence, un salarié, un contrat)."),
    familles: familles.map((f) => ({ ...f, nom: fr(f.nom), detail: fr(f.detail) })),
  },
  etapes: etapes.map((e) => ({ title: fr(e.title), text: fr(e.text) })),
  savoir: savoir.map((s) => ({ ...s, title: fr(s.title), text: fr(s.text) })),
  rdv: {
    eyebrow: fr("Rendez-vous · 100 % gratuit"),
    title: fr("Le brancher dans votre cabinet"),
    text: fr("30 minutes en visio, sur votre cas : votre contrat Silae, vos dossiers de paie, ce que votre service fait encore à la main. Vous repartez en sachant ce que Claude prend en charge chez vous et comment lancer la demande d'accès."),
    rappelTitle: fr("Plus de détails sur le connecteur ?"),
    rappelText: fr("30 minutes sur votre cas, pour savoir ce que Claude peut faire dans votre Silae et comment le brancher."),
  },
  carteNote: fr("La carte suit la documentation de l'API de Silae : quand Silae ajoute une fonction, le connecteur la reprend."),
  verifiedOn: "16/12/2026",
  author: "Espoir Mwami",
};
