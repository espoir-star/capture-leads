/**
 * « 10 prompts pour répondre aux appels d'offres » (lecteur /g/10-prompts-appels-offres, accès par
 * la page de capture /r/10-prompts-appels-offres). Post LinkedIn publié par Espoir le 01/12/2026
 * vers 12 h (activity 7533477553743761408) : « Lire un DCE de 300 pages prenait deux jours. Avec
 * Claude, j'ai la synthèse et la grille de notation en 10 minutes. » Cible : dirigeants de PME,
 * bureaux d'études, entreprises du BTP, ESN qui répondent aux marchés publics. Mot clé du visuel :
 * APPEL D'OFFRES. Lien court ao1.
 *
 * Le post promet « les 10 prompts que j'utilise, du DCE au contrôle final », en trois temps :
 * analyser le dossier, préparer la réponse, contrôler avant l'envoi. Le prompt 01 tient
 * l'accroche (la synthèse et la décision d'y aller), les 9 autres suivent les 9 flèches du post.
 *
 * Faits vérifiés le 01/12/2026 sur Legifrance (Code de la commande publique, en vigueur) :
 * - R2132-6 : en procédure formalisée, les renseignements complémentaires demandés en temps utile
 *   sont envoyés au plus tard six jours avant la date limite de réception des offres (quatre en
 *   cas d'urgence) ;
 * - R2143-4 : l'acheteur accepte une candidature présentée sous la forme du DUME ;
 * - R2132-2 : documents de la consultation mis gratuitement à disposition (bloc « 100 % automatisée »).
 * Aucun autre fait daté ni chiffré : les seuils, délais et marges restent entre [crochets].
 */
import type { IconName } from "@/components/icons/lucide";

/** Typographie française : espace insécable avant « : ; ? ! % € », dans les guillemets et entre les milliers. */
function fr(s: string): string {
  return s
    .replace(/ ([:;?!»%€])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\d) (\d{3})\b/g, "$1 $2");
}

export type AppelOffresFamily = "analyser" | "preparer" | "controler";

export interface AppelOffresFamilyInfo {
  id: AppelOffresFamily;
  label: string;
  icon: IconName;
  /** Conseil affiché sous l'étape */
  note?: string;
}

export interface AppelOffresPrompt {
  number: string;
  family: AppelOffresFamily;
  title: string;
  /** Ce que le prompt produit, en une phrase */
  result: string;
  prompt: string;
}

const prompts: AppelOffresPrompt[] = [
  {
    number: "01",
    family: "analyser",
    title: "Faire la synthèse du DCE et décider d'y aller",
    result: "Une page : l'acheteur, l'objet, les dates clés, les critères, les points bloquants et un avis argumenté sur l'intérêt de répondre.",
    prompt: `Tu m'aides à analyser un appel d'offres pour [NOM DE L'ENTREPRISE], [VOTRE ACTIVITÉ EN UNE PHRASE].
Je joins les pièces du dossier de consultation (DCE) : règlement de la consultation, CCAP, CCTP, cadre de réponse financière et annexes.
Fais une synthèse d'une page :
- l'acheteur, l'objet du marché, les lots, la durée et le montant estimé s'il est indiqué ;
- les dates clés : visite, questions, remise des offres ;
- les critères de notation et leur poids ;
- les conditions de participation : chiffre d'affaires, références, certifications, assurances ;
- les 5 points qui peuvent nous empêcher de répondre ou de gagner.
Termine par un avis « on y va », « on n'y va pas » ou « à creuser », argumenté au regard de [NOS ATOUTS ET NOS LIMITES].
Cite la pièce et l'article pour chaque information, et écris « non trouvé » quand une information manque.`,
  },
  {
    number: "02",
    family: "analyser",
    title: "Résumer le règlement de la consultation",
    result: "La date limite, les pièces à fournir, les critères et leur poids, puis le rétroplanning de votre réponse.",
    prompt: `Voici le règlement de la consultation (RC) du marché [NOM DU MARCHÉ].
Extrais :
1. la date et l'heure limites de remise des offres, la plateforme de dépôt, la date limite pour poser des questions et la visite éventuelle ;
2. les pièces à fournir, séparées entre candidature et offre, avec le formulaire attendu (DC1, DC2 ou DUME, acte d'engagement, cadre de prix, mémoire technique) ;
3. les critères et sous-critères de notation, avec leur pondération ou leur ordre d'importance, et la méthode de notation du prix si elle est décrite ;
4. les variantes, les options et les prestations supplémentaires éventuelles.
Présente quatre tableaux. Puis propose un rétroplanning de la réponse, à rebours depuis la date limite, avec [2] jours de marge avant le dépôt.
Cite l'article du RC pour chaque ligne. N'invente aucune date : si une information manque, écris « non précisé ».`,
  },
  {
    number: "03",
    family: "analyser",
    title: "Repérer les clauses à risque du CCAP",
    result: "Les pénalités, les délais, les garanties et les conditions de paiement qui pèsent sur votre marge, classés par niveau de risque.",
    prompt: `Voici le CCAP du marché [NOM DU MARCHÉ]. Lis-le du point de vue de [NOM DE L'ENTREPRISE], futur titulaire.
Repère les clauses qui créent un risque ou un coût :
- les pénalités (retard, absence en réunion, document non remis) : montant, mode de calcul, plafond éventuel ;
- les délais d'exécution et les délais d'intervention imposés ;
- la retenue de garantie, l'avance, la révision ou l'actualisation des prix ;
- les délais de paiement, les assurances exigées, la sous-traitance, la résiliation ;
- les articles du cahier des clauses administratives générales (CCAG) auxquels le CCAP déroge.
Présente un tableau : clause | article | ce qu'elle impose | risque pour nous (faible, moyen, fort) | question à poser à l'acheteur.
N'interprète pas au-delà du texte : si une clause est ambiguë, dis-le et propose la question à poser.`,
  },
  {
    number: "04",
    family: "analyser",
    title: "Lister les exigences du CCTP, une par une",
    result: "La matrice des exigences : chacune numérotée, avec son article, son caractère obligatoire ou non, et l'endroit où y répondre.",
    prompt: `Voici le CCTP du marché [NOM DU MARCHÉ] [et ses annexes techniques].
Liste toutes les exigences, une ligne par exigence, sans en regrouper deux : moyens, méthodes, délais, normes, livrables, niveaux de service, contrôles, documents à remettre.
Présente un tableau : n° | article | exigence (citée ou résumée fidèlement) | obligatoire ou souhaitée | à traiter dans (mémoire technique, cadre de prix, annexe) | question éventuelle.
Numérote les exigences E01, E02… : ce tableau servira de grille de contrôle avant l'envoi.
Ne reformule jamais une exigence au point d'en changer le sens. Si le CCTP renvoie à une norme ou à un document absent du DCE, signale-le.`,
  },
  {
    number: "05",
    family: "preparer",
    title: "Construire le plan du mémoire technique",
    result: "Un plan calé sur les critères de notation, avec le poids de chaque partie, les exigences à y traiter et les preuves à apporter.",
    prompt: `À partir des critères de notation du RC et de la matrice des exigences (E01, E02…), construis le plan du mémoire technique du marché [NOM DU MARCHÉ].
Si le DCE impose un cadre de mémoire technique, suis-le à la lettre, dans son ordre.
Sinon, prévois une partie par sous-critère, dans l'ordre du RC, avec pour chacune :
- un titre repris des mots du RC ;
- son poids dans la note ;
- les exigences du CCTP à y traiter ;
- les preuves à apporter : références, CV, fiches techniques, certificats, planning ;
- un nombre de pages indicatif, proportionnel au poids, dans la limite de [NOMBRE DE PAGES MAXIMUM, si le RC en fixe une].
Termine par la liste des exigences qui ne trouvent place dans aucune partie.`,
  },
  {
    number: "06",
    family: "preparer",
    title: "Croiser chaque exigence avec vos références et vos moyens",
    result: "Pour chaque exigence : ce que vous avez déjà, la preuve à joindre, et les manques à combler ou à confier à un partenaire.",
    prompt: `Voici la matrice des exigences du marché [NOM DU MARCHÉ] et nos éléments : [RÉFÉRENCES CLIENTS, MOYENS HUMAINS ET MATÉRIELS, CERTIFICATIONS, MÉTHODES, joints en fichiers ou collés ici].
Pour chaque exigence, indique :
- couverte, couverte en partie ou non couverte ;
- la référence ou le moyen qui le prouve, avec le document à joindre ;
- pour chaque manque, la piste : recrutement, partenaire, cotraitance, sous-traitance, ou renoncer.
Présente un tableau, puis les 3 références les plus proches de ce marché (objet, montant, acheteur, année), avec la raison du choix.
N'utilise que nos éléments : n'invente ni référence, ni effectif, ni certification. S'il manque une information, pose-moi la question.`,
  },
  {
    number: "07",
    family: "preparer",
    title: "Rédiger un premier jet par sous-critère, dans vos mots",
    result: "Le premier jet d'une partie du mémoire, dans le ton de vos anciens mémoires, avec les informations à compléter signalées.",
    prompt: `Rédige le premier jet de la partie « [TITRE DE LA PARTIE] » du mémoire technique, qui répond au sous-critère « [SOUS-CRITÈRE] » ([POIDS] % de la note).
Je joins [UN OU DEUX ANCIENS MÉMOIRES BIEN NOTÉS] : reprends leur ton et leur manière de présenter, pas leur contenu.
Pour cette partie :
- réponds à chaque exigence liée (E…), dans l'ordre ;
- parle de ce marché précis : le site, l'acheteur, ses contraintes, sans généralités ;
- appuie chaque engagement sur une preuve : une référence, un moyen, une méthode ;
- [NOMBRE] pages au plus, avec des intertitres repris du RC.
Écris [ENTRE CROCHETS] chaque information que tu n'as pas : effectif, délai, nom, chiffre. Je les compléterai. N'invente aucun engagement.`,
  },
  {
    number: "08",
    family: "controler",
    title: "Vérifier que chaque exigence a sa réponse",
    result: "La matrice des exigences complétée : pour chacune, la page du mémoire qui y répond, ou l'oubli à corriger.",
    prompt: `Voici la dernière version du mémoire technique et la matrice des exigences du CCTP (E01, E02…) du marché [NOM DU MARCHÉ].
Pour chaque exigence, cherche la réponse dans le mémoire :
- traitée : indique la partie et la page ;
- traitée en partie : dis ce qui manque ;
- non traitée.
Vérifie aussi que chaque sous-critère du RC a sa partie, dans l'ordre du RC ou du cadre de mémoire imposé.
Présente la matrice complétée, puis la liste des corrections à faire, de la plus importante à la moins importante, selon le poids du critère.
Sois strict : une allusion vague ne vaut pas réponse.`,
  },
  {
    number: "09",
    family: "controler",
    title: "Contrôler que le mémoire colle à l'offre financière",
    result: "Les écarts entre le mémoire, le cadre de prix et l'acte d'engagement : moyens, quantités, délais, options et montants.",
    prompt: `Voici le mémoire technique, le cadre de réponse financière rempli ([BPU, DQE OU DPGF]) et l'acte d'engagement du marché [NOM DU MARCHÉ].
Contrôle qu'ils disent la même chose :
- les moyens humains et matériels annoncés dans le mémoire sont bien chiffrés dans le cadre de prix ;
- les quantités, les unités et les délais sont identiques partout ;
- chaque option, variante ou prestation supplémentaire annoncée a son prix, et rien n'est chiffré sans être décrit ;
- les totaux du cadre de prix sont justes, et l'acte d'engagement reprend le même montant, HT et TTC.
Présente un tableau des écarts : sujet | ce que dit le mémoire | ce que dit l'offre financière | correction proposée.
Ne modifie aucun prix, signale seulement. Refais chaque calcul et montre-le.`,
  },
  {
    number: "10",
    family: "controler",
    title: "Cocher la liste des pièces demandées",
    result: "La liste du dépôt : chaque pièce demandée, le fichier qui y répond, son format, sa signature, et ce qui manque encore.",
    prompt: `Voici le règlement de la consultation du marché [NOM DU MARCHÉ] et la liste des fichiers prêts pour le dépôt : [NOMS DES FICHIERS].
Établis la liste de contrôle du dépôt :
- chaque pièce demandée par le RC, pour la candidature puis pour l'offre ;
- le fichier qui y correspond, ou « manquant » ;
- le format attendu, la signature demandée ou non, la date de validité des attestations et certificats ;
- les règles de forme : nom des fichiers, nombre de pages, langue, unité monétaire.
Présente un tableau à cocher, puis les actions qui restent, à boucler au plus tard [2] jours avant la date limite de remise.
C'est un contrôle : ne signe rien et ne dépose rien.`,
  },
];

export const PROMPTS_APPELS_OFFRES = {
  slug: "10-prompts-appels-offres",
  metaTitle: "10 prompts pour répondre aux appels d'offres",
  metaDescription: fr(
    "Les 10 prompts pour répondre aux marchés publics avec l'IA : synthèse du DCE, règlement de la consultation, clauses du CCAP, exigences du CCTP, mémoire technique et contrôles avant l'envoi."
  ),
  eyebrow: "Ressource gratuite · 10 prompts",
  /** <accent>…</accent> = mot mis en avant (bleu du site) ; accroche du post */
  title: "Un DCE de 300 pages, <accent>la synthèse en 10 minutes.</accent>",
  subtitle: fr(
    "Pour les dirigeants de PME, bureaux d'études, entreprises du BTP et ESN qui répondent aux marchés publics. Les 10 prompts que j'utilise, du DCE au contrôle final : analyser le dossier, préparer la réponse, contrôler avant l'envoi."
  ),
  promises: ["Prompts prêts à copier", "Claude, ChatGPT ou une autre IA", "Du DCE au dépôt"],
  before: [
    {
      icon: "folderCheck",
      title: "Un projet par appel d'offres",
      text: fr("Dans Claude ou ChatGPT, créez un projet et chargez-y les pièces du DCE : RC, CCAP, CCTP, cadre de prix. Chaque prompt s'appuie dessus."),
    },
    {
      icon: "brackets",
      title: "Les [crochets] à remplacer",
      text: fr("Nom du marché, de votre entreprise, vos atouts et vos limites : le reste du prompt ne change pas."),
    },
    {
      icon: "shieldCheck",
      title: "Un compte professionnel",
      text: fr("Le DCE est public, votre réponse ne l'est pas. Méthodes, prix, CV de vos équipes : une offre professionnelle de votre IA, avec un accord de traitement des données."),
    },
  ] satisfies readonly { icon: IconName; title: string; text: string }[],
  families: [
    {
      id: "analyser",
      label: "Analyser le dossier",
      icon: "scanSearch",
      note: fr(
        "Posez vos questions tôt. En procédure formalisée, l'acheteur répond au plus tard six jours avant la date limite de remise des offres, si la demande arrive en temps utile. Le prompt 03 prépare ces questions."
      ),
    },
    { id: "preparer", label: "Préparer la réponse", icon: "messageSquareText" },
    { id: "controler", label: "Contrôler avant l'envoi", icon: "listChecks" },
  ] satisfies readonly AppelOffresFamilyInfo[],
  prompts: prompts.map((p) => ({ ...p, title: fr(p.title), result: fr(p.result), prompt: fr(p.prompt) })),
  /** Garantie, reprise du post : l'IA prépare, l'entreprise décide et signe */
  guarantee: fr("L'IA lit, structure et prépare. Elle ne connaît ni vos prix, ni vos équipes, ni vos chantiers : le mémoire qui gagne reste le vôtre. Vous relisez, vous ajustez, vous signez."),
  /**
   * Demande d'Espoir du 01/12/2026 : pousser au rendez-vous en montrant qu'on peut aller plus loin,
   * une préparation 100 % automatisée. L'entreprise garde la décision, la relecture et la signature
   * (promesse du post). R2132-2 (version en vigueur depuis le 01/04/2026, lue le 01/12/2026) : les
   * documents de la consultation sont mis gratuitement à disposition, sur le profil d'acheteur pour
   * les marchés d'au moins 60 000 € HT avec avis publié : leur récupération est automatisable.
   */
  automatisation: {
    eyebrow: "Aller plus loin",
    title: fr("Vos appels d'offres préparés de manière <accent>100 % automatisée</accent>"),
    text: fr(
      "Ces 10 prompts, vous les lancez un par un. On peut aller plus loin : un agent IA, installé chez vous, qui fait tout le travail de préparation, de bout en bout, sans que vous ayez à lancer quoi que ce soit."
    ),
    etapes: [
      { icon: "scanSearch", title: "Il repère les marchés pour vous", text: fr("Chaque jour, les nouveaux avis qui correspondent à votre activité, à votre zone et à votre taille.") },
      { icon: "folderCheck", title: "Il lit le DCE et vous donne son avis", text: fr("La synthèse, la grille de notation, les clauses à risque et sa recommandation : on y va ou pas.") },
      { icon: "messageSquareText", title: "Il prépare la réponse", text: fr("La matrice des exigences, le plan et le premier jet du mémoire, à partir de vos références et de vos anciens mémoires.") },
      { icon: "listChecks", title: "Il contrôle avant le dépôt", text: fr("Chaque exigence a sa réponse, le mémoire colle à l'offre financière, aucune pièce ne manque.") },
    ] satisfies readonly { icon: IconName; title: string; text: string }[],
    humain: fr("Vous n'intervenez que pour décider, relire et signer."),
    cta: "Réserver mon pré-audit gratuit",
  },
  sources: [
    { label: "Code de la commande publique, article R2132-6", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037730727" },
    { label: "article R2132-2 (DCE mis à disposition gratuitement)", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053222317" },
    { label: "article R2143-4 (DUME)", href: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037730617" },
  ],
  verifiedOn: "01/12/2026",
  author: "Espoir Mwami",
} as const;
