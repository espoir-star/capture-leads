import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLAUDE_SOURCES as r, SKILL, skillFile, skillZip } from "@/content/guides/claude-sources-officielles";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { DEMO_CONNECTEURS_BOOKING_URL, getRdvPage } from "@/config/rdvPages";

function texts(): string[] {
  const g = r.gratuit;
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.sourcesTitle, r.sourcesIntro,
    ...r.familles.flatMap((f) => [f.title, ...f.sources]), r.veille, ...r.reponse.flatMap((x) => [x.title, x.text]),
    ...r.exemples.flatMap((x) => [x.label, x.question, x.reponse]), r.sourcesCta, r.etapesNote,
    r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelTitle, r.demo.rappelText,
    ...r.etapes.flatMap((e) => [e.title, e.text]),
    g.intro, g.skill.title, g.skill.text, ...g.skill.steps, g.skill.prerequisite, g.skill.phrase,
    g.skill.connecteur.title, g.skill.connecteur.text, g.skill.rappelCopie,
    g.datagouv.title, g.datagouv.text, ...g.datagouv.steps, g.limite,
    ...r.questions.flatMap((q) => [q.tag, q.title, q.prompt]), r.questionsNote,
    ...r.before.flatMap((b) => [b.title, b.text]), r.guarantee,
  ];
}

test("Sources officielles : ce que promet le post (démarche, 10 questions) et le connecteur Althoce", () => {
  assert.equal(r.questions.length, 10);
  assert.deepEqual(r.questions.map((q) => q.number), ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
  // les questions données en exemple dans le post
  const all = r.questions.map((q) => q.prompt).join(" ");
  for (const v of ["comptes courants d'associés", "franchise en base de TVA", "véhicule électrique", "convention collective", "requalification d'un CDD", "procédure collective", "TVA intracommunautaire"]) assert.ok(all.includes(v), v);
  // chaque question demande une source vérifiable et interdit d'inventer
  for (const q of r.questions) {
    assert.match(q.prompt, /^Via les sources officielles :/, q.number);
    assert.match(q.prompt, /la référence, le lien officiel et la date de la source/, q.number);
    assert.match(q.prompt, /n'invente rien/, q.number);
  }
  // le connecteur Althoce regroupe les sources citées dans le post, et le catalogue complet
  // recoupé avec agent-flow.pro/sources (Espoir, 04/12) : plus de 50 sources en 7 familles
  const familles = r.familles.flatMap((f) => f.sources).join(" ");
  for (const v of ["BOFiP", "BOSS", "Conventions collectives", "Journal officiel", "Cour de cassation", "Sirene", "BODACC", "Plan comptable général", "ANC", "NEP", "Valeurs foncières (DVF)", "Cadastre", "RNA", "BALO", "Taux AT/MP"]) assert.ok(familles.includes(v), v);
  assert.equal(r.familles.length, 7);
  assert.equal(r.totalSources, r.familles.reduce((n, f) => n + f.sources.length, 0));
  assert.ok(r.totalSources > 50, String(r.totalSources));
  assert.equal(new Set(r.familles.flatMap((f) => f.sources)).size, r.totalSources);
  assert.match(r.subtitle, /plus de 50 sources officielles/);
  // compatible avec plusieurs IA, Copilot confirmé par Espoir le 04/12
  assert.deepEqual(r.ias, ["Claude", "ChatGPT", "Copilot", "Mistral", "Perplexity"]);
  // deux réponses réelles du connecteur, dont le plafond 2027 déjà publié
  assert.equal(r.exemples.length, 2);
  assert.match(r.exemples[1].reponse, /4\u00a0075\u00a0€ par mois/);
  assert.ok(r.sources.some((s) => s.href.endsWith("JORFTEXT000055159295")));
  assert.match(r.sourcesIntro, /Développé par Althoce/);
  assert.match(r.subtitle, /connecteur Sources officielles d'Althoce/);
  assert.equal(r.etapes.length, 4);
});

test("Sources officielles : le skill offert est valide pour Claude", () => {
  assert.match(SKILL.name, /^[a-z0-9-]{1,64}$/);
  assert.ok(SKILL.description.length <= 200, String(SKILL.description.length));
  assert.doesNotMatch(SKILL.description, /:/);
  const file = skillFile();
  assert.ok(file.startsWith(`---\nname: ${SKILL.name}\ndescription: `));
  assert.match(file, /Ne réponds jamais de mémoire/);
  assert.match(file, /N'invente jamais une référence BOI/);
  assert.match(file, /n'écris ni le nom ni les chiffres d'un client/);
  const zip = skillZip();
  assert.equal(zip[0], 0x50); // « PK »
  assert.ok(Buffer.from(zip).includes(Buffer.from(`${SKILL.name}/SKILL.md`)));
  assert.equal(r.gratuit.skill.href, `/g/${r.slug}/${r.gratuit.skill.file}`);
  assert.ok(readFileSync(`app/g/${r.slug}/${r.gratuit.skill.file}/route.ts`, "utf8").includes("skillZip()"));
  assert.equal(r.gratuit.datagouv.url, "https://mcp.data.gouv.fr/mcp");
});

test("Sources officielles : chaque skill donné rappelle que le connecteur complet passe par un rendez-vous", () => {
  // consigne d'Espoir (04/12/2026) : « pour avoir un connecteur qui relie toutes ces sources, qu'ils prennent rendez-vous, il faut vraiment insister »
  const g = r.gratuit;
  assert.match(g.skill.connecteur.title, /rendez-vous/);
  assert.match(g.skill.connecteur.text, /prenez rendez-vous/);
  assert.ok(g.skill.connecteur.text.includes(`${r.totalSources}\u00a0sources`) || g.skill.connecteur.text.includes(`${r.totalSources} sources`));
  assert.match(g.skill.rappelCopie, /réservez la démo/);
  assert.match(g.intro, /sur rendez-vous/);
  assert.match(g.limite, /réservez la démo/);
  assert.match(r.questionsNote, /réservez la démo/);
  assert.match(r.etapes[1].text, /prenez rendez-vous/);
  assert.match(r.etapes[2].text, /ne remplace pas le connecteur/);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  // dans la carte du skill : le rappel encadré (téléchargement) et la ligne sous le fichier à copier, avec le lien vers l'agenda
  const gratuit = page.slice(page.indexOf('id="gratuit"'), page.indexOf('id="questions"'));
  assert.ok(gratuit.includes("<ConnecteurRappel />"));
  assert.ok(gratuit.indexOf("<ConnecteurRappel />") < gratuit.indexOf("<details"));
  assert.ok(gratuit.includes("{g.skill.rappelCopie}"));
  assert.ok(gratuit.includes('href="#creneaux"'));
  assert.ok((gratuit.match(/<DemoButton \/>/g) ?? []).length >= 1);
  assert.match(page, /function ConnecteurRappel\(\)[\s\S]*?<DemoButton \/>/);
});

test("Sources officielles : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t);
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t);
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
});

test("Sources officielles : capture avec formulaire, liste 32, lien so1, agenda de la démo", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.merci?.agenda, "demo-connecteurs");
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 32);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("so1"),
    "/r/claude-sources-officielles?utm_source=linkedin&utm_medium=organic&utm_campaign=claude_sources_officielles&utm_content=LI_EC_20261204_01"
  );
  assert.equal(getRdvPage("audit-connecteurs")?.booking.url, DEMO_CONNECTEURS_BOOKING_URL);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\}/);
  // objectif principal : la démo. Bouton en tête, agenda juste après les sources, avant la démarche et les questions, rappel à la fin
  const order = ["<DemoButton />", 'id="sources"', 'id="creneaux"', 'id="demarche"', 'id="gratuit"', 'id="questions"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
});
