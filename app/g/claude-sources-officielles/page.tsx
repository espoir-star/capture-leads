import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import CopyPillButton from "@/components/CopyPillButton";
import BookingCalendar from "@/components/BookingCalendar";
import { Icon } from "@/components/icons/lucide";
import { CLAUDE_SOURCES as r, skillFile } from "@/content/guides/claude-sources-officielles";
import { DEMO_CONNECTEURS_BOOKING_EMBED, DEMO_CONNECTEURS_BOOKING_URL, ESPOIR } from "@/config/rdvPages";

/**
 * Ressource « Claude et les sources officielles » (post du 04/12/2026, mot clé SOURCES), envoyée
 * par email après la page de capture /r/claude-sources-officielles. Objectif principal : réserver
 * la démo du connecteur Sources officielles d'Althoce (consigne d'Espoir du 04/12/2026). Ordre : ce
 * que le connecteur regroupe, l'agenda de la démo, la démarche, ce qui se branche seul (skill,
 * data.gouv.fr), les 10 questions, avant de commencer, un dernier rappel de la démo.
 */

export const metadata: Metadata = {
  title: `${r.metaTitle} — Althoce`,
  description: r.metaDescription,
  openGraph: { title: r.metaTitle, description: r.metaDescription, type: "article", locale: "fr_FR" },
  robots: { index: false, follow: false },
};

const label = "text-[11px] font-semibold uppercase tracking-[0.16em]";
const card = "rounded-[18px] border border-bordure bg-carte";
const tile = "flex size-7 shrink-0 items-center justify-center rounded-lg bg-carte-2 text-secondaire";
const pill = "inline-flex items-center justify-center gap-2 rounded-full px-[22px] py-3 text-[14px] font-medium transition-colors duration-150 active:scale-[0.985]";
const primary = `${pill} bg-action text-white hover:bg-action-hover`;
const ghost = `${pill} border border-bordure-forte text-texte hover:bg-carte-2`;

/** Mot composé jamais coupé au trait d'union en fin de ligne */
function SansCoupure({ texte }: { texte: string }) {
  return <>{texte.split(/(\S+-\S+)/).map((s, i) => (i % 2 === 1 ? <span key={i} className="whitespace-nowrap">{s}</span> : s))}</>;
}

/** Titre avec <accent>…</accent> : mot mis en avant en bleu */
function Accent({ brut }: { brut: string }) {
  return <>{brut.split(/<accent>|<\/accent>/).map((part, i) => (i % 2 === 1 ? <span key={i} className="text-accent"><SansCoupure texte={part} /></span> : <SansCoupure key={i} texte={part} />))}</>;
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-20 scroll-mt-8">
      <p className={`${label} text-accent`}>{eyebrow}</p>
      <h2 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[28px]">{title}</h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function TextBlock({ text }: { text: string }) {
  return <pre className="whitespace-pre-wrap break-words rounded-xl border border-bordure bg-fond p-4 font-mono text-[12.5px] leading-relaxed text-texte">{text}</pre>;
}

/** Bouton principal de la page : la démo */
function DemoButton() {
  return (
    <a href="#creneaux" className={primary}>
      {r.ctaDemo}
      <Icon name="arrowDown" size={14} />
    </a>
  );
}

/** Rappel posé à chaque skill donné : les sources réunies dans un seul connecteur, c'est sur rendez-vous */
function ConnecteurRappel() {
  const c = r.gratuit.skill.connecteur;
  return (
    <div className="mt-5 rounded-xl border border-accent/30 bg-accent/5 p-4 sm:p-5">
      <p className="flex items-start gap-2.5 text-[15px] font-semibold leading-snug">
        <Icon name="plug" size={16} className="mt-[2px] shrink-0 text-accent" />
        {c.title}
      </p>
      <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{c.text}</p>
      <div className="mt-4">
        <DemoButton />
      </div>
    </div>
  );
}

function Steps({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="mt-4 space-y-2">
      {steps.map((s, i) => (
        <li key={s} className="flex gap-3 text-[13.5px] leading-relaxed text-secondaire">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-carte-2 text-[11px] font-medium tabular-nums text-texte">{i + 1}</span>
          <span className="min-w-0">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  const g = r.gratuit;
  return (
    <main className="min-h-screen bg-fond text-texte antialiased">
      <div className="mx-auto max-w-[760px] px-5 pb-16 pt-8 sm:px-8">
        <header className="flex items-center justify-between gap-3 border-b border-bordure pb-6">
          <BrandLogo />
          <span className={`${label} text-right text-discret`}>Conseil &amp; intégration IA</span>
        </header>

        <div className="pt-14">
          <p className={`${label} text-accent`}>{r.eyebrow}</p>
          <h1 className="mt-4 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[52px] sm:leading-[1.05]">
            <Accent brut={r.title} />
          </h1>
          <p className="mt-6 max-w-[620px] text-[16px] leading-relaxed text-secondaire sm:text-[17px]">{r.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DemoButton />
            <a href="#questions" className={ghost}>
              Les 10 questions
              <Icon name="arrowDown" size={14} />
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-secondaire">
            {r.promises.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Icon name="check" size={14} className="text-accent" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <Section id="sources" eyebrow="Le connecteur Althoce" title={r.sourcesTitle}>
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{r.sourcesIntro}</p>
          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              [String(r.totalSources), "sources officielles"],
              [String(r.familles.length), "familles"],
              ["1", "seul branchement"],
            ].map(([n, t]) => (
              <div key={t} className={`${card} px-4 py-3 sm:px-5`}>
                <dt className="sr-only">{t}</dt>
                <dd>
                  <span className="block text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-[28px]">{n}</span>
                  <span className="mt-1.5 block text-[12.5px] leading-snug text-secondaire">{t}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`${label} mr-1 text-discret`}>Fonctionne avec</span>
            {r.ias.map((ia) => (
              <span key={ia} className="rounded-full border border-bordure bg-carte-2/40 px-3 py-1 text-[12.5px] font-medium">{ia}</span>
            ))}
          </div>
          <ul className={`${card} mt-6 divide-y divide-bordure`}>
            {r.familles.map((f) => (
              <li key={f.title} className="px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className={tile}><Icon name={f.icon} size={14} /></span>
                  <p className="text-[15px] font-semibold leading-snug">{f.title}</p>
                  <span className="ml-auto text-[12px] tabular-nums text-discret">{f.sources.length}</span>
                </div>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {f.sources.map((src) => (
                    <li key={src} className="rounded-lg border border-bordure bg-carte-2/40 px-2.5 py-1 text-[12.5px] leading-snug text-secondaire">{src}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-secondaire">
            <Icon name="refreshCw" size={14} className="mt-[3px] shrink-0 text-discret" />
            <span>{r.veille}</span>
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {r.reponse.map((x) => (
              <div key={x.title} className={`${card} p-4`}>
                <span className={tile}><Icon name={x.icon} size={14} /></span>
                <p className="mt-3 text-[14px] font-semibold leading-snug">{x.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-secondaire">{x.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {r.exemples.map((x) => (
              <figure key={x.label} className="rounded-[18px] border border-bordure bg-carte-2/40 p-5 sm:p-6">
                <p className={`${label} text-discret`}>{x.label}</p>
                <blockquote className="mt-3 text-[15px] font-medium leading-snug">{x.question}</blockquote>
                <figcaption className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{x.reponse}</figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <DemoButton />
            <p className="text-[13.5px] text-secondaire">{r.sourcesCta}, en 30 minutes.</p>
          </div>
        </Section>

        <section id="creneaux" aria-labelledby="creneaux-titre" className="mt-20 scroll-mt-6 rounded-[18px] border border-accent/25 bg-accent/5 p-5 sm:p-8">
          <div className="text-center">
            <p className={`${label} text-accent`}>{r.demo.eyebrow}</p>
            <h2 id="creneaux-titre" className="mt-3 text-[24px] font-semibold leading-[1.15] tracking-[-0.03em] text-balance sm:text-[28px]">
              {r.demo.title}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-secondaire">{r.demo.text}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Image src={ESPOIR.photo} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              <p className="text-left text-[12.5px] leading-tight text-secondaire">
                Avec <span className="font-medium text-texte">{ESPOIR.name}</span>
                <br />
                30 min · Google Meet · 100&nbsp;% gratuit
              </p>
            </div>
          </div>
          <ul className="mx-auto mt-6 grid max-w-[620px] gap-3 sm:grid-cols-2">
            {r.demo.apports.map((a) => (
              <li key={a.title} className="flex gap-3 rounded-xl border border-bordure bg-fond/60 px-4 py-3">
                <span className={`${tile} mt-0.5`}><Icon name={a.icon} size={14} /></span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold leading-snug">{a.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-secondaire">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <BookingCalendar embedUrl={DEMO_CONNECTEURS_BOOKING_EMBED} url={DEMO_CONNECTEURS_BOOKING_URL} title="Démo gratuite" slug="demo-claude-sources-officielles" />
          </div>
        </section>

        <Section id="demarche" eyebrow="La démarche" title="Brancher Claude aux sources officielles, étape par étape">
          <p className="mb-5 max-w-[620px] text-[14px] leading-relaxed text-secondaire">{r.etapesNote}</p>
          <ol className={`${card} divide-y divide-bordure`}>
            {r.etapes.map((e, i) => (
              <li key={e.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[12.5px] font-semibold tabular-nums text-accent">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{e.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="gratuit" eyebrow="Sans attendre" title="Ce que vous pouvez brancher vous-même, gratuitement">
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{g.intro}</p>
          <div className="mt-6 grid gap-4">
            <div className={`${card} p-5 sm:p-6`}>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-semibold leading-snug">{g.skill.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{g.skill.text}</p>
                </div>
                <a href={g.skill.href} download={g.skill.file} className={`${primary} shrink-0`}>
                  Télécharger le skill
                  <Icon name="download" size={14} />
                </a>
              </div>
              <Steps steps={g.skill.steps} />
              <p className="mt-4 text-[12.5px] leading-relaxed text-discret">{g.skill.prerequisite}</p>
              <ConnecteurRappel />
              <details className="group mt-4">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-[12.5px] text-secondaire transition-colors duration-150 hover:text-texte [&::-webkit-details-marker]:hidden">
                  Ou le copier-coller dans Claude
                  <Icon name="chevronDown" size={14} className="transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="mt-3 space-y-3">
                  <p className="text-[13px] leading-relaxed text-secondaire">Collez ce fichier dans une nouvelle conversation, avec la phrase&nbsp;: «&nbsp;{g.skill.phrase}&nbsp;»</p>
                  <div className="flex flex-wrap gap-2">
                    <CopyPillButton text={skillFile()} label="Copier le fichier SKILL.md" done="Copié" />
                    <CopyPillButton text={g.skill.phrase} label="Copier la phrase" done="Copiée" />
                  </div>
                  <TextBlock text={skillFile()} />
                  <p className="flex items-start gap-2 text-[13px] leading-relaxed text-secondaire">
                    <Icon name="plug" size={14} className="mt-[3px] shrink-0 text-accent" />
                    <span>
                      {g.skill.rappelCopie}{" "}
                      <a href="#creneaux" className="font-medium text-accent underline-offset-4 hover:underline">
                        Voir les créneaux
                      </a>
                    </span>
                  </p>
                </div>
              </details>
            </div>
            <div className={`${card} p-5 sm:p-6`}>
              <h3 className="text-[16px] font-semibold leading-snug">{g.datagouv.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{g.datagouv.text}</p>
              <Steps steps={g.datagouv.steps} />
              <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <code className="rounded-lg border border-bordure bg-fond px-3 py-2 font-mono text-[13px]">{g.datagouv.url}</code>
                <CopyPillButton text={g.datagouv.url} label="Copier l'adresse" done="Copiée" />
              </div>
            </div>
          </div>
          <p className="mt-6 flex items-start gap-2.5 text-[13.5px] leading-relaxed text-secondaire">
            <Icon name="triangleAlert" size={15} className="mt-[3px] shrink-0 text-discret" />
            {g.limite}
          </p>
          <div className="mt-5">
            <DemoButton />
          </div>
        </Section>

        <Section id="questions" eyebrow="Les questions" title="Les 10 questions à tester">
          <p className="text-[13.5px] leading-relaxed text-secondaire">{r.questionsNote}</p>
          <ol className={`${card} mt-5 divide-y divide-bordure`}>
            {r.questions.map((q) => (
              <li key={q.number} id={`question-${q.number}`} className="flex scroll-mt-8 gap-4 px-5 py-5 sm:px-6">
                <span className="w-5 shrink-0 pt-px text-[12px] font-medium tabular-nums text-discret">{q.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <p className={`${label} text-discret`}>{q.tag}</p>
                      <h3 className="mt-1.5 text-[15px] font-semibold leading-snug">{q.title}</h3>
                    </div>
                    <CopyPillButton text={q.prompt} label="Copier la question" done="Copiée" />
                  </div>
                  <details className="group mt-3">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-[12.5px] text-secondaire transition-colors duration-150 hover:text-texte [&::-webkit-details-marker]:hidden">
                      Voir la question
                      <Icon name="chevronDown" size={14} className="transition-transform duration-300 group-open:rotate-180" />
                    </summary>
                    <div className="mt-3"><TextBlock text={q.prompt} /></div>
                  </details>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 flex items-start gap-2.5 text-[15px] font-medium leading-relaxed">
            <Icon name="shieldCheck" size={16} className="mt-[3px] shrink-0 text-accent" />
            {r.guarantee}
          </p>
          <div className="mt-6">
            <DemoButton />
          </div>
        </Section>

        <section id="avant" aria-labelledby="avant-titre" className="mt-16 scroll-mt-8">
          <h2 id="avant-titre" className={`${label} text-discret`}>Avant de commencer</h2>
          <ul className={`${card} mt-4 divide-y divide-bordure`}>
            {r.before.map((b) => (
              <li key={b.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className={`${tile} mt-0.5`}><Icon name={b.icon} size={14} /></span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{b.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{b.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="rappel" aria-labelledby="rappel-titre" className="mt-16 rounded-[18px] border border-accent/25 bg-accent/5 p-6 text-center sm:p-8">
          <h2 id="rappel-titre" className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-balance sm:text-[24px]">{r.demo.rappelTitle}</h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-secondaire">{r.demo.rappelText}</p>
          <div className="mt-5 flex justify-center">
            <a href="#creneaux" className={primary}>
              {r.ctaDemo}
              <Icon name="arrowUpRight" size={14} />
            </a>
          </div>
        </section>

        <footer className="mt-16 border-t border-bordure pt-6">
          <p className="text-[12px] leading-relaxed text-discret">
            Sources vérifiées le {r.verifiedOn} :{" "}
            {r.sources.map((s, i) => (
              <span key={s.href}>
                {i > 0 && " · "}
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline decoration-bordure-forte underline-offset-4 hover:text-texte">{s.label}</a>
              </span>
            ))}
            .
          </p>
          <p className="mt-3 text-[12px] leading-relaxed text-discret">Ressource rédigée par {r.author} · Althoce, cabinet de conseil &amp; intégration IA, le partenaire IA des professions réglementées.</p>
        </footer>
      </div>
    </main>
  );
}
