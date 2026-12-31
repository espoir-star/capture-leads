import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEMO_CONNECTEURS_BOOKING_EMBED, DEMO_CONNECTEURS_BOOKING_URL, MERCI_AGENDAS, PRE_AUDIT_BOOKING_EMBED, PRE_AUDIT_BOOKING_URL, getRdvPage } from "@/config/rdvPages";
import { RESSOURCES, getRessource } from "@/lib/ressources";
import { CTA_URL } from "@/lib/sequences/links";

/** Code sans commentaires : seuls les textes affichés et les composants comptent. */
const code = (path: string) => readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const page = code("app/r/[slug]/merci/page.tsx");
const status = code("components/DeliveryStatus.tsx");

test("page merci : agenda du pré-audit affiché ouvert par défaut (Espoir, 18/11)", () => {
  assert.match(page, /const agenda = MERCI_AGENDAS\[r\.merci\?\.agenda \?\? "pre-audit"\]/);
  assert.match(page, /<BookingCalendar embedUrl=\{agenda\.embedUrl\} url=\{agenda\.url\} title=\{agenda\.title\} slug=\{agenda\.slug\} \/>/);
  assert.match(page, /\{agenda\.eyebrow\}/);
  assert.equal(MERCI_AGENDAS["pre-audit"].embedUrl, PRE_AUDIT_BOOKING_EMBED);
  assert.equal(MERCI_AGENDAS["pre-audit"].url, PRE_AUDIT_BOOKING_URL);
  assert.equal(MERCI_AGENDAS["pre-audit"].slug, "pre-audit-merci");
  assert.match(page, /id="creneaux"/);
  assert.match(page, /100 % gratuit/);
  assert.match(page, /dans votre boîte mail/);
});

test("page merci : la ressource Sage ouvre l'agenda de la démo promise par le post (Espoir, 01/12)", () => {
  const demo = MERCI_AGENDAS["demo-connecteurs"];
  assert.equal(demo.embedUrl, DEMO_CONNECTEURS_BOOKING_EMBED);
  assert.equal(demo.url, DEMO_CONNECTEURS_BOOKING_URL);
  assert.match(demo.eyebrow, /^DÉMO EN DIRECT · 100 % GRATUIT$/);
  // un slug GA4 par agenda, distinct de celui de la page /g/claude-sage (demo-claude-sage)
  assert.notEqual(demo.slug, MERCI_AGENDAS["pre-audit"].slug);
  assert.notEqual(demo.slug, "demo-claude-sage");
  const sage = getRessource("claude-sage")!;
  assert.equal(sage.merci?.agenda, "demo-connecteurs");
  assert.match(sage.merci?.ctaTitre ?? "", /Sage, en live/);
  assert.match(sage.merci?.ctaTexte ?? "", /MCP Sage d'Althoce/);
  for (const t of [sage.merci?.ctaTitre ?? "", sage.merci?.ctaTexte ?? ""]) {
    assert.doesNotMatch(t, /—/);
    assert.doesNotMatch(t, / [:?!;»%€]|« /, t);
  }
  // Sources officielles (04/12) : même démo, celle du connecteur Althoce promise par le post
  const sources = getRessource("claude-sources-officielles")!;
  assert.equal(sources.merci?.agenda, "demo-connecteurs");
  // Direction financière (10/12) : la démo de La Centrale, sur l'agenda de 30 min du pré-audit, suivie à part
  const centrale = MERCI_AGENDAS["demo-centrale"];
  assert.equal(getRessource("direction-financiere-claude")?.merci?.agenda, "demo-centrale");
  assert.equal(centrale.url, PRE_AUDIT_BOOKING_URL);
  assert.equal(centrale.embedUrl, PRE_AUDIT_BOOKING_EMBED);
  assert.equal(new Set(Object.values(MERCI_AGENDAS).map((a) => a.slug)).size, Object.keys(MERCI_AGENDAS).length);
  // Les autres ressources gardent le pré-audit
  // Cabinet d'expertise comptable (16/12) : même démo de La Centrale
  assert.equal(getRessource("cabinet-expertise-comptable-claude")?.merci?.agenda, "demo-centrale");
  // Service paie (18/12) : même démo de La Centrale ; l'ancienne ressource Silae le remplace pour ses inscrits
  assert.equal(getRessource("service-paie-claude")?.merci?.agenda, "demo-centrale");
  assert.equal(getRessource("claude-silae")?.merci?.agenda, "demo-centrale");
  // Révision comptable (23/12) : agents « branchés sur votre logiciel comptable », la démo du connecteur
  assert.equal(getRessource("revision-comptable-claude")?.merci?.agenda, "demo-connecteurs");
  // Missions de conseil (25/12) : agents « branchés sur votre logiciel comptable », la démo du connecteur
  assert.equal(getRessource("missions-conseil-claude")?.merci?.agenda, "demo-connecteurs");
  // Cabinet d'avocats (30/12) : même schéma que le service paie, la démo de La Centrale
  assert.equal(getRessource("cabinet-avocats-claude")?.merci?.agenda, "demo-centrale");
  const demos = ["claude-sage", "claude-sources-officielles", "direction-financiere-claude", "cabinet-expertise-comptable-claude", "service-paie-claude", "claude-silae", "revision-comptable-claude", "missions-conseil-claude", "cabinet-avocats-claude"];
  const autres = Object.values(RESSOURCES).filter((r) => !demos.includes(r.slug) && r.merci?.agenda);
  assert.deepEqual(autres.map((r) => r.slug), []);
});

test("page merci : bouton bleu de secours vers le guide, SOUS l'agenda (Espoir, 27/11, emails en quarantaine dans les cabinets)", () => {
  assert.match(page, /<GuideLink\s+href=\{r\.urlRessource\}\s+slug=\{r\.slug\}/);
  assert.match(page, /Ouvrir la ressource directement/);
  assert.match(page, /<DeliveryStatus slug=\{r\.slug\} \/>/);
  // l'agenda reste l'action principale : le bouton vient toujours après lui
  assert.ok(page.indexOf("<GuideLink") > page.indexOf("<BookingCalendar"), "le bouton doit être sous l'agenda");
  const bouton = page.slice(page.indexOf("<GuideLink"), page.indexOf("</GuideLink>"));
  assert.match(bouton, /bg-action/);
});

test("page merci : le statut d'envoi ne renvoie plus vers un bouton ; lien de secours seulement si l'envoi échoue", () => {
  assert.doesNotMatch(status, /bouton/i);
  assert.match(status, /state === "failed" && fallbackHref/);
});

test("agenda du pré-audit : même agenda que les emails et les pages démo et pièces", () => {
  assert.equal(PRE_AUDIT_BOOKING_URL, CTA_URL);
  for (const slug of ["demo-agents-ia", "agent-pieces"]) {
    assert.equal(getRdvPage(slug)?.booking.embedUrl, PRE_AUDIT_BOOKING_EMBED, slug);
  }
});
