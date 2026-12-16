import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLAUDE_SILAE as r } from "@/content/guides/claude-silae";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";

function texts(): string[] {
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises, r.ctaRdv, r.ctaCarte,
    ...r.demandes.flatMap((d) => [d.demande, d.resultat]), r.demandesNote, r.carte.intro,
    ...r.carte.familles.flatMap((f) => [f.nom, f.detail]), ...r.etapes.flatMap((e) => [e.title, e.text]),
    ...r.savoir.flatMap((s) => [s.title, s.text]), r.rdv.eyebrow, r.rdv.title, r.rdv.text, r.rdv.rappelTitle, r.rdv.rappelText, r.carteNote,
  ];
}

const ressource = getRessource("claude-silae")!;
const capture = [ressource.titre, ressource.sousTitre, ressource.resourceCard!.titre, ressource.resourceCard!.description ?? "", ...ressource.pills, ressource.merci!.titre ?? "", ressource.merci!.ctaTitre ?? "", ressource.merci!.ctaTexte ?? ""];

test("Claude dans Silae : la carte des 285 opérations, ce que promet le post", () => {
  assert.equal(r.carte.familles.length, 10);
  assert.equal(r.carte.total, 285);
  assert.equal(r.carte.familles.reduce((s, f) => s + f.nombre, 0), 285);
  // familles rangées de la plus grande à la plus petite
  const n = r.carte.familles.map((f) => f.nombre);
  assert.deepEqual(n, [...n].sort((a, b) => b - a));
  assert.ok(r.carte.ecriture < r.carte.total);
  assert.equal(r.etapes.length, 3);
  const all = texts().join(" ");
  for (const v of ["285 opérations", "lecture et en écriture", "anonymisé", "ChatGPT ou Mistral", "Sans limite d'usage", "accord de traitement des données", "trois étapes"]) {
    assert.ok(all.includes(v), v);
  }
  // les exemples du post
  for (const v of ["Prépare la paie de décembre de tous mes dossiers", "convention collective", "déclaration préalable à l'embauche", "DSN", "fichiers de virement", "net a baissé"]) {
    assert.ok(all.includes(v), v);
  }
});

test("Claude dans Silae : ni le nom du partenaire, ni « fait par Althoce » (consigne d'Espoir du 16/12)", () => {
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  const content = readFileSync("content/guides/claude-silae.ts", "utf8");
  for (const t of [...texts(), ...capture, page]) {
    assert.doesNotMatch(t, /agent ?flow|augustin|branthomme|cal\.com/i, t.slice(0, 80));
  }
  assert.doesNotMatch(content.replace(/\/\*\*[\s\S]*?\*\//g, ""), /agent ?flow|augustin/i);
  for (const t of [...texts(), ...capture]) {
    assert.doesNotMatch(t, /Althoce/, t);
    assert.doesNotMatch(t, /(développé|construit|conçu) par/i, t);
  }
});

test("Claude dans Silae : typographie française, pas de tiret long, jamais FEC, pas de prix", () => {
  for (const t of [...texts(), ...capture]) {
    assert.ok(t.trim());
    assert.doesNotMatch(t, /—/, t);
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t);
    assert.doesNotMatch(t, /\bFEC\b/);
    assert.doesNotMatch(t, /€|OPCO/i, t);
  }
});

test("Claude dans Silae : capture avec formulaire, liste 36, lien sl1, agenda des connecteurs partout", () => {
  assert.equal(ressource.urlRessource, `/g/${r.slug}`);
  assert.equal(getLeadMagnet(r.slug)?.brevoListId, 36);
  assert.equal(getLeadMagnet(r.slug)?.sequence, "guide-claude-silae-v1");
  assert.ok(SEQUENCES["guide-claude-silae-v1"]);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(ressource.merci?.agenda, "demo-connecteurs");
  assert.equal(
    shortLinkTarget("sl1"),
    "/r/claude-silae?utm_source=linkedin&utm_medium=organic&utm_campaign=claude_silae&utm_content=LI_EC_20261217_01"
  );
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /<BookingCalendar embedUrl=\{DEMO_CONNECTEURS_BOOKING_EMBED\} url=\{DEMO_CONNECTEURS_BOOKING_URL\}/);
  // objectif : le rendez-vous. Bouton bleu en tête, agenda après les demandes et avant la carte, rappel à la fin
  const order = ["<RdvButton />", 'id="demandes"', 'id="creneaux"', 'id="carte"', 'id="etapes"', 'id="savoir"', 'id="rappel"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  assert.ok(page.indexOf("<RdvButton />") < page.indexOf('href="#carte"'));
});
