import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REVISION as r, METHODE_CABINET, agentFile, agentHref, agentZip, packZip, skillByFile, skillFile, skillFiles } from "@/content/guides/revision-comptable";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";

function texts(): string[] {
  const c = r.connecteur;
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.ctaDemo, r.exemple.title, r.exemple.text,
    r.commencer.title, ...r.commencer.etapes.flatMap((e) => [e.title, e.text]),
    r.methode.title, r.methode.text, ...r.methode.steps, r.methode.contenu,
    c.eyebrow, c.title, c.intro, c.principal.title, c.principal.text, ...c.principal.points, c.principal.cta,
    ...c.cas.flatMap((x) => [x.title, x.text, ...("lien" in x && x.lien ? [x.lien.label] : [])]), c.compte.title, c.compte.text,
    r.agents.title, r.agents.intro, r.agents.pack.title, r.agents.pack.text, ...r.agents.install, r.agents.prerequisite,
    r.agents.connecteur.title, r.agents.connecteur.text, r.agents.connecteur.lien,
    ...r.groupes.map((g) => g.title), ...r.liste.flatMap((a) => [a.name, a.mission, a.skill.description]),
    r.demo.eyebrow, r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelEyebrow, r.demo.rappelTitle, r.demo.rappelText, ...r.demo.rappelPoints, r.demo.rappelNote,
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsTitle, r.promptsNote,
    ...r.routines.flatMap((x) => [x.title, x.quand, x.prompt, ...x.agents]), r.routinesTitle, ...r.routinesNote.steps, r.routinesNote.mensuel, r.routinesNote.prerequis,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [...s.agents, s.text])]), r.workflowsTitle, r.workflowsNote,
    ...r.before.flatMap((b) => [b.title, b.text]),
    ...r.liste.map((a) => skillFile(a.skill)),
  ];
}

const byName = (n: string) => r.liste.find((a) => a.name === n)!;

test("Révision : ce que promet le post (11 cycles, 12 agents, 30 ressources)", () => {
  assert.deepEqual(r.groupes.map((g) => g.title), ["Trésorerie, tiers et stocks", "Immobilisations et financement", "Social, fiscal et résultat", "Synthèse"]);
  assert.equal(r.liste.length, 12);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 12);
  // les trois groupes du post, dans l'ordre du post, puis la synthèse
  const groupe = (id: string) => r.liste.filter((a) => a.groupe === id).map((a) => a.name);
  assert.deepEqual(groupe("exploitation"), ["Trésorerie", "Clients", "Fournisseurs", "Stocks"]);
  assert.deepEqual(groupe("financement"), ["Immobilisations", "Emprunts", "Capitaux propres"]);
  assert.deepEqual(groupe("fiscal"), ["Social", "TVA", "Impôts et taxes", "Charges et produits"]);
  assert.deepEqual(groupe("synthese"), ["Synthèse"]);
  // les 5 agents cités dans le post, avec ce qu'il en dit
  assert.match(byName("Clients").mission, /créances douteuses.*factures à établir/);
  assert.match(byName("Fournisseurs").mission, /soldes anormaux.*factures non parvenues/);
  assert.match(byName("TVA").mission, /déclarations de TVA et la comptabilité/);
  assert.match(byName("Social").mission, /la paie et la comptabilité, congés payés compris/);
  assert.match(byName("Synthèse").mission, /points à justifier.*note pour l'expert-comptable/);
  assert.equal(r.prompts.length, 10);
  assert.equal(r.routines.length, 5);
  assert.equal(r.workflows.length, 3);
  // 12 agents + 10 prompts + 5 routines + 3 workflows = 30, comme le post
  assert.equal(r.liste.length + r.prompts.length + r.routines.length + r.workflows.length, 30);
  assert.deepEqual(r.stats.map(([n]) => n), ["11", "12", "30"]);
  // « un dossier en février, 9h : les 11 cycles sont passés, les écarts sont listés, la note de synthèse est prête »
  assert.match(r.exemple.title, /février, 9 h/);
  assert.match(r.exemple.text, /11 cycles sont passés.*écarts sont listés.*note de synthèse est prête/);
  const synthese = skillFile(byName("Synthèse").skill);
  for (const c of ["trésorerie", "clients", "fournisseurs", "stocks", "immobilisations", "emprunts", "capitaux propres", "social", "TVA", "impôts et taxes", "charges et produits"]) {
    assert.ok(synthese.includes(c), c);
  }
  // les routines et workflows n'appellent que des agents qui existent ; le workflow complet passe les 12
  const noms = new Set(r.liste.map((a) => a.name));
  for (const x of r.routines) for (const a of x.agents) assert.ok(noms.has(a), a);
  for (const w of r.workflows) for (const s of w.steps) for (const a of s.agents) assert.ok(noms.has(a), a);
  assert.equal(new Set(r.workflows[0].steps.flatMap((s) => s.agents)).size, 12);
  // les prompts couvrent chaque groupe
  for (const g of r.groupes) assert.ok(r.prompts.some((q) => q.groupe === g.id), g.id);
});

test("Révision : la méthode du cabinet, renseignée une seule fois (seuils, contrôles habituels, feuille de travail)", () => {
  for (const v of ["## Vos seuils", "Seuil de signification", "## Vos contrôles habituels, cycle par cycle", "## Votre feuille de travail", "## La note de synthèse", "## Qui valide quoi", "## La fiche du dossier"]) {
    assert.ok(METHODE_CABINET.includes(v), v);
  }
  for (const c of ["Trésorerie", "Clients", "Fournisseurs", "Stocks", "Immobilisations", "Emprunts", "Capitaux propres", "Social", "TVA", "Impôts et taxes", "Charges et produits"]) {
    assert.ok(METHODE_CABINET.includes(`- ${c} : [vos contrôles]`), c);
  }
  assert.match(r.methode.title, /renseignée une seule fois/);
  assert.equal(r.methode.href, `/g/${r.slug}/${r.methode.file}`);
  assert.ok(readFileSync(`app/g/${r.slug}/methode-cabinet.md/route.ts`, "utf8").includes("methode.contenu"));
  // chaque agent lit la méthode avant de commencer
  for (const a of r.liste) assert.match(skillFile(a.skill), /Lis la méthode du cabinet/, a.name);
});

test("Révision : les agents branchés sur le logiciel comptable, la balance et le grand livre N et N-1, le BOFiP et le BOSS", () => {
  const c = r.connecteur;
  assert.match(c.intro, /lisent la balance et le grand livre, et comparent avec l'année précédente/);
  assert.match(c.intro, /BOFiP et le BOSS/);
  assert.match(c.principal.text, /Quel que soit votre logiciel comptable/);
  assert.ok(c.principal.points.some((p) => /lecture seule/.test(p)));
  assert.ok(c.principal.points.some((p) => /même sans API/.test(p)));
  const sansConnecteur = c.cas.find((x) => /Sans connecteur/.test(x.title))!;
  assert.match(sansConnecteur.text, /balance et le grand livre de l'exercice et de l'exercice précédent \(Excel ou CSV\)/);
  const liens = c.cas.flatMap((x) => ("lien" in x && x.lien ? [x.lien.href] : []));
  assert.deepEqual(liens, ["/g/claude-sources-officielles"]);
  assert.match(c.compte.text, /Claude Team ou Enterprise, jamais un compte personnel/);
  for (const a of r.liste) {
    const f = skillFile(a.skill);
    assert.match(f, /la balance et le grand livre de l'exercice et de l'exercice précédent/, a.name);
    assert.match(f, /BOFiP, BOSS, Légifrance/, a.name);
    assert.match(f, /ne réponds jamais de mémoire/, a.name);
  }
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.ok(page.indexOf('id="connecteur"') > page.indexOf('id="brancher"'));
  assert.ok(page.includes('href="#connecteur"'));
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
  assert.ok(r.sources.some((x) => x.href.includes("7996868-is-my-data-used-for-model-training")));
});

test("Révision : les 12 agents sont des compétences Claude valides, avec leur livrable", () => {
  const names = new Set<string>();
  for (const a of r.liste) {
    const s = a.skill;
    assert.match(s.name, /^revision-[a-z0-9-]{1,55}$/, s.name);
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
    // les agents des cycles rendent une feuille de travail Excel, la synthèse une note Word
    assert.equal(modeles[0].type, a.name === "Synthèse" ? "docx" : "xlsx", a.name);
    // l'IA prépare, le cabinet valide ; rien n'est écrit dans le logiciel ni envoyé au client
    assert.match(file, /Tu prépares, le collaborateur justifie et l'expert-comptable valide/);
    assert.match(file, /Tu n'écris rien dans le logiciel comptable/);
    assert.match(file, /N'invente aucun montant/);
    const zip = agentZip(s);
    assert.equal(zip[0], 0x50); // « PK »
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/SKILL.md`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/scripts/livrable_althoce.py`)));
    assert.equal(agentHref(s), `/g/${r.slug}/agents/${s.name}.zip`);
    assert.equal(skillByFile(agentFile(s))?.name, s.name);
  }
  assert.equal(skillFiles().length, 12);
  // les routines et les workflows utilisent les compétences par leur nom exact, et toutes servent
  const appels = [...r.routines.map((x) => x.prompt), ...r.workflows.map((w) => w.prompt)].join(" ");
  for (const m of appels.matchAll(/compétence ([a-z0-9-]+)/g)) assert.ok(names.has(m[1]), m[1]);
  for (const n of names) assert.ok(appels.includes(n), n);
  // le dossier complet : les 12 agents, la méthode, les prompts, les routines, les workflows
  const pack = Buffer.from(packZip());
  assert.equal(pack[0], 0x50);
  for (const f of ["LISEZ-MOI.md", "methode-cabinet.md", "prompts.md", "routines.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`${r.slug}/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/${r.slug}.zip/route.ts`, "utf8").includes("packZip()"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
});

test("Révision : chaque modèle de livrable produit son fichier Excel ou Word", () => {
  const python = spawnSync("python3", ["-c", "import openpyxl, docx"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-revision-"));
  const script = join(dir, "livrable_althoce.py");
  writeFileSync(script, readFileSync("content/guides/livrables/livrable_althoce.py", "utf8"));
  for (const a of r.liste) {
    const modeles = [...skillFile(a.skill).matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
    modeles.forEach((m, i) => {
      const spec = join(dir, `${a.skill.name}-${i}.json`);
      writeFileSync(spec, JSON.stringify({ ...m, fichier: join(dir, `${a.skill.name}-${i}.${m.type}`) }));
      const out = execFileSync("python3", [script, spec], { encoding: "utf8" });
      assert.match(out, /Fichier créé/, a.skill.name);
    });
  }
});

test("Révision : règles vérifiées (routines, aucune valeur légale écrite en dur, aucun éditeur nommé)", () => {
  for (const x of r.routines) {
    assert.ok(["Chaque semaine", "Jours ouvrés"].includes(x.frequence), x.title);
    // une routine du mois tourne les jours ouvrés et s'arrête seule les autres jours
    if (/^Le (jour|lendemain)/.test(x.quand)) {
      assert.equal(x.frequence, "Jours ouvrés", x.title);
      assert.match(x.prompt, /^Si nous ne sommes pas le/, x.title);
    }
  }
  assert.equal(r.routines.filter((x) => /^Si nous ne sommes pas le/.test(x.prompt)).length, 1);
  assert.match(r.routinesNote.mensuel, /pas chaque mois/);
  assert.match(r.routinesNote.prerequis, /offre payante/);
  // aucun taux de TVA, d'impôt ni seuil légal écrit en dur dans les agents : ils lisent la source
  const agents = r.liste.map((a) => skillFile(a.skill)).join(" ").replaceAll("0.12 pour 12\u00a0%", "");
  assert.doesNotMatch(agents, /\d+(,\d+)?[ \u00a0]?%/);
  assert.match(skillFile(byName("TVA").skill), /Jamais de taux, de plafond ni de règle de déduction de mémoire/);
  assert.match(skillFile(byName("Impôts et taxes").skill), /Jamais de taux, de seuil ni de règle fiscale de mémoire/);
  assert.match(skillFile(byName("Emprunts").skill), /Jamais de taux d'intérêt ni de taux maximal de mémoire/);
  assert.match(skillFile(byName("Social").skill), /Ne recopie jamais un numéro de sécurité sociale/);
  // aucun éditeur de logiciel comptable nommé, ni jargon technique
  const tout = texts().join(" ");
  assert.doesNotMatch(tout, /\b(Silae|Sage|Cegid|ACD|Pennylane|Quadra|MyUnisoft|Agiris|Inqom|Tiime|Loop|Isuite)\b/i);
  assert.doesNotMatch(tout, /\bMCP\b/);
});

test("Révision : la démo du connecteur sur la page, avec l'agenda des connecteurs", () => {
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\} url=\{DEMO_CONNECTEURS_BOOKING_URL\} title="Démo du connecteur" slug="demo-connecteur-revision-comptable"/);
  const order = ['id="commencer"', 'id="methode"', 'id="brancher"', 'id="agents"', 'id="creneaux"', 'id="prompts"', 'id="routines"', 'id="workflows"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  assert.ok((page.match(/href="#creneaux"/g) ?? []).length >= 4);
  // « L'IA prépare, vous validez », comme le post
  assert.ok(r.demo.rappelPoints.some((p) => /^L'IA prépare, vous validez/.test(p)));
  assert.ok(r.before.some((b) => b.title === "L'IA prépare, vous validez"));
});

test("Révision : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t.slice(0, 80));
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t.slice(0, 120));
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.doesNotMatch(page.replace("${r.metaTitle} — Althoce", ""), /—/);
  assert.doesNotMatch(page, /\bFEC\b/);
});

test("Révision : capture avec formulaire, liste 38, lien rc1, séquence dédiée, démo du connecteur sur la page merci", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 30 ressources");
  assert.equal(getRessource(r.slug)?.merci?.agenda, "demo-connecteurs");
  assert.doesNotMatch(JSON.stringify(getRessource(r.slug)), /\bFEC\b|\bMCP\b|—/);
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 38);
  assert.equal(getLeadMagnet(r.slug)?.subsector, "EXPERTISE_COMPTABLE");
  assert.equal(getLeadMagnet(r.slug)?.sequence, "guide-revision-comptable-v1");
  assert.ok(getLeadMagnet(r.slug)!.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("rc1"),
    "/r/revision-comptable-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=revision_comptable_claude&utm_content=LI_EC_20261223_01"
  );
});
