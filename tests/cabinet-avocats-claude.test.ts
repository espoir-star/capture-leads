import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  CABINET_AVOCATS as r,
  FICHE_CABINET,
  METHODE_SECRET,
  agentFile,
  agentHref,
  agentZip,
  packZip,
  skillByFile,
  skillFile,
  skillFiles,
} from "@/content/guides/cabinet-avocats";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";

const installer = r.liste.filter((a) => a.mode === "installer");
const centrale = r.liste.filter((a) => a.mode === "centrale");
const byName = (n: string) => r.liste.find((a) => a.name === n)!;

function texts(): string[] {
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.ctaDemo, r.exemple.title, r.exemple.text,
    r.commencer.title, ...r.commencer.etapes.flatMap((e) => [e.title, e.text]),
    r.fiche.title, r.fiche.text, ...r.fiche.steps, r.fiche.contenu,
    r.officielles.eyebrow, r.officielles.title, r.officielles.intro, ...r.officielles.regles.flatMap((x) => [x.title, x.text]),
    r.officielles.connecteur.title, r.officielles.connecteur.text, ...r.officielles.connecteur.points, r.officielles.connecteur.cta,
    r.secret.eyebrow, r.secret.title, r.secret.intro, r.secret.article.label, r.secret.connecteur.title, r.secret.connecteur.text, ...r.secret.connecteur.points, r.secret.connecteur.cta,
    r.secret.compte.title, r.secret.compte.text, r.secret.etapesTitre, ...r.secret.etapes.flatMap((e) => [e.title, e.text]), r.secret.jamaisTitre, ...r.secret.jamais, r.secret.note, r.secret.contenu,
    r.niveaux.eyebrow, r.niveaux.title, r.niveaux.intro, r.niveaux.note, ...r.niveaux.colonnes.flatMap((c) => [c.title, c.sousTitre, ...c.points]),
    r.agents.title, r.agents.intro, r.agents.pack.title, r.agents.pack.text, ...r.agents.install, r.agents.prerequisite,
    r.agents.connecteur.title, r.agents.connecteur.text, r.agents.connecteur.lien,
    ...r.poles.map((p) => p.title), ...r.liste.flatMap((a) => [a.name, a.mission, a.skill?.description ?? "x"]),
    r.centrale.eyebrow, r.centrale.title, r.centrale.intro, r.centrale.question, ...r.centrale.points.flatMap((x) => [x.title, x.text]),
    r.centrale.surMesure, r.centrale.listeTitre, r.centrale.lien.label, r.centrale.rappel.title, r.centrale.rappel.text,
    r.demo.eyebrow, r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelEyebrow, r.demo.rappelTitle, r.demo.rappelText, ...r.demo.rappelPoints, r.demo.rappelNote,
    ...r.prompts.flatMap((p) => [p.title, p.prompt]), r.promptsTitle, r.promptsNote,
    ...r.routines.flatMap((x) => [x.title, x.quand, x.prompt, ...x.agents]), r.routinesTitle, ...r.routinesNote.steps, r.routinesNote.prerequis,
    ...r.workflows.flatMap((w) => [w.title, w.prompt, ...w.steps.flatMap((s) => [s.agent, s.text])]), r.workflowsTitle, r.workflowsNote,
    r.brancher.title, r.brancher.intro, r.brancher.note, ...r.brancher.cas.flatMap((c) => [c.title, c.text, ...("lien" in c && c.lien ? [c.lien.label] : [])]),
    ...r.before.flatMap((b) => [b.title, b.text]),
    ...r.sources.map((s) => s.label),
    ...installer.map((a) => skillFile(a.skill!)),
  ];
}

/** Textes de la capture, de la page merci et des fichiers du dossier complet */
function textsCapture(): string[] {
  const c = getRessource(r.slug)!;
  const t = [c.titre, c.sousTitre, c.resourceCard?.titre, c.resourceCard?.description, c.resourceCard?.meta, ...(c.pills ?? []), c.cta, c.merci?.titre, c.merci?.ctaTitre, c.merci?.ctaTexte];
  assert.ok(t.every((x) => typeof x === "string" && x.length > 0));
  return t as string[];
}

test("Cabinet d'avocats : ce que promet le post (5 pôles, 20 agents, 40 ressources)", () => {
  assert.equal(r.poles.length, 5);
  assert.deepEqual(r.poles.map((p) => p.title), ["Recherche juridique", "Contrats", "Contentieux", "Conseil et veille", "Relation client"]);
  assert.equal(r.liste.length, 20);
  for (const p of r.poles) assert.equal(r.liste.filter((a) => a.pole === p.id).length, 4, p.id);
  assert.equal(new Set(r.liste.map((a) => a.id)).size, 20);
  assert.equal(new Set(r.liste.map((a) => a.name)).size, 20);
  // les 5 agents cités dans le post, avec la mission que le post leur donne, sont à installer
  assert.match(byName("Jurisprudence").mission, /^Cherche les décisions utiles et donne, pour chacune, la référence et le lien Légifrance\.$/);
  assert.match(byName("Contrats").mission, /^Relève les clauses à risque et propose une autre rédaction\.$/);
  assert.match(byName("Chronologie").mission, /^Classe les pièces et reconstitue la chronologie des faits\.$/);
  assert.match(byName("Conclusions").mission, /^Prépare un premier jet structuré de conclusions à partir de vos notes\.$/);
  assert.match(byName("Veille").mission, /^Résume chaque lundi les textes et décisions qui touchent vos dossiers\.$/);
  for (const [n, pole] of [["Jurisprudence", "recherche"], ["Contrats", "contrats"], ["Chronologie", "contentieux"], ["Conclusions", "contentieux"], ["Veille", "conseil"]]) {
    assert.equal(byName(n).mode, "installer", n);
    assert.equal(byName(n).pole, pole, n);
  }
  // même schéma que le service paie : 2 agents à installer et 2 sur La Centrale par pôle
  assert.equal(installer.length, 10);
  assert.equal(centrale.length, 10);
  for (const p of r.poles) assert.equal(installer.filter((a) => a.pole === p.id).length, 2, p.id);
  for (const n of ["Bordereau", "Délais", "Conflits d'intérêts", "Boîte du cabinet", "Échéances contractuelles"]) assert.equal(byName(n).mode, "centrale", n);
  // 20 agents + 12 prompts + 5 routines + 3 workflows = 40, comme le post
  assert.equal(r.prompts.length, 12);
  assert.equal(r.routines.length, 5);
  assert.equal(r.workflows.length, 3);
  assert.equal(r.liste.length + r.prompts.length + r.routines.length + r.workflows.length, 40);
  assert.deepEqual(r.stats.map(([n]) => n), ["5", "20", "40"]);
  for (const p of r.poles) assert.ok(r.prompts.some((q) => q.pole === p.id), p.id);
  // la fiche du cabinet, remplie une seule fois : domaines, modèles d'actes, style de rédaction
  for (const v of ["## Les domaines d'intervention", "## Les juridictions habituelles", "## Les modèles d'actes", "## Le style de rédaction", "## Qui relit et signe quoi", "Ce que l'IA ne fait jamais seule"]) assert.ok(FICHE_CABINET.includes(v), v);
  // « un nouveau dossier, lundi 9h » : pièces classées, chronologie, décisions utiles, puis la stratégie
  const lundi = r.workflows.find((w) => w.title === "Un nouveau dossier, lundi 9\u00a0h")!;
  assert.ok(lundi);
  assert.deepEqual(lundi.steps.map((s) => s.agent), ["Conflits d'intérêts", "Chronologie", "Textes", "Jurisprudence"]);
  assert.match(lundi.prompt, /chronologie-pieces-faits[\s\S]*recherche-jurisprudence[\s\S]*Ne tranche pas la stratégie/);
  assert.match(r.exemple.text, /Les pièces sont classées, la chronologie est faite, les décisions utiles sont listées/);
  // « la veille du lundi » : une routine chaque lundi, sur les dossiers en cours
  const veille = r.routines.find((x) => x.agents.includes("Veille"))!;
  assert.match(veille.quand, /^Chaque lundi/);
  assert.equal(veille.frequence, "Chaque semaine");
  assert.match(veille.prompt, /veille-juridique-lundi.*dossiers en cours/);
  // les routines et workflows n'appellent que des agents qui existent
  const noms = new Set(r.liste.map((a) => a.name));
  for (const x of r.routines) for (const a of x.agents) assert.ok(noms.has(a), a);
  for (const w of r.workflows) for (const s of w.steps) {
    const a = r.liste.find((y) => y.name === s.agent);
    assert.ok(a, s.agent);
    assert.equal(a!.mode, s.mode, s.agent);
  }
});

test("Cabinet d'avocats : les sources officielles, chaque décision avec son lien", () => {
  assert.match(r.officielles.intro, /codes, le Journal officiel et la jurisprudence de la Cour de cassation et du Conseil d'État/);
  assert.match(r.officielles.intro, /Chaque décision citée vient avec son lien/);
  for (const a of installer) {
    const f = skillFile(a.skill!);
    assert.match(f, /legifrance\.gouv\.fr \(codes, Journal officiel, jurisprudence judiciaire dont la Cour de cassation, jurisprudence administrative dont le Conseil d'État\)/, a.name);
    assert.match(f, /Ne réponds jamais de mémoire/, a.name);
    assert.match(f, /n'invente ni référence, ni numéro de pourvoi, ni date/, a.name);
    assert.match(f, /liste ce que l'avocat doit vérifier/, a.name);
    assert.match(f, /N'invente aucun fait, aucune référence, aucune date/, a.name);
    assert.match(f, /la date à laquelle tu as lu les sources/, a.name);
  }
  // le connecteur Sources officielles s'installe sur rendez-vous et renvoie vers sa ressource
  assert.match(r.officielles.connecteur.points.join(" "), /Installé sur rendez-vous/);
  const liens = r.brancher.cas.flatMap((c) => ("lien" in c && c.lien ? [c.lien.href] : []));
  assert.deepEqual(liens, ["/g/claude-sources-officielles"]);
  // aucune référence juridique écrite en dur dans les agents : ni article, ni numéro de pourvoi, ni décision
  const agents = installer.map((a) => skillFile(a.skill!)).join("\n");
  assert.doesNotMatch(agents, /\barticles? (L\.|R\.|D\.)?\s?\d|\b\d{2}-\d{2}\.\d{3}\b|n°\s?\d{2}-\d/);
  assert.doesNotMatch(agents, /\b(Cass\.|CE,|Civ\.|Com\.|Soc\.)/);
});

test("Cabinet d'avocats : la méthode pour le secret professionnel (compte professionnel, données masquées)", () => {
  assert.equal(
    r.secret.compte.text,
    "Claude Team ou Enterprise, jamais un compte personnel. Sur ces offres, vos conversations ne servent pas à entraîner les modèles par défaut, et l'addendum de traitement des données d'Anthropic s'applique. Ou La Centrale, hébergée en France ou sur vos propres serveurs."
  );
  // un seul texte cité : l'article 66-5 de la loi du 31 décembre 1971, avec son lien Légifrance
  assert.match(r.secret.intro, /article 66-5 de la loi n°\u00a071-1130 du 31\u00a0décembre 1971/);
  assert.equal(r.secret.article.href, "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000023780802");
  assert.ok(METHODE_SECRET.includes(r.secret.article.href));
  assert.doesNotMatch(texts().join(" ") + METHODE_SECRET, /\bRGPD\b|\bCNIL\b|Conseil national des barreaux|\bCNB\b|règlement intérieur national|\bRIN\b/);
  assert.deepEqual(r.secret.etapes.map((e) => e.title), ["Un code à la place de chaque nom", "Les adresses et les numéros retirés", "Un code pour chaque dossier", "Les noms, remis au cabinet"]);
  assert.ok(r.secret.jamais.some((x) => /santé/.test(x)));
  assert.ok(r.secret.jamais.some((x) => /mots de passe/.test(x)));
  // le connecteur sécurisé qui masque les données des clients, comme celui du service paie
  assert.match(r.secret.connecteur.text, /Quels que soient votre logiciel de gestion du cabinet et votre GED.*masque les données des clients avant qu'elles n'arrivent à Claude/);
  assert.match(r.agents.connecteur.text, /données des clients sont masquées avant d'arriver à Claude/);
  assert.match(METHODE_SECRET, /## Le plus simple : le connecteur sécurisé/);
  assert.match(METHODE_SECRET, /## Le compte IA à utiliser/);
  assert.doesNotMatch(texts().join(" ") + METHODE_SECRET, /\bMCP\b/);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.ok(page.indexOf('id="connecteur"') > page.indexOf('id="secret"'));
  assert.equal(r.secret.href, `/g/${r.slug}/${r.secret.file}`);
  assert.ok(readFileSync(`app/g/${r.slug}/methode-secret-professionnel.md/route.ts`, "utf8").includes("secret.contenu"));
  // chaque agent travaille sur des codes, jamais sur le nom d'un client
  for (const a of installer) {
    const f = skillFile(a.skill!);
    assert.match(f, /Identifie le dossier par son code, jamais par le nom du client/, a.name);
    assert.match(f, /Ne cherche jamais à retrouver une identité masquée/, a.name);
    assert.match(f, /jamais le nom d'un client ni d'une partie/, a.name);
  }
  assert.ok(r.sources.some((x) => x.href.includes("7996868-is-my-data-used-for-model-training")));
  assert.ok(r.sources.some((x) => x.href.includes("LEGIARTI000023780802")));
});

test("Cabinet d'avocats : les 10 agents à installer sont des compétences Claude valides", () => {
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
    assert.match(file, /fiche du cabinet/);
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
    // l'IA prépare, l'avocat décide et signe ; rien ne part sans sa relecture
    assert.match(file, /Tu prépares, l'avocat décide et signe\. Rien ne part au client, à l'adversaire ou à la juridiction sans sa relecture/);
    assert.match(file, /tu ne déposes rien, tu n'envoies rien et tu ne donnes pas de conseil définitif/);
    const zip = agentZip(s);
    assert.equal(zip[0], 0x50); // « PK »
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/SKILL.md`)));
    assert.ok(Buffer.from(zip).includes(Buffer.from(`${s.name}/scripts/livrable_althoce.py`)));
    assert.equal(agentHref(s), `/g/${r.slug}/agents/${s.name}.zip`);
    assert.equal(skillByFile(agentFile(s))?.name, s.name);
  }
  assert.equal(skillFiles().length, 10);
  for (const a of centrale) assert.equal(a.skill, undefined, a.name);
  // l'agent Ouverture de dossier ne fait pas la recherche de conflits sur des codes et ne fixe aucun honoraire
  const ouverture = skillFile(byName("Ouverture de dossier").skill!);
  assert.match(ouverture, /La recherche de conflits d'intérêts se fait dans le logiciel du cabinet, sur les vrais noms des parties\s:\stu ne la fais pas sur des codes/);
  assert.match(ouverture, /Tu ne confirmes jamais au client que le dossier est accepté/);
  assert.match(ouverture, /Aucun montant d'honoraires/);
  // les routines et les workflows utilisent les compétences par leur nom exact, et toutes servent
  const appels = [...r.routines.map((x) => x.prompt), ...r.workflows.map((w) => w.prompt)].join(" ");
  for (const m of appels.matchAll(/compétence ([a-z0-9-]+)/g)) assert.ok(names.has(m[1]), m[1]);
  for (const n of names) assert.ok(appels.includes(n), n);
  // le dossier complet : les 10 agents, la fiche, la méthode, les prompts, les routines, les workflows
  const pack = Buffer.from(packZip());
  assert.equal(pack[0], 0x50);
  for (const f of ["LISEZ-MOI.md", "fiche-cabinet.md", "methode-secret-professionnel.md", "prompts.md", "routines.md", "workflows.md", ...skillFiles().map((f) => `agents/${f}`)]) {
    assert.ok(pack.includes(Buffer.from(`${r.slug}/${f}`)), f);
  }
  assert.ok(readFileSync(`app/g/${r.slug}/agents/[fichier]/route.ts`, "utf8").includes("generateStaticParams"));
  assert.ok(readFileSync(`app/g/${r.slug}/${r.slug}.zip/route.ts`, "utf8").includes("packZip()"));
  assert.ok(readFileSync(`app/g/${r.slug}/fiche-cabinet.md/route.ts`, "utf8").includes("fiche.contenu"));
  assert.equal(r.agents.pack.href, `/g/${r.slug}/${r.agents.pack.file}`);
  assert.equal(r.fiche.href, `/g/${r.slug}/${r.fiche.file}`);
});

test("Cabinet d'avocats : chaque modèle de livrable produit son fichier Excel ou Word", () => {
  const python = spawnSync("python3", ["-c", "import openpyxl, docx"]);
  if (python.status !== 0) return;
  const dir = mkdtempSync(join(tmpdir(), "livrable-avocats-"));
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

test("Cabinet d'avocats : routines, aucun prix, aucun éditeur de logiciel juridique nommé", () => {
  for (const x of r.routines) {
    assert.ok(["Chaque semaine", "Jours ouvrés"].includes(x.frequence), x.title);
    if (/jour ouvré/.test(x.quand)) assert.equal(x.frequence, "Jours ouvrés", x.title);
    else assert.equal(x.frequence, "Chaque semaine", x.title);
    // les routines préparent seulement : elles n'envoient et ne déposent rien
    assert.match(x.prompt, /n'envoie|N'envoie|Ne réponds à personne|Ne dépose rien|Rien d'autre/, x.title);
  }
  assert.match(r.routinesNote.prerequis, /offre payante/);
  assert.match(r.routinesNote.prerequis, /même ordinateur en veille/);
  const tout = [...texts(), ...textsCapture()].join(" ");
  // aucun prix, aucun délai de procédure écrit de mémoire
  assert.doesNotMatch(tout, /\d+\s?(€|euros)|\bHT\b|\bTTC\b/);
  assert.doesNotMatch(tout, /\d+\s?(jours|mois) (pour|à compter)/);
  // aucun éditeur de logiciel juridique nommé
  assert.doesNotMatch(tout, /\b(Secib|Kleos|Jarvis|Lexbase|Dalloz|Doctrine|LexisNexis|Lexis|Predictice|Case Law Analytics|Septeo|Diapaz|Lefebvre|Navis|Harvey)\b/i);
  // La Centrale : seulement les faits admis
  assert.doesNotMatch(tout, /et bien d'autres|plus besoin de passer par Claude/i);
  assert.ok(r.sources.every((s) => s.href.startsWith("https://")));
});

test("Cabinet d'avocats : La Centrale mise en avant, avec la démo sur la page", () => {
  assert.match(r.subtitle, /La Centrale, notre plateforme d'agents IA souveraine/);
  assert.match(r.centrale.points.find((x) => x.title === "Vos dossiers restent chez vous")!.text, /France ou sur vos propres serveurs, avec des modèles open source par défaut/);
  assert.match(r.centrale.points.find((x) => x.title === "Vous donnez les accès")!.text, /agent par agent.*Chaque action est tracée/);
  assert.match(r.centrale.points.find((x) => x.title === "Branchée sur vos outils")!.text, /n'ont pas d'API/);
  assert.match(r.centrale.surMesure, /La démo de 30\u00a0minutes est offerte/);
  assert.equal(r.centrale.lien.href, "https://althoce.com/ia-souveraine/");
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{PRE_AUDIT_BOOKING_EMBED\} url=\{PRE_AUDIT_BOOKING_URL\} title="Démo de La Centrale" slug="demo-centrale-cabinet-avocats"/);
  assert.doesNotMatch(page, /centrale\.autres/);
  const order = ['id="commencer"', 'id="fiche"', 'id="sources"', 'id="secret"', 'id="plateforme"', 'id="agents"', 'id="centrale"', 'id="creneaux"', 'id="prompts"', 'id="routines"', 'id="workflows"', 'id="brancher"', 'id="avant"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  const agents = page.slice(page.indexOf('id="agents"'), page.indexOf('id="centrale"'));
  assert.ok(agents.includes("<CentraleRappel />"));
  assert.ok((page.match(/<DemoButton \/>/g) ?? []).length >= 4);
});

test("Cabinet d'avocats : typographie française, pas de tiret long ni moyen, jamais FEC ni MCP", () => {
  const pack = [...texts(), ...textsCapture()];
  for (const t of pack) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /[—–]/, t.slice(0, 80));
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t.slice(0, 120));
    assert.doesNotMatch(t, /\bFEC\b|\bMCP\b/);
    // un nombre n'est jamais isolé en fin de ligne : jamais « 20 agents » avec une espace sécable
    assert.doesNotMatch(t.replace(/python3 /g, ""), /(^|[\s(«])\d+ \p{L}/u, t.slice(0, 120));
  }
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.doesNotMatch(page, /[—–]/);
});

test("Cabinet d'avocats : capture avec formulaire, liste 40, lien av1, séquence dédiée", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getRessource(r.slug)?.cta, "Recevoir les 40\u00a0ressources");
  assert.equal(getRessource(r.slug)?.merci?.agenda, "demo-centrale");
  const lm = getLeadMagnet(r.slug)!;
  assert.equal(lm.brevoListId, 40);
  assert.equal(lm.brevoListName, "LM - Le cabinet d'avocats dans Claude");
  assert.equal(lm.vertical, "LEGAL");
  assert.equal(lm.subsector, null);
  assert.equal(lm.sequence, "guide-cabinet-avocats-v1");
  assert.ok(lm.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("av1"),
    "/r/cabinet-avocats-claude?utm_source=linkedin&utm_medium=organic&utm_campaign=cabinet_avocats_claude&utm_content=LI_AV_20261230_01"
  );
});
