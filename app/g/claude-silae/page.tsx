import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import BookingCalendar from "@/components/BookingCalendar";
import { Icon } from "@/components/icons/lucide";
import { CLAUDE_SILAE as r } from "@/content/guides/claude-silae";
import { DEMO_CONNECTEURS_BOOKING_EMBED, DEMO_CONNECTEURS_BOOKING_URL, ESPOIR } from "@/config/rdvPages";

/**
 * Ressource « Claude dans Silae » (post du 17/12/2026, mot clé SILAE), envoyée par email après la
 * page de capture /r/claude-silae. Objectif de la page : prendre rendez-vous (consigne d'Espoir du
 * 16/12/2026). Ordre : ce que le service paie demande, l'agenda, la carte des 285 opérations, les
 * trois étapes pour le brancher, ce qu'il faut savoir, un dernier rappel du rendez-vous.
 * La page ne dit pas qui a construit le connecteur (consigne d'Espoir du 16/12/2026).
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

/** Bouton principal de la page : le rendez-vous */
function RdvButton({ icon = "arrowDown" }: { icon?: "arrowDown" | "arrowUpRight" }) {
  return (
    <a href="#creneaux" className={primary}>
      {r.ctaRdv}
      <Icon name={icon} size={14} />
    </a>
  );
}

const plusGrande = Math.max(...r.carte.familles.map((f) => f.nombre));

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
          <h1 className="mt-4 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[50px] sm:leading-[1.05]">
            <Accent brut={r.title} />
          </h1>
          <p className="mt-6 max-w-[620px] text-[16px] leading-relaxed text-secondaire sm:text-[17px]">{r.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <RdvButton />
            <a href="#carte" className={ghost}>
              {r.ctaCarte}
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

        <Section id="demandes" eyebrow="Dans Silae" title="Ce que votre service paie lui demande">
          <ul className={`${card} divide-y divide-bordure`}>
            {r.demandes.map((d) => (
              <li key={d.demande} className="px-5 py-4 sm:px-6">
                <p className="text-[15px] font-semibold leading-snug">{d.demande}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{d.resultat}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[13.5px] leading-relaxed text-secondaire">{r.demandesNote}</p>
        </Section>

        <section id="creneaux" aria-labelledby="creneaux-titre" className="mt-20 scroll-mt-6 rounded-[18px] border border-accent/25 bg-accent/5 p-5 sm:p-8">
          <div className="text-center">
            <p className={`${label} text-accent`}>{r.rdv.eyebrow}</p>
            <h2 id="creneaux-titre" className="mt-3 text-[24px] font-semibold leading-[1.15] tracking-[-0.03em] text-balance sm:text-[28px]">
              {r.rdv.title}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-secondaire">{r.rdv.text}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Image src={ESPOIR.photo} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              <p className="text-left text-[12.5px] leading-tight text-secondaire">
                Avec <span className="font-medium text-texte">{ESPOIR.name}</span>
                <br />
                30 min · Google Meet · 100&nbsp;% gratuit
              </p>
            </div>
          </div>
          <div className="mt-6">
            <BookingCalendar embedUrl={DEMO_CONNECTEURS_BOOKING_EMBED} url={DEMO_CONNECTEURS_BOOKING_URL} title="Rendez-vous gratuit" slug="rdv-claude-silae" />
          </div>
        </section>

        <Section id="carte" eyebrow={`${r.carte.total} opérations`} title="La carte des opérations, en 10 familles">
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{r.carte.intro}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {r.carte.familles.map((f) => (
              <li key={f.nom} className={`${card} px-5 py-4`}>
                <div className="flex items-baseline gap-3">
                  <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-accent">{f.nombre}</span>
                  <p className="text-[14.5px] font-semibold leading-snug">{f.nom}</p>
                </div>
                <div className="mt-3 h-1 rounded-full bg-carte-2" aria-hidden="true">
                  <div className="h-1 rounded-full bg-accent/70" style={{ width: `${Math.round((f.nombre / plusGrande) * 100)}%` }} />
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-secondaire">{f.detail}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="etapes" eyebrow="La marche à suivre" title="Le brancher dans votre cabinet, en trois étapes">
          <ol className={`${card} divide-y divide-bordure`}>
            {r.etapes.map((e, i) => (
              <li key={e.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[13px] font-semibold text-accent">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{e.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{e.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <section id="savoir" aria-labelledby="savoir-titre" className="mt-16 scroll-mt-8">
          <h2 id="savoir-titre" className={`${label} text-discret`}>Ce qu&apos;il faut savoir</h2>
          <ul className={`${card} mt-4 divide-y divide-bordure`}>
            {r.savoir.map((s) => (
              <li key={s.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className={`${tile} mt-0.5`}><Icon name={s.icon} size={14} /></span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{s.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{s.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="rappel" aria-labelledby="rappel-titre" className="mt-16 rounded-[18px] border border-accent/25 bg-accent/5 p-6 text-center sm:p-8">
          <h2 id="rappel-titre" className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-balance sm:text-[24px]">{r.rdv.rappelTitle}</h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-secondaire">{r.rdv.rappelText}</p>
          <div className="mt-5 flex justify-center">
            <RdvButton icon="arrowUpRight" />
          </div>
        </section>

        <footer className="mt-16 border-t border-bordure pt-6">
          <p className="text-[12px] leading-relaxed text-discret">{r.carteNote} Carte relevée le {r.verifiedOn}.</p>
          <p className="mt-3 text-[12px] leading-relaxed text-discret">Ressource rédigée par {r.author} · Althoce, cabinet de conseil &amp; intégration IA, le partenaire IA des professions réglementées.</p>
        </footer>
      </div>
    </main>
  );
}
