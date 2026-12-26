import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONSEIL as r, OFFRE_CONSEIL, agentFile, agentHref, agentZip, modeleByFile, modeleFiles, modeleHref, packZip, skillByFile, skillFile, skillFiles } from "@/content/guides/missions-conseil";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";

function texts(): string[] {
  const c = r.connecteur;
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.ctaDemo, r.exemple.title, r.exemple.text,
    r.commencer.title, ...r.commencer.etapes.flatMap((e) => [e.title, e.text]),
    r.offre.title, r.offre.text, ...r.offre.steps, r.offre.contenu,
    c.eyebrow, c.title, c.intro, c.principal.title, c.principal.text, ...c.principal.points, c.principal.cta,
    ...c.cas.flatMap((x) => [x.title, x.text, ...("lien" in x && x.lien ? [x.lien.label] : [])]), c.compte.title, c.compte.text,
    r.agents.title, r.agents.intro, r.agents.pack.title, r.agents.pack.text, ...r.agents.install, r.agents.prerequisite,
    r.agents.connecteur.title, r.agents.connecteur.text, r.agents.connecteur.lien,
    ...r.groupes.flatMap((g) => [g.title, g.text]), ...r.liste.flatMap((a) => [a.name, a.mission, a.skill.description]),
    r.demo.eyebrow, r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelEyebrow, r.demo.rappelTitle, r.demo.rappelText, ...r.demo.rappelPoints, r.demo.rappelNote,
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsTitle, r.promptsNote,
    ...r.modeles.flatMap((m) => [m.title, m.quand, m.contenu, ...m.agents]), r.modelesTitle, r.modelesNote,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [...s.agents, s.text])]), r.workflowsTitle, r.workflowsNote,
    ...r.before.flatMap((b) => [b.title, b.text]),
    ...r.liste.map((a) => skillFile(a.skill)),
  ];
}

const byName = (n: string) => r.liste.find((a) => a.name === n)!;

test("Conseil : ce que promet le post (3 étapes, 10 agents, 25 ressources)", () => {
  assert.deepEqual(r.groupes.map((g) => g.title), ["Repérer", "Produire", "Vendre"]);
  assert.equal(r.liste.length, 10);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 10);
  // les 10 agents du post, dans l'ordre du post
  const groupe = (id: string) => r.liste.filter((a) => a.groupe === id).map((a) => a.name);
  assert.deepEqual(groupe("reperer"), ["Opportunités", "Aides"]);
  assert.deepEqual(groupe("produire"), ["Prévisionnel", "Tableau de bord", "Rémunération", "Financement", "Rentabilité", "Trésorerie"]);
  assert.deepEqual(groupe("vendre"), ["Rendez-vous", "Proposition"]);
  // ce que le post dit de chacun
  assert.match(byName("Opportunités").mission, /Lit les comptes de chaque client et liste les missions/);
  assert.match(byName("Aides").mission, /aides publiques/);
  assert.match(byName("Prévisionnel").mission, /prévisionnel sur 3 ans/);
  assert.match(byName("Tableau de bord").mission, /suivi mensuel du client/);
  assert.match(byName("Rémunération").mission, /Compare salaire et dividendes pour le dirigeant/);
  assert.match(byName("Financement").mission, /dossier de financement pour la banque/);
  assert.match(byName("Rentabilité").mission, /marge et le résultat par activité/);
  assert.match(byName("Trésorerie").mission, /plan de trésorerie/);
  assert.match(byName("Rendez-vous").mission, /synthèse du dossier et 3 recommandations/);
  assert.match(byName("Proposition").mission, /lettre de mission complémentaire/);
  assert.equal(r.prompts.length, 8);
  assert.equal(r.modeles.length, 4);
  assert.equal(r.workflows.length, 3);
  // 10 agents + 8 prompts + 4 modèles de propositions + 3 workflows = 25, comme le post
  assert.equal(r.liste.length + r.prompts.length + r.modeles.length + r.workflows.length, 25);
  assert.deepEqual(r.stats.map(([n]) => n), ["3", "10", "25"]);
  // l'exemple du post : un client appelle pour un prêt, le lendemain matin le dossier est prêt
  assert.match(r.exemple.title, /appelle pour un prêt/);
  assert.match(r.exemple.text, /lendemain matin, le dossier de financement est prêt.*vous facturez la mission/);
  // les workflows n'appellent que des agents qui existent, et les 10 servent ; le workflow du prêt suit l'exemple
  const noms = new Set(r.liste.map((a) => a.name));
  for (const w of r.workflows) for (const s of w.steps) for (const a of s.agents) assert.ok(noms.has(a), a);
  for (const m of r.modeles) for (const a of m.agents) assert.ok(noms.has(a), a);
  assert.equal(new Set(r.workflows.flatMap((w) => w.steps.flatMap((s) => s.agents))).size, 10);
  assert.deepEqual(r.workflows[1].steps.map((s) => s.agents[0]), ["Prévisionnel", "Aides", "Financement", "Proposition"]);
  // les prompts couvrent chaque étape
  for (const g of r.groupes) assert.ok(r.prompts.some((q) => q.groupe === g.id), g.id);
});

test("Conseil : l'offre de conseil du cabinet, renseignée une seule fois (missions, honoraires, signaux)", () => {
  for (const v of ["## Vos missions de conseil", "## Vos signaux", "## Votre façon de présenter", "## Qui valide quoi", "## La fiche du client"]) {
    assert.ok(OFFRE_CONSEIL.includes(v), v);
  }
  for (const m of ["Prévisionnel sur 3 ans", "Dossier de financement", "Recherche d'aides", "Tableau de bord mensuel", "Rémunération du dirigeant", "Rentabilité par activité", "Plan de trésorerie"]) {
    assert.ok(OFFRE_CONSEIL.includes(`- ${m} : [oui ou non]`), m);
  }
  assert.match(r.offre.title, /renseignée une seule fois/);
  assert.equal(r.offre.href, `/g/${r.slug}/${r.offre.file}`);
  assert.ok(readFileSync(`app/g/${r.slug}/offre-conseil.md/route.ts`, "utf8").includes("offre.contenu"));
  // chaque agent lit l'offre avant de commencer, et ne reprend que les honoraires du cabinet
  for (const a of r.liste) assert.match(skillFile(a.skill), /Lis l'offre de conseil du cabinet/, a.name);
  assert.match(skillFile(byName("Opportunités").skill), /n'invente aucun prix/);
  assert.match(skillFile(byName("Proposition").skill), /n'invente aucun prix/);
});

test("Conseil : les agents branchés sur le logiciel comptable, la balance et le grand livre N et N-1, le BOFiP et le BOSS", () => {
  const c = r.connecteur;
  assert.match(c.intro, /les vrais chiffres du dossier/);
  assert.match(c.intro, /lisent la balance et le grand livre, et comparent avec l'année précédente/);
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
  assert.ok(r.sources.some((x) => x.href.includes("LEGIARTI000046882378")));
});

test("Conseil : les 10 agents sont des compétences Claude valides, avec leur livrable", () => {
  const names = new Set<string>();
  for (const a of r.liste) {
    const s = a.skill;
    assert.match(s.name, /^conseil-[a-z0-9-]{1,55}$/, s.name);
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
    // les calculs en Excel, ce qui se présente au client en Word
    const word = ["Financement", "Rendez-vous", "Proposition"];
    assert.equal(modeles[0].type, word.includes(a.name) ? "docx" : "xlsx", a.name);
    // l'IA prépare, l'expert-comptable conseille ; rien n'est écrit dans le logiciel ni envoyé au client
    assert.match(file, /Tu prépares, l'expert-comptable conseille/);
    assert.match(file, /Tu n'écris rien dans le logiciel comptable et tu n'envoies rien au client/);
    assert.match(file, /N'invente aucun montant/);
    const zip = agentZip(s);
    assert.equal(zip[0], 0x50); // « PK »
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/SKILL.md`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/scripts/livrable_althoce.py`)));
    assert.equal(agentHref(s), `/g/${r.slug}/agents/${s.name}.zip`);
    assert.equal(skillByFile(agentFile(s))?.name, s.name);
  }
  assert.equal(skillFiles().length, 10);
  // les workflows utilisent les compétences par leur nom exact, et toutes servent
  const appels = r.workflows.map((w) => w.prompt).join(" ");
  for (const m of appels.matchAll(/compétence ([a-z0-9-]+)/g)) assert.ok(names.has(m[1]), m[1]);
  for (const n of names) assert.ok(appels.includes(n), n);
  // le dossier complet : les 10 agents, l'offre, les prompts, les 4 modèles, les workflows
  const pack = Buffer.from(packZip());
  assert.equal(pack[0], 0x50);
  for (const f of ["LISEZ-MOI.md", "offre-conseil.md", "prompts.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`), ...modeleFiles().map((f) => `modeles/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`${r.slug}/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/modeles/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/${r.slug}.zip/route.ts`, "utf8").includes("packZip()"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
});

test("Conseil : les 4 modèles de propositions, des lettres de mission complémentaires", () => {
  assert.deepEqual(modeleFiles().length, 4);
  for (const m of r.modeles) {
    assert.equal(modeleHref(m), `/g/${r.slug}/modeles/${m.file}`);
    assert.equal(modeleByFile(m.file)?.number, m.number);
    assert.match(m.file, /^\d{2}-[a-z0-9-]+\.md$/);
    for (const h of ["## Votre demande", "## Ce que nous ferons", "## Ce que vous nous transmettez", "## Ce que vous recevez", "## Calendrier", "## Honoraires", "## Le cadre de la mission", "## Bon pour accord"]) {
      assert.ok(m.contenu.includes(h), `${m.title} ${h}`);
    }
    // article 151 du décret du 30 mars 2012 : mission, droits et obligations, règles professionnelles de l'Ordre
    assert.match(m.contenu, /complète la lettre de mission du \[date/);
    assert.match(m.contenu, /règles professionnelles de l'Ordre des experts-comptables/);
    // aucun prix écrit : les honoraires restent à compléter par le cabinet
    assert.doesNotMatch(m.contenu.replace(/\[[^\]]*\]/g, ""), /\d[\d\u00a0 ]*\u00a0€/);
  }
  assert.match(skillFile(byName("Proposition").skill), /article 151 du décret n° 2012-432 du 30 mars 2012/);
});

test("Conseil : chaque modèle de livrable produit son fichier Excel ou Word", () => {
  const python = spawnSync("python3", ["-c", "import openpyxl, docx"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-conseil-"));
  const script = join(dir, "livrable_althoce.py");
  writeFileSync(script, readFileSync("content/guides/livrables/livrable_althoce.py", "utf8"));
  for (const a of r.liste) {
    const modeles = [...skillFile(a.skill).matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
    modeles.forEach((m, i) => {
      const spec = join(dir, `${a.skill.name}-${i}.json`);
      writeFileSync(spec, JSON.stringify({ ...m, pdf: false, fichier: join(dir, `${a.skill.name}-${i}.${m.type}`) }));
      const out = execFileSync("python3", [script, spec], { encoding: "utf8" });
      assert.match(out, /Fichier créé/, a.skill.name);
    });
  }
});

test("Conseil : règles vérifiées (aucune valeur légale écrite en dur, aucun éditeur nommé)", () => {
  // aucun taux d'impôt, de cotisation ni seuil légal écrit en dur dans les agents : ils lisent la source
  const agents = r.liste.map((a) => skillFile(a.skill)).join(" ").replaceAll("0.12 pour 12\u00a0%", "");
  assert.doesNotMatch(agents, /\d+(,\d+)?[ \u00a0]?%/);
  assert.match(skillFile(byName("Rémunération").skill), /Jamais de taux, de plafond ni de règle de cotisation ou d'impôt de mémoire/);
  assert.match(skillFile(byName("Rémunération").skill), /article 219/);
  assert.match(skillFile(byName("Rémunération").skill), /article 200 A/);
  assert.match(skillFile(byName("Rémunération").skill), /L\. 131-6 et L\. 136-3/);
  assert.match(skillFile(byName("Aides").skill), /Jamais de montant, de taux, de plafond ni de condition d'une aide de mémoire/);
  assert.match(skillFile(byName("Trésorerie").skill), /calendrier fiscal officiel/);
  assert.match(skillFile(byName("Financement").skill), /Tu ne promets jamais l'accord de la banque/);
  // aucun éditeur de logiciel comptable nommé, ni jargon technique
  const tout = texts().join(" ");
  assert.doesNotMatch(tout, /\b(Silae|Sage|Cegid|ACD|Pennylane|Quadra|MyUnisoft|Agiris|Inqom|Tiime|Loop|Isuite)\b/i);
  assert.doesNotMatch(tout, /\bMCP\b/);
});

test("Conseil : la démo du connecteur sur la page, avec l'agenda des connecteurs", () => {
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\} url=\{DEMO_CONNECTEURS_BOOKING_URL\} title="Démo du connecteur" slug="demo-connecteur-missions-conseil"/);
  const order = ['id="commencer"', 'id="offre"', 'id="brancher"', 'id="agents"', 'id="creneaux"', 'id="prompts"', 'id="modeles"', 'id="workflows"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  assert.ok((page.match(/href="#creneaux"/g) ?? []).length >= 4);
  // « L'IA prépare, l'expert-comptable conseille. Rien ne part sans votre relecture. », comme le post
  assert.ok(r.demo.rappelPoints.some((p) => /^L'IA prépare, l'expert-comptable conseille : rien ne part sans votre relecture$/.test(p.replace("\u00a0", " "))));
  assert.ok(r.before.some((b) => b.title === "L'IA prépare, l'expert-comptable conseille"));
});

test("Conseil : typographie française, pas de tiret long, jamais FEC", () => {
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

test("Conseil : capture avec formulaire, liste 39, lien mc1, séquence dédiée, démo du connecteur sur la page merci", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 25 ressources");
  assert.equal(getRessource(r.slug)?.merci?.agenda, "demo-connecteurs");
  assert.doesNotMatch(JSON.stringify(getRessource(r.slug)), /\bFEC\b|\bMCP\b|—/);
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 39);
  assert.equal(getLeadMagnet(r.slug)?.subsector, "EXPERTISE_COMPTABLE");
  assert.equal(getLeadMagnet(r.slug)?.sequence, "guide-missions-conseil-v1");
  assert.ok(getLeadMagnet(r.slug)!.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("mc1"),
    "/r/missions-conseil-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=missions_conseil_claude&utm_content=LI_EC_20261225_01"
  );
});
