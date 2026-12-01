import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PROMPTS_APPELS_OFFRES as r } from "@/content/guides/prompts-appels-offres";
import { getLeadMagnet, guideFormOptions } from "@/config/leadMagnets";
import { getRessource } from "@/lib/ressources";
import { OPEN_READERS, shortLinkTarget } from "@/config/shortLinks";
import { SEQUENCES } from "@/config/sequences";
import { LEAD_MAGNETS } from "@/config/leadMagnets";
import { buildContactUpdate, type CaptureData } from "@/lib/lead/contactUpdate";
import { marketingStatusForCapture } from "@/lib/marketing/status";
import { decideStep } from "@/lib/sequences/plan";
import { checkPhone } from "@/lib/data-quality/phone";
import type { BrevoContact } from "@/lib/brevo/api";

/** Tous les textes affichés ou copiés depuis la ressource */
function texts(): string[] {
  return [
    r.metaTitle, r.metaDescription, r.eyebrow, r.title, r.subtitle, ...r.promises,
    ...r.before.flatMap((b) => [b.title, b.text]),
    ...r.families.flatMap((f): string[] => ("note" in f && f.note ? [f.label, f.note] : [f.label])),
    ...r.prompts.flatMap((p) => [p.title, p.result, p.prompt]),
    r.guarantee,
    r.automatisation.title, r.automatisation.text, ...r.automatisation.etapes.flatMap((e) => [e.title, e.text]), r.automatisation.humain,
  ];
}

test("Appels d'offres : 10 prompts du DCE au contrôle final, dans les trois temps du post", () => {
  assert.deepEqual(r.prompts.map((p) => p.number), ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
  assert.deepEqual(r.families.map((f) => [f.label, r.prompts.filter((p) => p.family === f.id).length]), [
    ["Analyser le dossier", 4], ["Préparer la réponse", 3], ["Contrôler avant l'envoi", 3],
  ]);
  // Les 9 flèches du post, dans l'ordre, après la synthèse de l'accroche
  const titres = r.prompts.map((p) => p.title);
  assert.match(titres[0], /synthèse du DCE/);
  for (const [i, motif] of [
    [1, /règlement de la consultation/], [2, /clauses à risque du CCAP/], [3, /exigences du CCTP/],
    [4, /plan du mémoire technique/], [5, /références et vos moyens/], [6, /premier jet par sous-critère/],
    [7, /chaque exigence a sa réponse/], [8, /offre financière/], [9, /liste des pièces/],
  ] as const) assert.match(titres[i], motif, titres[i]);
});

test("Appels d'offres : l'IA prépare, l'entreprise décide ; rien d'inventé", () => {
  const p = (n: string) => r.prompts.find((x) => x.number === n)!.prompt;
  assert.match(p("02"), /N'invente aucune date/);
  assert.match(p("06"), /n'invente ni référence, ni effectif, ni certification/);
  assert.match(p("07"), /N'invente aucun engagement/);
  assert.match(p("09"), /Ne modifie aucun prix/);
  assert.match(p("10"), /ne signe rien et ne dépose rien/);
  assert.match(r.guarantee, /vous signez/);
  assert.match(r.before.map((b) => b.text).join(" "), /accord de traitement des données/);
  // Chaque prompt garde des [crochets] à remplacer
  for (const x of r.prompts) assert.match(x.prompt, /\[[A-ZÉÈÀ0-9]/, x.number);
});

test("Appels d'offres : typographie française, pas de tiret long, aucune année figée, faits sourcés", () => {
  for (const t of texts()) {
    assert.ok(t.trim(), "texte vide");
    assert.doesNotMatch(t, /—/, `tiret long : ${t}`);
    assert.doesNotMatch(t, / [:?!;»%€]|« /, `espace sécable : ${t}`);
    assert.doesNotMatch(t, /\bFEC\b/, t);
    assert.doesNotMatch(t, /\b20\d\d\b/, `aucune année figée : ${t}`);
  }
  // Le seul délai cité (six jours) vient de l'article R2132-6, en source
  const note = r.families.find((f) => f.id === "analyser")!;
  assert.ok("note" in note && /six jours/.test(note.note));
  assert.ok(r.sources.some((s) => s.href.endsWith("LEGIARTI000037730727")));
  assert.ok(r.sources.every((s) => s.href.startsWith("https://www.legifrance.gouv.fr/")));
});

test("Appels d'offres : capture avec formulaire, liste 31, séquence dédiée, lien ao1, pré-audit sur la page", () => {
  assert.equal(OPEN_READERS.includes(r.slug), false);
  const ressource = getRessource(r.slug);
  assert.equal(ressource?.urlRessource, `/g/${r.slug}`);
  assert.equal(ressource?.titre, r.title);
  const lm = getLeadMagnet(r.slug);
  assert.equal(lm?.brevoListId, 31);
  assert.equal(lm?.vertical, "GENERAL");
  assert.ok(lm && lm.sequence in SEQUENCES);
  assert.deepEqual(guideFormOptions(r.slug), { entrepriseRequise: true, sansHorizon: true });
  assert.equal(
    shortLinkTarget("ao1"),
    "/r/10-prompts-appels-offres?utm_source=linkedin&utm_medium=organic&utm_campaign=10_prompts_appels_offres&utm_content=LI_GEN_20261201_01"
  );
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  for (const id of ["avant", "prompts", "creneaux"]) assert.match(page, new RegExp(`id="${id}"`), id);
  // Le même agenda que le PS du post (pré-audit)
  assert.match(page, /<BookingCalendar embedUrl=\{PRE_AUDIT_BOOKING_EMBED\}/);
});

test("Appels d'offres : la préparation 100 % automatisée pousse au rendez-vous, hors segmentation finance", () => {
  // Espoir, 01/12 : aller plus loin avec une préparation 100 % automatisée, puis réserver
  assert.match(r.automatisation.title, /100\u00a0% automatisée/);
  assert.equal(r.automatisation.etapes.length, 4);
  assert.match(r.automatisation.humain, /décider, relire et signer/);
  assert.ok(r.sources.some((s) => s.href.endsWith("LEGIARTI000053222317")), "R2132-2 en source");
  const page = readFileSync(`app/g/${r.slug}/page.tsx`, "utf8");
  const order = ['id="prompts"', 'id="automatiser"', 'href="#creneaux" className={primary}', 'id="creneaux"'].map((k) => page.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), String(order));
  assert.match(getRessource(r.slug)?.merci?.ctaTitre ?? "", /appels d'offres se préparaient tout seuls/);
  assert.match(getRessource(r.slug)?.merci?.ctaTexte ?? "", /100\u00a0%/);
  // Public généraliste : jamais rangé dans la finance (segments NEWSLETTER — FINANCE et suivants)
  const lm = getLeadMagnet(r.slug);
  assert.equal(lm?.vertical, "GENERAL");
  assert.equal(lm?.subsector, null);
});

test("Appels d'offres : capture professionnelle généraliste, B2B éligible, la relance J+2 part", () => {
  const source = LEAD_MAGNETS["10-prompts-appels-offres"];
  assert.equal(source.captureB2b, true);
  const capture = (over: Partial<CaptureData> = {}): CaptureData => ({
    prenom: "Paul", nom: "Durand", entreprise: "Durand BTP", besoin: "AUTOMATISER_PROCESS", marketingOpposition: false,
    phone: checkPhone("06 45 87 12 39", "FR"),
    attribution: { utm_source: "linkedin", utm_medium: "organic", utm_campaign: "10_prompts_appels_offres", utm_content: "LI_GEN_20261201_01", landing_page: `/r/${r.slug}` },
    source, now: new Date("2026-12-01T15:00:00Z"), ...over,
  });
  const u = buildContactUpdate(null, capture());
  assert.equal(u.attributes.VERTICAL, "GENERAL");
  assert.equal(u.attributes.SUBSECTOR, undefined);
  assert.equal(u.marketingStatus, "B2B_ELIGIBLE");
  const inscrit = { id: 7, email: "paul@durand-btp.fr", emailBlacklisted: false, listIds: [], attributes: { ...u.attributes, EMAIL_STATUS: "VALID" } } as BrevoContact;
  assert.deepEqual(decideStep(inscrit, { category: "marketing" }), { send: true }, "relance J+2");
  // Un expert-comptable déjà classé en finance le reste
  const ec = { id: 8, email: "a@cabinet.fr", emailBlacklisted: false, listIds: [], attributes: { VERTICAL: "FINANCE", SUBSECTOR: "EXPERTISE_COMPTABLE", MARKETING_STATUS: "B2B_ELIGIBLE" } } as BrevoContact;
  assert.equal(buildContactUpdate(ec, capture()).attributes.VERTICAL, undefined);
  // Les oppositions et anciens refus restent prioritaires
  assert.equal(buildContactUpdate(null, capture({ marketingOpposition: true })).marketingStatus, "OPPOSED");
  const refus = { id: 9, email: "b@x.fr", emailBlacklisted: false, listIds: [], attributes: { OPT_IN: false } } as BrevoContact;
  assert.equal(marketingStatusForCapture(refus, { explicitOpposition: false, vertical: "GENERAL", captureB2b: true }), "TO_REVIEW");
  // Les autres guides généralistes ne changent pas
  assert.equal(marketingStatusForCapture(null, { explicitOpposition: false, vertical: "GENERAL" }), "TO_REVIEW");
  assert.equal("captureB2b" in LEAD_MAGNETS["claude-en-reunion"], false);
});
