import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLAUDE_SAGE as r } from "@/content/guides/claude-sage";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { DEMO_CONNECTEURS_BOOKING_URL, getRdvPage } from "@/config/rdvPages";

function texts(): string[] {
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises,
    r.capacitesIntro, ...r.capacites.flatMap((c) => [c.title, c.text]), r.capacitesCta, ...r.ias.flatMap((i) => [i.name, i.text]),
    ...r.before.flatMap((b) => [b.title, b.text]), ...r.prompts.flatMap((p) => [p.title, p.result, p.prompt]), r.promptsNote, r.guarantee,
    r.demo.title, r.demo.text, ...r.demo.apports.flatMap((a) => [a.title, a.text]), r.demo.rappelTitle, r.demo.rappelText,
  ];
}

test("L'IA dans Sage : les 10 prompts et le périmètre du post", () => {
  assert.equal(r.prompts.length, 10);
  assert.deepEqual(r.prompts.map((p) => p.number), ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
  // les 5 lignes du post, dans l'ordre
  assert.deepEqual(
    r.capacites.map((c) => c.title),
    ["Elle lit les pièces du dossier", "Elle crée les comptes de tiers manquants", "Elle propose les écritures d'achat et de vente", "Elle lettre les clients et les fournisseurs", "Elle contrôle la balance et la TVA"]
  );
  const all = texts().join(" ");
  for (const v of ["Sage 100", "Sage 300", "Sage Génération Experts"]) assert.ok(all.includes(v), v);
  assert.match(all, /pas un connecteur officiel de Sage/);
  assert.match(all, /accord de traitement des données/);
  assert.match(all, /rien ne passe dans Sage sans votre accord/);
  // les actions passent par le MCP Sage développé par Althoce (consigne d'Espoir du 30/11)
  assert.match(r.capacitesIntro, /MCP Sage développé par Althoce/);
  assert.match(r.subtitle, /MCP Sage développé par Althoce/);
  // Claude, ChatGPT et Copilot
  assert.deepEqual(r.ias.map((i) => i.name), ["Claude", "ChatGPT", "Copilot"]);
  assert.match(r.ias[2].text, /Copilot Studio/);
  assert.ok(r.promises.includes("Claude, ChatGPT ou Copilot"));
});

test("Claude dans Sage : aucune écriture sans accord, une sortie sans connecteur", () => {
  // chaque prompt qui écrit dans Sage (tiers, écritures, enregistrement, lettrage, régularisation) attend l'accord explicite
  for (const n of ["01", "03", "04", "05", "07", "08", "10"]) {
    const p = r.prompts.find((x) => x.number === n)!;
    assert.match(p.prompt, /accord explicite/, n);
  }
  const passe = r.prompts.find((p) => p.number === "06")!.prompt;
  assert.match(passe, /seulement les écritures validées, sans en modifier une seule/);
  assert.match(passe, /total débit = total crédit/);
  assert.match(passe, /importerai moi-même/);
  // sans connecteur : un export et un fichier en sortie, pour chaque prompt
  for (const p of r.prompts) {
    if (p.number === "02") continue; // lecture des pièces : la pièce suffit
    assert.match(p.prompt, /Sans connecteur vers Sage/, p.number);
  }
  for (const p of r.prompts) assert.doesNotMatch(p.prompt, /\b(valide|enregistre)-le\b/i, p.number);
});

test("Claude dans Sage : typographie française, pas de tiret long, jamais FEC", () => {
  for (const t of texts()) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t);
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t);
    assert.doesNotMatch(t, /\bFEC\b/);
  }
  assert.ok(r.sources.every((s) => /^https:\/\/(support\.claude\.com|learn\.microsoft\.com)\//.test(s.href)));
  assert.ok(r.sources.some((s) => s.href.includes("copilot-studio/mcp-add-existing-server-to-agent")));
});

test("Claude dans Sage : capture avec formulaire, liste 30, lien sg1, agenda de la démo", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 30);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("sg1"),
    "/r/claude-sage?utm_source=linkedin&utm_medium=organic&utm_campaign=claude_sage&utm_content=LI_EC_20261130_01"
  );
  // la démo du post : le même agenda que la page de démo des connecteurs
  assert.equal(getRdvPage("audit-connecteurs")?.booking.url, DEMO_CONNECTEURS_BOOKING_URL);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\}/);
  for (const id of ["sage", "creneaux", "ia", "avant", "prompts", "rappel"]) assert.match(page, new RegExp(`id="${id}"`), id);
  // objectif principal : la démo. Bouton bleu en tête, agenda juste après ce que fait l'IA, avant les prompts, rappel à la fin
  assert.equal(r.ctaDemo, "Réserver ma démo gratuite");
  const order = ["<DemoButton />", 'id="sage"', 'id="creneaux"', 'id="ia"', 'id="avant"', 'id="prompts"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  assert.ok(page.indexOf("<DemoButton />") < page.indexOf('href="#prompts"'));
});
