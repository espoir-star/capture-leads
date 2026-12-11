import type { Metadata } from "next";
import BrandLogo from "@/components/BrandLogo";

/*
 * Grille remise en fin de webinar « agents IA souverains » (17/12/2026), accès libre.
 * Faits sur La Centrale repris de althoce.com/ia-souveraine (vérifié le 11/12/2026) :
 * hébergement en France ou chez le client, modèles open source par défaut, accès réglés,
 * actions tracées, envois soumis à validation. Rien d'autre sans source.
 */
export const metadata: Metadata = {
  title: "10 questions avant de confier un dossier client à une IA · Althoce",
  description: "La grille à poser à tout fournisseur d'IA avant d'y mettre un dossier client : hébergement, accès, traces, validation, contrat.",
  robots: { index: false, follow: false },
};

const QUESTIONS: { q: string; why: string; centrale?: string }[] = [
  {
    q: "Où sont traitées les données, physiquement ?",
    why: "Le pays et l'hébergeur, pas seulement « en Europe ». Demandez le nom du centre de données.",
    centrale: "dans un cloud sécurisé en France, ou sur vos propres serveurs.",
  },
  {
    q: "Le fournisseur, ou sa maison mère, relève-t-il d'un droit hors de l'Union européenne ?",
    why: "Un hébergement en France ne dit rien de la nationalité de la société qui l'exploite.",
  },
  {
    q: "Vos données peuvent-elles servir à améliorer les modèles du fournisseur ?",
    why: "Vérifiez dans l'offre que vous payez et dans vos paramètres, pas dans la page commerciale.",
  },
  {
    q: "Quel modèle tourne, et pouvez-vous en changer ?",
    why: "Un modèle que vous ne pouvez ni choisir ni remplacer vous rend dépendant d'un seul fournisseur.",
    centrale: "modèles open source par défaut.",
  },
  {
    q: "Peut-on limiter l'IA à certains dossiers, certains outils, certains collaborateurs ?",
    why: "Un stagiaire n'a pas accès à tout le cabinet. Une IA non plus.",
    centrale: "accès réglés par agent et par collaborateur, outil par outil.",
  },
  {
    q: "Chaque action est-elle tracée ?",
    why: "Qui a demandé quoi, quand, sur quel dossier : c'est ce qu'on vous demandera en cas de contrôle ou de litige.",
    centrale: "chaque action est tracée.",
  },
  {
    q: "Que peut faire l'IA sans validation humaine ?",
    why: "Envoyer un mail, écrire dans un logiciel, relancer un client : listez ce qui part sans relecture.",
    centrale: "les agents préparent, les envois restent soumis à votre validation.",
  },
  {
    q: "Combien de temps les données sont-elles conservées, et pouvez-vous les supprimer ?",
    why: "Conversations, fichiers joints, journaux : demandez la durée pour chacun.",
  },
  {
    q: "Avez-vous signé un contrat de traitement des données ?",
    why: "Le RGPD impose un contrat avec tout sous-traitant qui traite des données personnelles pour vous (article 28).",
  },
  {
    q: "Pouvez-vous expliquer à un client, en une phrase, où va son dossier ?",
    why: "Si la réponse est floue pour vous, elle le sera pour lui.",
  },
];

export default function Page() {
  return (
    <main className="min-h-screen bg-fond text-white">
      <div className="mx-auto max-w-[790px] px-5 pb-20 pt-10 sm:px-8">
        <header className="flex items-center justify-between gap-3 border-b border-bordure pb-6">
          <BrandLogo />
          <span className="text-right text-[11px] font-semibold uppercase tracking-[0.16em] text-discret">Conseil &amp; intégration IA</span>
        </header>

        <div className="pt-12">
          <p className="text-xs font-semibold tracking-[0.16em] text-accent">GRILLE · WEBINAR DU 17 DÉCEMBRE 2026</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-[50px] sm:leading-[1.15]">
            10 questions avant de confier <span className="text-accent">un dossier client à une IA.</span>
          </h1>
          <p className="mt-5 text-base leading-7 text-secondaire">
            À poser à tout fournisseur d&apos;IA, nous compris. Une réponse floue à l&apos;une d&apos;elles suffit pour garder vos dossiers clients hors de l&apos;outil.
          </p>
        </div>

        <ol className="mt-10 space-y-3">
          {QUESTIONS.map((item, i) => (
            <li key={item.q} className="rounded-xl border border-bordure bg-carte p-4 sm:p-5">
              <h2 className="text-lg font-semibold leading-snug">
                <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> {item.q}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-secondaire">{item.why}</p>
              {item.centrale ? (
                <p className="mt-3 rounded-lg border border-accent/25 bg-accent/[0.08] px-3 py-2 text-[13px] leading-6 text-texte">
                  <span className="font-semibold text-accent">Sur La Centrale :</span> {item.centrale}
                </p>
              ) : null}
            </li>
          ))}
        </ol>

        <footer className="mt-12 border-t border-bordure pt-6">
          <h2 className="text-lg font-bold">Commencer par un agent</h2>
          <p className="mt-2 text-sm leading-6 text-secondaire">
            La Centrale regroupe vos agents IA sur une seule plateforme, hébergée en France ou chez vous. On commence par une priorité, un premier agent, sur un périmètre défini avec vous. Le premier échange de 30 minutes est offert.
          </p>
          <a
            href="https://calendar.app.google/JmhxjFqk2kybuFLR9"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-action px-5 py-3 text-sm font-semibold text-white"
          >
            Réserver 30 minutes ↗
          </a>
          <p className="mt-6 text-xs text-discret">Grille rédigée par Espoir Mwami, Althoce. Ne remplace pas l&apos;avis de votre conseil juridique.</p>
        </footer>
      </div>
    </main>
  );
}
