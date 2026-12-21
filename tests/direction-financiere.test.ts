import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  DIRECTION_FINANCIERE as r,
  FICHE_ENTREPRISE,
  agentFile,
  agentHref,
  agentZip,
  packZip,
  skillByFile,
  skillFile,
  skillFiles,
} from "@/content/guides/direction-financiere";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";
import { LIVRABLE_ALTHOCE_PY } from "@/content/guides/livrables/livrable-althoce";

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
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsNote,
    ...r.routines.flatMap((x) => [x.title, x.quand, x.prompt, ...x.agents]), ...r.routinesNote.steps, r.routinesNote.mensuel, r.routinesNote.prerequis,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [s.agent, s.text])]), r.workflowsNote,
    r.brancher.title, r.brancher.intro, ...r.brancher.cas.flatMap((c) => [c.title, c.text]),
    ...r.before.flatMap((b) => [b.title, b.text]),
    r.fiche.contenu, ...installer.map((a) => skillFile(a.skill!)),
  ];
}

test("Direction financière : ce que promet le post (6 pôles, 24 agents, 50 ressources)", () => {
  assert.equal(r.poles.length, 6);
  assert.deepEqual(r.poles.map((p) => p.title), ["Clôture et comptabilité", "Trésorerie", "Budget et prévisions", "Reporting", "Relances et encaissements", "Contrôle et conformité"]);
  assert.equal(r.liste.length, 24);
  for (const p of r.poles) assert.equal(r.liste.filter((a) => a.pole === p.id).length, 4, p.id);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 24);
  // les agents cités dans le post, avec leur mission
  const byName = (n: string) => r.liste.find((a) => a.name === n)!;
  assert.match(byName("Rapprochement").mission, /écarts entre la banque et la compta/);
  assert.match(byName("Cash").mission, /prévision de trésorerie.*chaque lundi/);
  assert.match(byName("Relances").mission, /retards.*mails/);
  assert.match(byName("Écarts").mission, /écart au budget, ligne par ligne/);
  assert.match(byName("Reporting").mission, /1er du mois/);
  for (const n of ["Rapprochement", "Cash", "Relances", "Écarts", "Reporting"]) assert.equal(byName(n).mode, "installer", n);
  // consigne d'Espoir (10/12) : une dizaine d'agents partagés, les agents qui agissent dans les logiciels sur La Centrale
  assert.equal(installer.length, 10);
  assert.equal(centrale.length, 14);
  for (const n of ["Saisie", "Lettrage", "Paiements", "Recouvrement", "Encaissements", "TVA", "Notes de frais"]) assert.equal(byName(n).mode, "centrale", n);
  assert.equal(r.prompts.length, 12);
  for (const p of r.poles) assert.equal(r.prompts.filter((q) => q.pole === p.id).length, 2, p.id);
  assert.equal(r.routines.length, 8);
  assert.equal(r.workflows.length, 6);
  assert.deepEqual(r.workflows.map((w) => w.pole), r.poles.map((p) => p.id));
  // 24 agents + 12 prompts + 8 routines + 6 workflows = 50, comme le post et le visuel
  assert.equal(r.liste.length + r.prompts.length + r.routines.length + r.workflows.length, 50);
  assert.deepEqual(r.stats.map(([n]) => n), ["6", "24", "50"]);
  // la fiche entreprise du post : activité, plan de comptes, seuils d'alerte, clients clés
  for (const v of ["Activité", "Le plan de comptes", "Les seuils d'alerte", "Les clients et fournisseurs clés"]) assert.ok(FICHE_ENTREPRISE.includes(v), v);
  // les routines et workflows n'appellent que des agents qui existent
  const noms = new Set(r.liste.map((a) => a.name));
  for (const x of r.routines) for (const a of x.agents) assert.ok(noms.has(a), a);
  for (const w of r.workflows) for (const s of w.steps) {
    const a = r.liste.find((y) => y.name === s.agent);
    assert.ok(a, s.agent);
    assert.equal(a!.mode, s.mode, s.agent);
  }
});

test("Direction financière : les 10 agents à installer sont des compétences Claude valides", () => {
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
    // le livrable : un fichier propre mis en forme par le script joint, pas un tableau brut (Espoir, 10/12)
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
    assert.match(file, /Tu n'écris rien dans la comptabilité, tu n'envoies rien et tu ne paies rien/);
    assert.match(file, /N'invente aucun montant/);
    assert.match(file, /fiche entreprise/);
    const zip = agentZip(s);
    assert.equal(zip[0], 0x50); // « PK »
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/SKILL.md`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/scripts/livrable_althoce.py`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from("Préparé avec l'agent ")));
    assert.equal(agentHref(s), `/g/${r.slug}/agents/${s.name}.zip`);
    assert.equal(skillByFile(agentFile(s))?.name, s.name);
  }
  assert.equal(skillFiles().length, 10);
  for (const a of centrale) assert.equal(a.skill, undefined, a.name);
  // les routines utilisent les compétences par leur nom exact
  const routines = r.routines.map((x) => x.prompt).join(" ");
  for (const n of ["prevision-tresorerie", "reporting-mensuel", "ecarts-budget", "relances-clients", "rapprochement-bancaire", "echeances-fiscales-sociales", "revision-avant-cloture", "synthese-direction"]) {
    assert.ok(names.has(n), n);
    assert.ok(routines.includes(n), n);
  }
  // le dossier complet : les 10 agents, la fiche, les prompts, les routines, les workflows
  const pack = Buffer.from(packZip());
  assert.equal(pack[0], 0x50);
  for (const f of ["LISEZ-MOI.md", "fiche-entreprise.md", "prompts.md", "routines.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`direction-financiere-claude/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/direction-financiere-claude.zip/route.ts`, "utf8").includes("packZip()"));
  assert.ok(readFileSync(`app/g/${r.slug}/fiche-entreprise.md/route.ts`, "utf8").includes("fiche.contenu"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
  assert.equal(r.fiche.href, `/g/${r.slug}/${r.fiche.file}`);
});

test("Direction financière : le script des livrables (Excel, Word, signature Althoce discrète)", () => {
  // le module embarqué est la copie exacte du script Python (node scripts/livrables/generer.mjs)
  assert.equal(LIVRABLE_ALTHOCE_PY, readFileSync("content/guides/livrables/livrable_althoce.py", "utf8"));
  assert.match(LIVRABLE_ALTHOCE_PY, /Préparé avec l'agent " \+ agent/);
  assert.match(LIVRABLE_ALTHOCE_PY, /althoce\.com/);
  assert.doesNotMatch(LIVRABLE_ALTHOCE_PY, /—/);
  const python = spawnSync("python3", ["--version"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-"));
  const script = join(dir, "livrable_althoce.py");
  writeFileSync(script, LIVRABLE_ALTHOCE_PY);
  execFileSync("python3", ["-m", "py_compile", script]);
  // avec openpyxl et python-docx, chaque modèle de JSON des 10 agents produit son fichier
  if (spawnSync("python3", ["-c", "import openpyxl, docx"]).status !== 0) return;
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

test("Direction financière : règles vérifiées le 10/12/2026 (routines, relances)", () => {
  // Claude ne propose pas de fréquence mensuelle : les routines du mois tournent les jours ouvrés et s'arrêtent seules
  for (const x of r.routines) {
    assert.ok(["Chaque semaine", "Jours ouvrés"].includes(x.frequence), x.title);
    if (x.frequence === "Jours ouvrés") assert.match(x.prompt, /^Si nous ne sommes pas le premier jour ouvré/, x.title);
  }
  assert.match(r.routinesNote.mensuel, /pas chaque mois/);
  assert.match(r.routinesNote.prerequis, /offre payante/);
  // relances : indemnité de 40 € (D441-5), aucun délai légal cité (L441-10 remplacé au 1er janvier 2027)
  const relances = skillFile(r.liste.find((a) => a.name === "Relances")!.skill!);
  assert.match(relances, /40 €, article D441-5 du Code de commerce/);
  assert.match(relances, /L441-10 du Code de commerce est remplacée au 1er janvier 2027/);
  // (les tranches de retard « plus de 60 jours » restent : ce ne sont pas des délais légaux)
  assert.doesNotMatch(texts().join(" "), /45 jours fin de mois|60 jours (après|à compter de) la date d'émission/);
  assert.ok(r.sources.some((s) => s.href.endsWith("LEGIARTI000043197457")));
  // échéances : jamais de date de mémoire
  assert.match(skillFile(r.liste.find((a) => a.name === "Échéances")!.skill!), /Jamais de date de mémoire/);
});

test("Direction financière : La Centrale mise en avant, avec la démo sur la page (Espoir, 10/12)", () => {
  assert.match(r.subtitle, /La Centrale, notre plateforme d'IA souveraine/);
  assert.match(r.centrale.points.find((x) => x.title === "Vos données restent chez vous")!.text, /France ou sur vos propres serveurs, avec des modèles open source par défaut/);
  assert.match(r.centrale.question, /hébergement/);
  assert.equal(r.centrale.lien.href, "https://althoce.com/ia-souveraine/");
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{PRE_AUDIT_BOOKING_EMBED\} url=\{PRE_AUDIT_BOOKING_URL\} title="Démo de La Centrale"/);
  // ordre : commencer, fiche, agents, La Centrale et son agenda, prompts, routines, workflows, logiciel, avant, rappel
  const order = ['id="commencer"', 'id="fiche"', 'id="plateforme"', 'id="agents"', 'id="centrale"', 'id="creneaux"', 'id="prompts"', 'id="routines"', 'id="workflows"', 'id="brancher"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  // le rappel La Centrale est posé là où les agents sont donnés
  const agents = page.slice(page.indexOf('id="agents"'), page.indexOf('id="centrale"'));
  assert.ok(agents.includes("<CentraleRappel />"));
  assert.match(page, /function CentraleRappel\(\)[\s\S]*?<DemoButton \/>/);
  assert.ok((page.match(/<DemoButton \/>/g) ?? []).length >= 4);
  // pitch avant les agents, « et bien d'autres », plus besoin de passer par Claude, pitch final (Espoir, 10/12 au soir)
  const plateforme = page.slice(page.indexOf('id="plateforme"'), page.indexOf('id="agents"'));
  assert.ok(plateforme.includes("<DemoButton />"));
  assert.match(r.niveaux.title, /Dans Claude, vos agents préparent\. Sur La Centrale, ils agissent\./);
  assert.match(r.niveaux.intro, /La Centrale, la solution agentique d'Althoce/);
  assert.match(r.niveaux.intro, /vos chiffres ne sont pas confiés à Claude/);
  assert.match(r.niveaux.colonnes[1].sousTitre, /14 agents de ce guide, et bien d'autres/);
  assert.match(r.centrale.title, /et bien d'autres/);
  assert.equal(r.centrale.autres, "Et bien d'autres");
  for (const t of [r.niveaux.colonnes[1].points.join(" "), r.centrale.points[0].title, r.demo.rappelText]) assert.match(t, /(Plus besoin de passer par Claude|sans passer par Claude)/);
  const rappel = page.slice(page.indexOf('id="rappel"'));
  assert.ok(rappel.includes("r.demo.rappelPoints") && rappel.includes('href="#creneaux"'));
});

test("Direction financière : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t.slice(0, 80));
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t.slice(0, 120));
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
});

test("Direction financière : capture avec formulaire, liste 33, lien df1, séquence dédiée", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 50 ressources");
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 33);
  assert.equal(getLeadMagnet(r.slug)?.subsector, "DAF_FINANCE");
  assert.ok(getLeadMagnet(r.slug)!.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("df1"),
    "/r/direction-financiere-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=direction_financiere_claude&utm_content=LI_FIN_20261210_01"
  );
  assert.equal(
    shortLinkTarget("df2"),
    "/r/direction-financiere-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=direction_financiere_claude&utm_content=LI_FIN_20261221_01"
  );
});
