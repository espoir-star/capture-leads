import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import CopyPillButton from "@/components/CopyPillButton";
import BookingCalendar from "@/components/BookingCalendar";
import { Icon } from "@/components/icons/lucide";
import { CONSEIL as r, agentHref, agentFile, modeleHref, skillFile } from "@/content/guides/missions-conseil";
import { DEMO_CONNECTEURS_BOOKING_EMBED, DEMO_CONNECTEURS_BOOKING_URL, ESPOIR } from "@/config/rdvPages";

/**
 * Ressource « Les missions de conseil dans Claude » (post « Vos clients veulent du conseil. Vos équipes
 * n'ont pas le temps de le produire. », publié par Espoir le 25/12/2026 : 3 étapes, 10 agents,
 * 25 ressources), envoyée par email après la page de capture /r/missions-conseil-claude.
 * Même schéma que la ressource Révision : par où commencer, l'offre de conseil du cabinet renseignée une
 * seule fois, le guide pour brancher les agents sur le logiciel comptable (avec la démo du connecteur),
 * les 10 agents à installer en 3 étapes, l'agenda de la démo, les prompts, les 4 modèles de propositions,
 * les workflows, avant de commencer, puis un dernier rappel.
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
const smallGhost = "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-bordure-forte px-3.5 py-1.5 text-[12.5px] font-medium text-texte transition-colors duration-150 hover:bg-carte-2 active:scale-[0.985]";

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

function Details({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group mt-3">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md text-[12.5px] text-secondaire transition-colors duration-150 hover:text-texte [&::-webkit-details-marker]:hidden">
        {summary}
        <Icon name="chevronDown" size={14} className="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

/** Bouton de la démo du connecteur */
function DemoButton() {
  return (
    <a href="#creneaux" className={primary}>
      {r.ctaDemo}
      <Icon name="arrowDown" size={14} />
    </a>
  );
}

/** « Agent Rémunération », « Agents Prévisionnel, Aides et Financement » ; virgules seules si un nom contient « et » */
function agents(noms: readonly string[]): string {
  if (noms.length === 1) return `Agent ${noms[0]}`;
  if (noms.some((n) => n.includes(" et "))) return `Agents ${noms.join(", ")}`;
  return `Agents ${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}`;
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
  const c = r.connecteur;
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
            <a href="#commencer" className={primary}>
              Commencer
              <Icon name="arrowDown" size={14} />
            </a>
            <a href="#creneaux" className={ghost}>
              {r.ctaDemo}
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
          <dl className="mt-10 grid grid-cols-3 gap-3">
            {r.stats.map(([n, t]) => (
              <div key={t} className={`${card} px-4 py-3 sm:px-5`}>
                <dt className="sr-only">{t}</dt>
                <dd>
                  <span className="block text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-[28px]">{n}</span>
                  <span className="mt-1.5 block text-[12.5px] leading-snug text-secondaire">{t}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className={`${card} mt-3 flex gap-3 px-5 py-4 sm:px-6`}>
            <span className={`${tile} mt-0.5`}><Icon name="sunrise" size={14} /></span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-snug">{r.exemple.title}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{r.exemple.text}</p>
            </div>
          </div>
        </div>

        <Section id="commencer" eyebrow="Par où commencer" title={r.commencer.title}>
          <ol className={`${card} divide-y divide-bordure`}>
            {r.commencer.etapes.map((e, i) => (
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

        <Section id="offre" eyebrow="L'offre de conseil du cabinet" title={r.offre.title}>
          <div className={`${card} p-5 sm:p-6`}>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
              <p className="min-w-0 text-[13.5px] leading-relaxed text-secondaire">{r.offre.text}</p>
              <a href={r.offre.href} download={r.offre.file} className={`${primary} shrink-0`}>
                Télécharger l&apos;offre
                <Icon name="download" size={14} />
              </a>
            </div>
            <Steps steps={r.offre.steps} />
            <Details summary="Voir l'offre de conseil">
              <CopyPillButton text={r.offre.contenu} label="Copier l'offre" done="Copiée" />
              <TextBlock text={r.offre.contenu} />
            </Details>
          </div>
        </Section>

        <Section id="brancher" eyebrow={c.eyebrow} title={c.title}>
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{c.intro}</p>
          <div id="connecteur" className="mt-5 scroll-mt-8 rounded-[18px] border border-accent/30 bg-accent/5 p-5 sm:p-6">
            <p className="flex items-start gap-2.5 text-[16px] font-semibold leading-snug">
              <Icon name="plug" size={17} className="mt-[2px] shrink-0 text-accent" />
              {c.principal.title}
            </p>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-secondaire">{c.principal.text}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {c.principal.points.map((x) => (
                <li key={x} className="flex items-start gap-2 text-[13px] leading-snug text-texte">
                  <Icon name="check" size={14} className="mt-[2px] shrink-0 text-accent" />
                  {x}
                </li>
              ))}
            </ul>
            <a href="#creneaux" className={`${primary} mt-5`}>
              {c.principal.cta}
              <Icon name="arrowDown" size={14} />
            </a>
          </div>
          <ul className={`${card} mt-4 divide-y divide-bordure`}>
            {c.cas.map((x) => (
              <li key={x.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className={`${tile} mt-0.5`}><Icon name={x.icon} size={14} /></span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{x.title}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">
                    {x.text}
                    {"lien" in x && x.lien && (
                      <>
                        {" "}
                        <a href={x.lien.href} className="font-medium text-accent underline-offset-4 hover:underline">
                          {x.lien.label}
                        </a>
                        .
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-bordure bg-carte p-4 sm:p-5">
            <p className="flex items-start gap-2.5 text-[15px] font-semibold leading-snug">
              <Icon name="shieldCheck" size={16} className="mt-[2px] shrink-0 text-accent" />
              {c.compte.title}
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{c.compte.text}</p>
          </div>
        </Section>

        <Section id="agents" eyebrow="Les agents" title={r.agents.title}>
          <p className="max-w-[620px] text-[14.5px] leading-relaxed text-secondaire">{r.agents.intro}</p>
          <div className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <p className="flex items-start gap-2.5 text-[15px] font-semibold leading-snug">
                <Icon name="plug" size={16} className="mt-[2px] shrink-0 text-accent" />
                {r.agents.connecteur.title}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-secondaire">{r.agents.connecteur.text}</p>
            </div>
            <a href="#connecteur" className={smallGhost}>
              {r.agents.connecteur.lien}
              <Icon name="arrowUpRight" size={13} />
            </a>
          </div>
          <div className="mt-6 grid gap-4">
            {r.groupes.map((g) => (
              <div key={g.id} id={`groupe-${g.id}`} className={`${card} scroll-mt-8`}>
                <div className="flex items-start gap-3 border-b border-bordure px-5 py-4 sm:px-6">
                  <span className={`${tile} mt-0.5`}><Icon name={g.icon} size={14} /></span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-semibold leading-snug">
                      <span className="tabular-nums text-discret">{r.groupes.indexOf(g) + 1}.</span> {g.title}
                    </h3>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-secondaire">{g.text}</p>
                  </div>
                </div>
                <ul className="divide-y divide-bordure">
                  {r.liste
                    .filter((a) => a.groupe === g.id)
                    .map((a) => (
                      <li key={a.id} id={`agent-${a.id}`} className="scroll-mt-8 px-5 py-4 sm:px-6">
                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <p className="text-[15px] font-semibold leading-snug">Agent {a.name}</p>
                            <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{a.mission}</p>
                          </div>
                          <a href={agentHref(a.skill)} download={agentFile(a.skill)} className={smallGhost}>
                            Télécharger
                            <Icon name="download" size={13} />
                          </a>
                        </div>
                        <Details summary="Voir la méthode et les limites">
                          <CopyPillButton text={skillFile(a.skill)} label="Copier le fichier SKILL.md" done="Copié" />
                          <TextBlock text={skillFile(a.skill)} />
                        </Details>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          <div className={`${card} mt-6 p-5 sm:p-6`}>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold leading-snug">{r.agents.pack.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-secondaire">{r.agents.pack.text}</p>
              </div>
              <a href={r.agents.pack.href} download={r.agents.pack.file} className={`${primary} shrink-0`}>
                Tout télécharger
                <Icon name="download" size={14} />
              </a>
            </div>
            <p className={`${label} mt-5 text-discret`}>Installer un agent dans Claude</p>
            <Steps steps={r.agents.install} />
            <p className="mt-4 text-[12.5px] leading-relaxed text-discret">{r.agents.prerequisite}</p>
          </div>
        </Section>

        <section id="creneaux" aria-labelledby="creneaux-titre" className="mt-16 scroll-mt-6 rounded-[18px] border border-accent/25 bg-accent/5 p-5 sm:p-8">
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
            <BookingCalendar embedUrl={DEMO_CONNECTEURS_BOOKING_EMBED} url={DEMO_CONNECTEURS_BOOKING_URL} title="Démo du connecteur" slug="demo-connecteur-missions-conseil" />
          </div>
        </section>

        <Section id="prompts" eyebrow="Les prompts" title={r.promptsTitle}>
          <p className="text-[13.5px] leading-relaxed text-secondaire">{r.promptsNote}</p>
          <ol className={`${card} mt-5 divide-y divide-bordure`}>
            {r.prompts.map((q) => (
              <li key={q.number} id={`prompt-${q.number}`} className="flex scroll-mt-8 gap-4 px-5 py-5 sm:px-6">
                <span className="w-5 shrink-0 pt-px text-[12px] font-medium tabular-nums text-discret">{q.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <p className={`${label} text-discret`}>{r.groupes.find((g) => g.id === q.groupe)!.title}</p>
                      <h3 className="mt-1.5 text-[15px] font-semibold leading-snug">{q.title}</h3>
                    </div>
                    <CopyPillButton text={q.prompt} label="Copier le prompt" done="Copié" />
                  </div>
                  <Details summary="Voir le prompt">
                    <TextBlock text={q.prompt} />
                  </Details>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="modeles" eyebrow="Les modèles de propositions" title={r.modelesTitle}>
          <p className="max-w-[620px] text-[13.5px] leading-relaxed text-secondaire">{r.modelesNote}</p>
          <ol className={`${card} mt-5 divide-y divide-bordure`}>
            {r.modeles.map((m) => (
              <li key={m.number} id={`modele-${m.number}`} className="flex scroll-mt-8 gap-4 px-5 py-5 sm:px-6">
                <span className="w-5 shrink-0 pt-px text-[12px] font-medium tabular-nums text-discret">{m.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold leading-snug">{m.title}</h3>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-secondaire">{m.quand}</p>
                      <p className="mt-1.5 text-[12.5px] text-discret">Préparée par&nbsp;: {agents(m.agents)}</p>
                    </div>
                    <a href={modeleHref(m)} download={m.file} className={smallGhost}>
                      Télécharger
                      <Icon name="download" size={13} />
                    </a>
                  </div>
                  <Details summary="Voir le modèle">
                    <CopyPillButton text={m.contenu} label="Copier le modèle" done="Copié" />
                    <TextBlock text={m.contenu} />
                  </Details>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="workflows" eyebrow="Les workflows" title={r.workflowsTitle}>
          <p className="max-w-[620px] text-[13.5px] leading-relaxed text-secondaire">{r.workflowsNote}</p>
          <div className="mt-5 grid gap-4">
            {r.workflows.map((w) => (
              <div key={w.number} id={`workflow-${w.number}`} className={`${card} scroll-mt-8 p-5 sm:p-6`}>
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
                  <h3 className="min-w-0 text-[16px] font-semibold leading-snug">{w.title}</h3>
                  <CopyPillButton text={w.prompt} label="Copier le lancement" done="Copié" />
                </div>
                <ol className="mt-4 space-y-2.5">
                  {w.steps.map((s, i) => (
                    <li key={s.text} className="flex gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-carte-2 text-[11px] font-medium tabular-nums text-texte">{i + 1}</span>
                      <div className="min-w-0 text-[13.5px] leading-relaxed text-secondaire">
                        <span className="font-medium text-texte">{agents(s.agents)}</span>
                        <span className="mt-0.5 block">{s.text}</span>
                      </div>
                    </li>
                  ))}
                </ol>
                <Details summary="Voir le texte de lancement">
                  <TextBlock text={w.prompt} />
                </Details>
              </div>
            ))}
          </div>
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

        <section id="rappel" aria-labelledby="rappel-titre" className="mt-16 rounded-[18px] border border-accent/25 bg-accent/5 p-6 sm:p-8">
          <div className="text-center">
            <p className={`${label} text-accent`}>{r.demo.rappelEyebrow}</p>
            <h2 id="rappel-titre" className="mt-3 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-balance sm:text-[26px]">{r.demo.rappelTitle}</h2>
            <p className="mx-auto mt-3 max-w-[560px] text-[14px] leading-relaxed text-secondaire">{r.demo.rappelText}</p>
          </div>
          <ul className="mx-auto mt-6 grid max-w-[620px] gap-2.5 sm:grid-cols-2">
            {r.demo.rappelPoints.map((x) => (
              <li key={x} className="flex gap-2.5 rounded-xl border border-bordure bg-fond/60 px-4 py-3 text-[13.5px] leading-relaxed text-texte">
                <Icon name="check" size={14} className="mt-[3px] shrink-0 text-accent" />
                {x}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col items-center gap-3">
            <a href="#creneaux" className={primary}>
              {r.ctaDemo}
              <Icon name="arrowUpRight" size={14} />
            </a>
            <p className="text-[12.5px] text-secondaire">{r.demo.rappelNote}</p>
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
