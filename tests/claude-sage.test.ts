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
    ...r.capacites.flatMap((c) => [c.title, c.text]), r.capacitesCta, ...r.before.flatMap((b) => [b.title, b.text]),
    ...r.prompts.flatMap((p) => [p.title, p.result, p.prompt]), r.promptsNote, r.guarantee, r.demo.title, r.demo.text,
  ];
}

test("Claude dans Sage : les 10 prompts et le périmètre du post", () => {
  assert.equal(r.prompts.length, 10);
  assert.deepEqual(r.prompts.map((p) => p.number), ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
  // les 5 lignes du post, dans l'ordre
  assert.deepEqual(
    r.capacites.map((c) => c.title),
    ["Il lit les pièces du dossier", "Il crée les comptes de tiers manquants", "Il propose les écritures d'achat et de vente", "Il lettre les clients et les fournisseurs", "Il contrôle la balance et la TVA"]
  );
  const all = texts().join(" ");
  for (const v of ["Sage 100", "Sage 300", "Sage Génération Experts"]) assert.ok(all.includes(v), v);
  assert.match(all, /pas un connecteur officiel de Sage/);
  assert.match(all, /accord de traitement des données/);
  assert.match(all, /rien ne passe dans Sage sans votre accord/);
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
  assert.ok(r.sources.every((s) => s.href.startsWith("https://support.claude.com/")));
});

test("Claude dans Sage : capture avec formulaire, liste 30, lien sg1, agenda de la démo", () => {
  assert.equal(getRessource(r.slug)?.urlRessource, `/g/${r.slug}`);
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 30);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("sg1"),
    "/r/claude-sage?utm_source=linkedin&utm_medium=organic&utm_campaign=claude_sage&utm_content=LI_EC_20261201_01"
  );
  // la démo du post : le même agenda que la page de démo des connecteurs
  assert.equal(getRdvPage("audit-connecteurs")?.booking.url, DEMO_CONNECTEURS_BOOKING_URL);
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\}/);
  assert.match(page, /href="#creneaux"/);
  for (const id of ["sage", "avant", "prompts", "creneaux"]) assert.match(page, new RegExp(`id="${id}"`), id);
});
