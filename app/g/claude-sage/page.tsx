import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import CopyPillButton from "@/components/CopyPillButton";
import BookingCalendar from "@/components/BookingCalendar";
import { Icon } from "@/components/icons/lucide";
import { CLAUDE_SAGE as r } from "@/content/guides/claude-sage";
import { DEMO_CONNECTEURS_BOOKING_EMBED, DEMO_CONNECTEURS_BOOKING_URL, ESPOIR } from "@/config/rdvPages";

/**
 * Ressource « L'IA dans Sage » (post « J'ai connecté Claude à Sage », mot clé SAGE), envoyée par
 * email après la page de capture /r/claude-sage. Objectif principal de la page : réserver la démo
 * en live (consigne d'Espoir du 30/11/2026). Ordre : ce que l'IA fait dans le dossier via le MCP
 * Sage d'Althoce, puis l'agenda de la démo, puis les IA compatibles, avant de commencer, les 10
 * prompts, et un dernier rappel de la démo.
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

export default function Page() {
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
            <a href="#prompts" className={ghost}>
              Les 10 prompts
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

        <Section id="sage" eyebrow="Dans Sage" title="Ce que l'IA fait dans le dossier">
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{r.capacitesIntro}</p>
          <ul className={`${card} mt-6 divide-y divide-bordure`}>
            {r.capacites.map((c) => (
              <li key={c.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className={`${tile} mt-0.5`}><Icon name={c.icon} size={14} /></span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{c.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <DemoButton />
            <p className="text-[13.5px] text-secondaire">{r.capacitesCta}, en 30 minutes.</p>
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
            <BookingCalendar embedUrl={DEMO_CONNECTEURS_BOOKING_EMBED} url={DEMO_CONNECTEURS_BOOKING_URL} title="Démo gratuite" slug="demo-claude-sage" />
          </div>
        </section>

        <Section id="ia" eyebrow="Votre IA" title="Avec Claude, ChatGPT ou Copilot">
          <div className="grid gap-4 sm:grid-cols-3">
            {r.ias.map((i) => (
              <div key={i.name} className={`${card} p-5`}>
                <h3 className="text-[16px] font-semibold leading-snug">{i.name}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{i.text}</p>
              </div>
            ))}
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

        <Section id="prompts" eyebrow="Les prompts" title="Les 10 prompts que j'utilise dans Sage">
          <p className="text-[13.5px] leading-relaxed text-secondaire">{r.promptsNote}</p>
          <ol className={`${card} mt-5 divide-y divide-bordure`}>
            {r.prompts.map((p) => (
              <li key={p.number} id={`prompt-${p.number}`} className="flex scroll-mt-8 gap-4 px-5 py-5 sm:px-6">
                <span className="w-5 shrink-0 pt-px text-[12px] font-medium tabular-nums text-discret">{p.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold leading-snug">{p.title}</h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-secondaire">{p.result}</p>
                    </div>
                    <CopyPillButton text={p.prompt} label="Copier le prompt" done="Copié" />
                  </div>
                  <details className="group mt-3">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-[12.5px] text-secondaire transition-colors duration-150 hover:text-texte [&::-webkit-details-marker]:hidden">
                      Voir le prompt
                      <Icon name="chevronDown" size={14} className="transition-transform duration-300 group-open:rotate-180" />
                    </summary>
                    <div className="mt-3"><TextBlock text={p.prompt} /></div>
                  </details>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 flex items-start gap-2.5 text-[15px] font-medium leading-relaxed">
            <Icon name="shieldCheck" size={16} className="mt-[3px] shrink-0 text-accent" />
            {r.guarantee}
          </p>
        </Section>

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
