import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  SERVICE_PAIE as r,
  FICHE_DOSSIER,
  METHODE_RGPD,
  agentFile,
  agentHref,
  agentZip,
  packZip,
  skillByFile,
  skillFile,
  skillFiles,
} from "@/content/guides/service-paie";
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
    r.rgpd.eyebrow, r.rgpd.title, r.rgpd.intro, r.rgpd.connecteur.title, r.rgpd.connecteur.text, ...r.rgpd.connecteur.points, r.rgpd.connecteur.cta, r.rgpd.etapesTitre,
    r.agents.connecteur.title, r.agents.connecteur.text, r.agents.connecteur.lien, r.rgpd.compte.title, r.rgpd.compte.text, ...r.rgpd.etapes.flatMap((e) => [e.title, e.text]), r.rgpd.note, r.rgpd.contenu,
    r.niveaux.eyebrow, r.niveaux.title, r.niveaux.intro, r.niveaux.note, ...r.niveaux.colonnes.flatMap((c) => [c.title, c.sousTitre, ...c.points]),
    r.agents.title, r.agents.intro, r.agents.pack.title, r.agents.pack.text, ...r.agents.install, r.agents.prerequisite,
    ...r.poles.map((p) => p.title), ...r.liste.flatMap((a) => [a.name, a.mission, a.skill?.description ?? "x"]),
    r.centrale.eyebrow, r.centrale.title, r.centrale.intro, r.centrale.question, ...r.centrale.points.flatMap((x) => [x.title, x.text]),
    r.centrale.surMesure, r.centrale.listeTitre, r.centrale.autres, r.centrale.lien.label, r.centrale.rappel.title, r.centrale.rappel.text,
    r.demo.eyebrow, r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelEyebrow, r.demo.rappelTitle, r.demo.rappelText, ...r.demo.rappelPoints, r.demo.rappelNote,
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsTitle, r.promptsNote,
    ...r.routines.flatMap((x) => [x.title, x.quand, x.prompt, ...x.agents]), r.routinesTitle, ...r.routinesNote.steps, r.routinesNote.mensuel, r.routinesNote.prerequis,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [s.agent, s.text])]), r.workflowsTitle, r.workflowsNote,
    r.brancher.title, r.brancher.intro, ...r.brancher.cas.flatMap((c) => [c.title, c.text]),
    ...r.before.flatMap((b) => [b.title, b.text]),
    r.fiche.contenu, ...installer.map((a) => skillFile(a.skill!)),
  ];
}

test("Service paie : ce que promet le post (5 pôles, 20 agents, 40 ressources)", () => {
  assert.equal(r.poles.length, 5);
  assert.deepEqual(r.poles.map((p) => p.title), ["Variables", "Bulletins", "Entrées et sorties", "Déclarations", "Questions des salariés"]);
  assert.equal(r.liste.length, 20);
  for (const p of r.poles) assert.equal(r.liste.filter((a) => a.pole === p.id).length, 4, p.id);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 20);
  assert.equal(new Set(r.liste.map((a) => a.name)).size, 20);
  // les 5 agents cités dans le post, avec leur mission, sont à installer
  const byName = (n: string) => r.liste.find((a) => a.name === n)!;
  assert.match(byName("Variables").mission, /Relance les clients.*primes, les heures et les absences/);
  assert.match(byName("Contrôle").mission, /mois précédent, au contrat et à la convention collective/);
  assert.match(byName("Embauche").mission, /contrat de travail et la déclaration d'embauche/);
  assert.match(byName("DSN").mission, /avant l'envoi.*anomalies/);
  assert.match(byName("Questions").mission, /pourquoi son net a changé/);
  for (const [n, pole] of [["Variables", "variables"], ["Contrôle", "bulletins"], ["Embauche", "mouvements"], ["DSN", "declarations"], ["Questions", "salaries"]]) {
    assert.equal(byName(n).mode, "installer", n);
    assert.equal(byName(n).pole, pole, n);
  }
  // même schéma que le Cabinet : les agents qui agissent dans les logiciels sont sur La Centrale
  assert.equal(installer.length, 10);
  assert.equal(centrale.length, 10);
  for (const p of r.poles) assert.equal(installer.filter((a) => a.pole === p.id).length, 2, p.id);
  for (const n of ["Saisie des variables", "Calcul", "Envoi des bulletins", "Dossier salarié", "Dépôt DSN"]) assert.equal(byName(n).mode, "centrale", n);
  assert.equal(r.prompts.length, 10);
  for (const p of r.poles) assert.equal(r.prompts.filter((q) => q.pole === p.id).length, 2, p.id);
  assert.equal(r.routines.length, 6);
  assert.equal(r.workflows.length, 4);
  // 20 agents + 10 prompts + 6 routines + 4 workflows = 40, comme le post
  assert.equal(r.liste.length + r.prompts.length + r.routines.length + r.workflows.length, 40);
  assert.deepEqual(r.stats.map(([n]) => n), ["5", "20", "40"]);
  // la fiche de chaque dossier du post : convention collective, temps de travail, primes habituelles
  for (const v of ["Convention collective :", "## Le temps de travail", "## Les primes habituelles", "## Le calendrier de la paie", "Ce que l'IA ne fait jamais seule"]) assert.ok(FICHE_DOSSIER.includes(v), v);
  // « le 25 du mois à 8h » : les bulletins contrôlés et la liste des écarts, dans la routine du 25
  const le25 = r.routines.find((x) => x.title.startsWith("La paie du 25"))!;
  assert.deepEqual(le25.agents, ["Contrôle", "Convention collective"]);
  assert.match(le25.prompt, /le 25 du mois par défaut.*controle-bulletins-paie.*convention-collective-salaires.*liste des écarts/);
  // les routines et workflows n'appellent que des agents qui existent
  const noms = new Set(r.liste.map((a) => a.name));
  for (const x of r.routines) for (const a of x.agents) assert.ok(noms.has(a), a);
  for (const w of r.workflows) for (const s of w.steps) {
    const a = r.liste.find((y) => y.name === s.agent);
    assert.ok(a, s.agent);
    assert.equal(a!.mode, s.mode, s.agent);
  }
});

test("Service paie : la méthode RGPD du post (compte professionnel, données masquées)", () => {
  assert.match(r.rgpd.compte.text, /Claude Team ou Enterprise, jamais un compte personnel/);
  assert.match(r.rgpd.compte.text, /ne servent pas à entraîner les modèles par défaut/);
  assert.deepEqual(r.rgpd.etapes.map((e) => e.title), ["Le matricule à la place du nom", "Seulement les colonnes utiles", "Jamais de données de santé", "Les noms, remis chez vous"]);
  assert.match(r.rgpd.note, /pseudonymisation/);
  // le connecteur sécurisé, quel que soit le logiciel, qui anonymise les données (consigne d'Espoir du 19/12), sans jargon
  assert.match(r.rgpd.connecteur.text, /Quel que soit votre logiciel de paie.*anonymise les données des salariés avant qu'elles n'arrivent à Claude/);
  assert.match(r.agents.connecteur.text, /anonymise les données des salariés/);
  assert.match(METHODE_RGPD, /## Le plus simple : le connecteur sécurisé/);
  assert.doesNotMatch(texts().join(" ") + METHODE_RGPD, /\bMCP\b/);
  const pageRgpd = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.ok(pageRgpd.indexOf('id="connecteur"') > pageRgpd.indexOf('id="rgpd"'));
  assert.ok(pageRgpd.includes('href="#connecteur"'));
  assert.ok(METHODE_RGPD.includes("## Le compte IA professionnel à utiliser"));
  assert.equal(r.rgpd.href, `/g/${r.slug}/${r.rgpd.file}`);
  assert.ok(readFileSync(`app/g/${r.slug}/methode-rgpd.md/route.ts`, "utf8").includes("rgpd.contenu"));
  // chaque agent désigne les salariés par leur matricule et n'écrit jamais de donnée de santé
  for (const a of installer) {
    const f = skillFile(a.skill!);
    assert.match(f, /Désigne les salariés par leur matricule/, a.name);
    assert.match(f, /le motif d'un arrêt de travail n'apparaît jamais/, a.name);
    assert.match(f, /jamais le nom d'un salarié/, a.name);
  }
  assert.ok(r.sources.some((x) => x.href.includes("7996868-is-my-data-used-for-model-training")));
});

test("Service paie : les 10 agents à installer sont des compétences Claude valides", () => {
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
    // l'IA prépare, le gestionnaire valide ; les textes officiels sont lus, jamais cités de mémoire
    assert.match(file, /Tu prépares, le gestionnaire de paie relit et valide/);
    assert.match(file, /N'invente aucun montant/);
    assert.match(file, /fiche du dossier/);
    assert.match(file, /BOSS, Légifrance, conventions collectives/);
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
  for (const f of ["LISEZ-MOI.md", "fiche-dossier-paie.md", "methode-rgpd.md", "prompts.md", "routines.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`${r.slug}/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/${r.slug}.zip/route.ts`, "utf8").includes("packZip()"));
  assert.ok(readFileSync(`app/g/${r.slug}/fiche-dossier-paie.md/route.ts`, "utf8").includes("fiche.contenu"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
  assert.equal(r.fiche.href, `/g/${r.slug}/${r.fiche.file}`);
});

test("Service paie : chaque modèle de livrable produit son fichier Excel ou Word", () => {
  const python = spawnSync("python3", ["-c", "import openpyxl, docx"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-paie-"));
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

test("Service paie : règles vérifiées (routines, aucune valeur légale écrite en dur, aucun éditeur nommé)", () => {
  for (const x of r.routines) {
    assert.ok(["Chaque semaine", "Jours ouvrés"].includes(x.frequence), x.title);
    // une routine du mois tourne les jours ouvrés et s'arrête seule les autres jours
    if (/^Le (jour|lendemain)/.test(x.quand)) {
      assert.equal(x.frequence, "Jours ouvrés", x.title);
      assert.match(x.prompt, /^Si nous ne sommes pas le/, x.title);
    }
  }
  assert.equal(r.routines.filter((x) => /^Si nous ne sommes pas le/.test(x.prompt)).length, 3);
  assert.match(r.routinesNote.mensuel, /pas chaque mois/);
  assert.match(r.routinesNote.prerequis, /offre payante/);
  // aucun taux, plafond, minimum ni délai légal écrit en dur : les agents lisent la source
  const tout = texts().join(" ");
  assert.doesNotMatch(tout, /\d+(,\d+)? ?% (du|de la) (plafond|SMIC)|SMIC (horaire|mensuel) (brut )?(de|à|est) \d/);
  assert.doesNotMatch(tout, /\d+ ?(jours|mois) de (carence|préavis|période d'essai)|1\/4 de mois|un quart de mois/);
  const controle = skillFile(r.liste.find((a) => a.name === "Contrôle")!.skill!);
  assert.match(controle, /Lis la valeur en vigueur dans la source pour le mois de paie/);
  assert.match(controle, /jamais par leur numéro de sécurité sociale/);
  assert.match(skillFile(r.liste.find((a) => a.name === "Convention collective")!.skill!), /Jamais de minimum ni de taux de mémoire/);
  assert.match(skillFile(r.liste.find((a) => a.name === "Embauche")!.skill!), /Jamais de durée, de délai ni de mention obligatoire de mémoire/);
  // aucun éditeur de logiciel de paie nommé (consigne d'Espoir après le retrait du post Silae)
  assert.doesNotMatch(tout, /\b(Silae|PayFit|Cegid|Sage|ADP|Nibelis|Lucca)\b/i);
  // le connecteur Sources officielles renvoie vers la ressource existante
  const liens = r.brancher.cas.flatMap((c) => ("lien" in c && c.lien ? [c.lien.href] : []));
  assert.deepEqual(liens, ["/g/claude-sources-officielles"]);
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
});

test("Service paie : La Centrale mise en avant, avec la démo sur la page", () => {
  assert.match(r.subtitle, /La Centrale, notre plateforme d'IA souveraine/);
  assert.match(r.centrale.points.find((x) => x.title === "Vos données restent chez vous")!.text, /France ou sur vos propres serveurs, avec des modèles open source par défaut/);
  assert.equal(r.centrale.lien.href, "https://althoce.com/ia-souveraine/");
  assert.match(r.niveaux.colonnes[1].sousTitre, /10 agents de ce guide, et bien d'autres/);
  assert.match(r.centrale.title, /10 agents, et bien d'autres/);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{PRE_AUDIT_BOOKING_EMBED\} url=\{PRE_AUDIT_BOOKING_URL\} title="Démo de La Centrale" slug="demo-centrale-service-paie"/);
  assert.match(page, /eyebrow="La fiche dossier"/);
  const order = ['id="commencer"', 'id="fiche"', 'id="rgpd"', 'id="plateforme"', 'id="agents"', 'id="centrale"', 'id="creneaux"', 'id="prompts"', 'id="routines"', 'id="workflows"', 'id="brancher"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  const agents = page.slice(page.indexOf('id="agents"'), page.indexOf('id="centrale"'));
  assert.ok(agents.includes("<CentraleRappel />"));
  assert.ok((page.match(/<DemoButton \/>/g) ?? []).length >= 4);
});

test("Service paie : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t.slice(0, 80));
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t.slice(0, 120));
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.doesNotMatch(page.replace("${r.metaTitle} — Althoce", ""), /—/);
});

test("Service paie : capture avec formulaire, liste 37, lien pa1, séquence dédiée ; Silae redirigé", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 40 ressources");
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 37);
  assert.equal(getLeadMagnet(r.slug)?.subsector, "EXPERTISE_COMPTABLE");
  assert.equal(getLeadMagnet(r.slug)?.sequence, "guide-service-paie-v1");
  assert.ok(getLeadMagnet(r.slug)!.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("pa1"),
    "/r/service-paie-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=service_paie_claude&utm_content=LI_EC_20261218_01"
  );
  assert.equal(
    shortLinkTarget("pa2"),
    "/r/service-paie-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=service_paie_claude&utm_content=LI_EC_20261229_01"
  );
  // l'ancienne ressource Silae : ses liens mènent au service paie, ses inscrits reçoivent le service paie
  assert.match(shortLinkTarget("sl1") ?? "", /^\/r\/service-paie-claude\?/);
  const silae = getRessource("claude-silae")!;
  assert.equal(silae.urlRessource, `/g/${r.slug}`);
  assert.doesNotMatch(JSON.stringify({ ...silae, slug: "" }), /Silae/i);
  assert.equal(getLeadMagnet("claude-silae")?.brevoListId, 36);
  const config = readFileSync("next.config.mjs", "utf8");
  for (const [de, vers] of [["/g/claude-silae", "/g/service-paie-claude"], ["/r/claude-silae", "/r/service-paie-claude"], ["/r/claude-silae/merci", "/r/service-paie-claude/merci"]]) {
    assert.ok(config.includes(`{ source: "${de}", destination: "${vers}", permanent: false }`), de);
  }
});
