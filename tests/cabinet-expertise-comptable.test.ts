import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  CABINET_EC as r,
  FICHE_CABINET,
  agentFile,
  agentHref,
  agentZip,
  packZip,
  skillByFile,
  skillFile,
  skillFiles,
} from "@/content/guides/cabinet-expertise-comptable";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";

const installer = r.liste.filter((a) => a.mode === "installer");
const centrale = r.liste.filter((a) => a.mode === "centrale");

function texts(): string[] {
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.ctaDemo,
    r.commencer.title, ...r.commencer.etapes.flatMap((e) => [e.title, e.text]),
    r.fiche.title, r.fiche.text, ...r.fiche.steps,
    r.niveaux.eyebrow, r.niveaux.title, r.niveaux.intro, r.niveaux.note, ...r.niveaux.colonnes.flatMap((c) => [c.title, c.sousTitre, ...c.points]),
    r.agents.title, r.agents.intro, r.agents.pack.title, r.agents.pack.text, ...r.agents.install, r.agents.prerequisite,
    ...r.poles.map((p) => p.title), ...r.liste.flatMap((a) => [a.name, a.mission, a.skill?.description ?? "x"]),
    r.centrale.eyebrow, r.centrale.title, r.centrale.intro, r.centrale.question, ...r.centrale.points.flatMap((x) => [x.title, x.text]),
    r.centrale.surMesure, r.centrale.listeTitre, r.centrale.autres, r.centrale.lien.label, r.centrale.rappel.title, r.centrale.rappel.text,
    r.demo.eyebrow, r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelEyebrow, r.demo.rappelTitle, r.demo.rappelText, ...r.demo.rappelPoints, r.demo.rappelNote,
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsTitle, r.promptsNote,
    ...r.routines.flatMap((x) => [x.title, x.quand, x.prompt, ...x.agents]), ...r.routinesNote.steps, r.routinesNote.mensuel, r.routinesNote.prerequis,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [s.agent, s.text])]), r.workflowsTitle, r.workflowsNote,
    r.brancher.title, r.brancher.intro, ...r.brancher.cas.flatMap((c) => [c.title, c.text]),
    ...r.before.flatMap((b) => [b.title, b.text]),
    r.fiche.contenu, ...installer.map((a) => skillFile(a.skill!)),
  ];
}

test("Cabinet EC : ce que promet le post (5 pôles, 25 agents, 50 ressources)", () => {
  assert.equal(r.poles.length, 5);
  assert.deepEqual(r.poles.map((p) => p.title), ["Production", "Révision", "Fiscal", "Social", "Relation client"]);
  assert.equal(r.liste.length, 25);
  for (const p of r.poles) assert.equal(r.liste.filter((a) => a.pole === p.id).length, 5, p.id);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 25);
  assert.equal(new Set(r.liste.map((a) => a.name)).size, 25);
  // les 5 agents cités dans le post, avec leur mission, sont à installer
  const byName = (n: string) => r.liste.find((a) => a.name === n)!;
  assert.match(byName("Collecte").mission, /pièces manquantes.*relance au client/);
  assert.match(byName("Révision").mission, /cycles un par un.*points à justifier/);
  assert.match(byName("TVA").mission, /déclarations et la comptabilité.*écarts/);
  assert.match(byName("Paie").mission, /bulletins du mois avant l'envoi/);
  assert.match(byName("Rendez-vous bilan").mission, /synthèse.*client/);
  for (const [n, pole] of [["Collecte", "production"], ["Révision", "revision"], ["TVA", "fiscal"], ["Paie", "social"], ["Rendez-vous bilan", "client"]]) {
    assert.equal(byName(n).mode, "installer", n);
    assert.equal(byName(n).pole, pole, n);
  }
  // même schéma que la Direction financière : les agents qui agissent dans les logiciels sont sur La Centrale
  assert.equal(installer.length, 10);
  assert.equal(centrale.length, 15);
  for (const p of r.poles) assert.equal(installer.filter((a) => a.pole === p.id).length, 2, p.id);
  for (const n of ["Saisie", "Lettrage", "Inventaire", "Déclarations", "Variables", "Relances", "Tri des mails"]) assert.equal(byName(n).mode, "centrale", n);
  assert.equal(r.prompts.length, 12);
  for (const p of r.poles) assert.ok(r.prompts.filter((q) => q.pole === p.id).length >= 2, p.id);
  assert.equal(r.routines.length, 8);
  assert.equal(r.workflows.length, 5);
  assert.deepEqual(r.workflows.map((w) => w.pole), r.poles.map((p) => p.id));
  // 25 agents + 12 prompts + 8 routines + 5 workflows = 50, comme le post
  assert.equal(r.liste.length + r.prompts.length + r.routines.length + r.workflows.length, 50);
  assert.deepEqual(r.stats.map(([n]) => n), ["5", "25", "50"]);
  // la fiche du cabinet du post : vos logiciels, vos méthodes, vos modèles de lettres
  for (const v of ["## Vos logiciels", "## Vos méthodes", "## Vos modèles de lettres", "Ce que l'IA ne fait jamais seule"]) assert.ok(FICHE_CABINET.includes(v), v);
  // « un dossier de bilan, mardi 8 h » : la révision, la TVA et la synthèse, dans la routine du matin et le workflow
  const matin = r.routines[0];
  assert.deepEqual(matin.agents, ["Révision", "TVA", "Rendez-vous bilan"]);
  assert.match(matin.prompt, /revision-par-cycle.*rapprochement-tva.*synthese-rdv-bilan/);
  assert.equal(r.workflows[1].title, "Le dossier de bilan");
  // les routines et workflows n'appellent que des agents qui existent
  const noms = new Set(r.liste.map((a) => a.name));
  for (const x of r.routines) for (const a of x.agents) assert.ok(noms.has(a), a);
  for (const w of r.workflows) for (const s of w.steps) {
    const a = r.liste.find((y) => y.name === s.agent);
    assert.ok(a, s.agent);
    assert.equal(a!.mode, s.mode, s.agent);
  }
});

test("Cabinet EC : les 10 agents à installer sont des compétences Claude valides", () => {
  const names = new Set<string>();
  for (const a of installer) {
    const s = a.skill!;
    assert.match(s.name, /^[a-z0-9-]{1,64}$/, s.name);
    assert.ok(s.description.length <= 200, `${s.name} : ${s.description.length}`);
    assert.doesNotMatch(s.description, /:/, s.name);
    assert.ok(!names.has(s.name), s.name);
    names.add(s.name);
    const file = skillFile(s);
    assert.ok(file.startsWith(`---\nname: ${s.name}\ndescription: `));
    const titres = ["## Rôle", "## Avant de commencer", "## Procédure", "## Format de sortie", "## Livrable", "## Limites"];
    for (const h of titres) assert.ok(file.includes(h), `${s.name} ${h}`);
    assert.deepEqual(titres.map((h) => file.indexOf(h)), [...titres.map((h) => file.indexOf(h))].sort((x, y) => x - y), s.name);
    assert.match(file, /python3 scripts\/livrable_althoce\.py livrable\.json/);
    assert.match(file, /Ne recopie pas le tableau/);
    const modeles = [...file.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
    assert.ok(modeles.length >= 1, s.name);
    for (const m of modeles) {
      assert.ok(["xlsx", "docx"].includes(m.type), s.name);
      assert.ok(m.fichier.endsWith(`.${m.type}`) && !/\s/.test(m.fichier), m.fichier);
      assert.equal(m.agent, a.name);
      if (m.type === "xlsx") {
        for (const o of m.onglets) {
          const cols = o.colonnes.map((c: [string, string]) => c[0]);
          for (const t of o.total ?? []) assert.ok(cols.includes(t), `${s.name} total ${t}`);
          if (o.graphique) for (const x of [o.graphique.x, ...o.graphique.series]) assert.ok(cols.includes(x), `${s.name} graphique ${x}`);
          assert.equal(o.lignes[0].length, cols.length, `${s.name} ${o.nom}`);
        }
      } else assert.ok(m.blocs.length > 0, s.name);
    }
    // l'IA prépare, le cabinet valide ; les textes officiels sont lus, jamais cités de mémoire
    assert.match(file, /Tu prépares, le collaborateur relit, l'expert-comptable valide/);
    assert.match(file, /N'invente aucun montant/);
    assert.match(file, /fiche cabinet/);
    assert.match(file, /BOFiP, BOSS, Légifrance/);
    assert.match(file, /ne réponds jamais de mémoire/);
    const zip = agentZip(s);
    assert.equal(zip[0], 0x50); // « PK »
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/SKILL.md`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/scripts/livrable_althoce.py`)));
    assert.equal(agentHref(s), `/g/${r.slug}/agents/${s.name}.zip`);
    assert.equal(skillByFile(agentFile(s))?.name, s.name);
  }
  assert.equal(skillFiles().length, 10);
  for (const a of centrale) assert.equal(a.skill, undefined, a.name);
  // les routines et les workflows utilisent les compétences par leur nom exact
  const appels = [...r.routines.map((x) => x.prompt), ...r.workflows.map((w) => w.prompt)].join(" ");
  for (const m of appels.matchAll(/compétence ([a-z0-9-]+)/g)) assert.ok(names.has(m[1]), m[1]);
  for (const n of names) assert.ok(appels.includes(n), n);
  // le dossier complet : les 10 agents, la fiche, les prompts, les routines, les workflows
  const pack = Buffer.from(packZip());
  assert.equal(pack[0], 0x50);
  for (const f of ["LISEZ-MOI.md", "fiche-cabinet.md", "prompts.md", "routines.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`${r.slug}/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/${r.slug}.zip/route.ts`, "utf8").includes("packZip()"));
  assert.ok(readFileSync(`app/g/${r.slug}/fiche-cabinet.md/route.ts`, "utf8").includes("fiche.contenu"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
  assert.equal(r.fiche.href, `/g/${r.slug}/${r.fiche.file}`);
});

test("Cabinet EC : chaque modèle de livrable produit son fichier Excel ou Word", () => {
  const python = spawnSync("python3", ["-c", "import openpyxl, docx"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-ec-"));
  const script = join(dir, "livrable_althoce.py");
  writeFileSync(script, readFileSync("content/guides/livrables/livrable_althoce.py", "utf8"));
  for (const a of installer) {
    const modeles = [...skillFile(a.skill!).matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
    modeles.forEach((m, i) => {
      const spec = join(dir, `${a.skill!.name}-${i}.json`);
      writeFileSync(spec, JSON.stringify({ ...m, fichier: join(dir, `${a.skill!.name}-${i}.${m.type}`) }));
      const out = execFileSync("python3", [script, spec], { encoding: "utf8" });
      assert.match(out, /Fichier créé/, a.skill!.name);
    });
  }
});

test("Cabinet EC : règles vérifiées (routines, aucune valeur légale écrite en dur)", () => {
  for (const x of r.routines) {
    assert.ok(["Chaque semaine", "Jours ouvrés"].includes(x.frequence), x.title);
    // une routine du mois tourne les jours ouvrés et s'arrête seule les autres jours
    if (/du mois|avant l'envoi/.test(x.title)) {
      assert.equal(x.frequence, "Jours ouvrés", x.title);
      assert.match(x.prompt, /^Si nous ne sommes pas le/, x.title);
    }
  }
  assert.match(r.routinesNote.mensuel, /pas chaque mois/);
  assert.match(r.routinesNote.prerequis, /offre payante/);
  // aucun taux, plafond ni montant légal écrit en dur : les agents lisent la source
  const tout = texts().join(" ");
  assert.doesNotMatch(tout, /\d+(,\d+)? ?% (du|de la) (plafond|SMIC)|SMIC (horaire|mensuel) (brut )?(de|à|est) \d/);
  assert.doesNotMatch(tout, /\b(20|10|5,5|2,1) ?% de TVA\b/);
  const paie = skillFile(r.liste.find((a) => a.name === "Paie")!.skill!);
  assert.match(paie, /Lis la valeur en vigueur dans la source pour le mois de paie/);
  assert.match(paie, /jamais par leur numéro de sécurité sociale/);
  const liasse = skillFile(r.liste.find((a) => a.name === "Liasse")!.skill!);
  assert.match(liasse, /Jamais de taux ni de plafond de mémoire/);
  // le connecteur Sources officielles et Pennylane renvoient vers les ressources existantes
  const liens = r.brancher.cas.flatMap((c) => ("lien" in c && c.lien ? [c.lien.href] : []));
  assert.deepEqual(liens, ["/g/claude-pennylane", "/g/claude-sources-officielles"]);
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
});

test("Cabinet EC : La Centrale mise en avant, avec la démo sur la page", () => {
  assert.match(r.subtitle, /La Centrale, notre plateforme d'IA souveraine/);
  assert.match(r.centrale.points.find((x) => x.title === "Vos données restent chez vous")!.text, /France ou sur vos propres serveurs, avec des modèles open source par défaut/);
  assert.equal(r.centrale.lien.href, "https://althoce.com/ia-souveraine/");
  assert.match(r.niveaux.colonnes[1].sousTitre, /15 agents de ce guide, et bien d'autres/);
  assert.match(r.centrale.title, /15 agents, et bien d'autres/);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{PRE_AUDIT_BOOKING_EMBED\} url=\{PRE_AUDIT_BOOKING_URL\} title="Démo de La Centrale" slug="demo-centrale-cabinet-expertise-comptable"/);
  assert.match(page, /eyebrow="La fiche cabinet"/);
  const order = ['id="commencer"', 'id="fiche"', 'id="plateforme"', 'id="agents"', 'id="centrale"', 'id="creneaux"', 'id="prompts"', 'id="routines"', 'id="workflows"', 'id="brancher"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  const agents = page.slice(page.indexOf('id="agents"'), page.indexOf('id="centrale"'));
  assert.ok(agents.includes("<CentraleRappel />"));
  assert.ok((page.match(/<DemoButton \/>/g) ?? []).length >= 4);
});

test("Cabinet EC : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t.slice(0, 80));
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t.slice(0, 120));
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.doesNotMatch(page.replace("${r.metaTitle} — Althoce", ""), /—/);
});

test("Cabinet EC : capture avec formulaire, liste 35, lien cb1, séquence dédiée", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 50 ressources");
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 35);
  assert.equal(getLeadMagnet(r.slug)?.subsector, "EXPERTISE_COMPTABLE");
  assert.ok(getLeadMagnet(r.slug)!.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("cb1"),
    "/r/cabinet-expertise-comptable-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=cabinet_expertise_comptable_claude&utm_content=LI_EC_20261216_01"
  );
});
