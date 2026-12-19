/**
 * Garde-fou : un déploiement de PRODUCTION Vercel échoue au build si une
 * variable indispensable manque (la version en ligne reste alors inchangée).
 * Preview : sans vraies clés Turnstile, les clés de TEST publiques Cloudflare
 * sont utilisées (voir lib/security/turnstile.ts). Local : Turnstile désactivé.
 */
const REQUIRED_IN_PRODUCTION = [
  "BREVO_API_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
  "TURNSTILE_SECRET_KEY",
  "SIGNING_SECRET",
];
if (process.env.VERCEL_ENV === "production") {
  const missing = REQUIRED_IN_PRODUCTION.filter((k) => !process.env[k]?.trim());
  if (missing.length) {
    throw new Error(`Variables manquantes pour la Production : ${missing.join(", ")} (voir docs/BREVO_SETUP.md)`);
  }
  // Moteur de séquences : dès qu'un guide bascule, n8n et le secret d'API sont indispensables
  if (process.env.ALTHOCE_SEQUENCE_GUIDES?.trim()) {
    const seqMissing = ["N8N_SEQUENCE_WEBHOOK_URL", "N8N_WEBHOOK_TOKEN", "SEQUENCE_API_SECRET"].filter(
      (k) => !process.env[k]?.trim()
    );
    if (seqMissing.length) {
      throw new Error(`ALTHOCE_SEQUENCE_GUIDES défini sans : ${seqMissing.join(", ")} (voir docs/PHASE_MARKETING_N8N.md)`);
    }
  }
  // Scoring comportemental : le journal n8n exige le jeton Vercel → n8n et le secret des appels n8n → Vercel
  if (process.env.N8N_EVENTS_WEBHOOK_URL?.trim()) {
    const scoringMissing = ["N8N_WEBHOOK_TOKEN", "SEQUENCE_API_SECRET"].filter((k) => !process.env[k]?.trim());
    if (scoringMissing.length) {
      throw new Error(`N8N_EVENTS_WEBHOOK_URL défini sans : ${scoringMissing.join(", ")} (voir docs/PHASE_MARKETING_N8N.md)`);
    }
  }
  // Entrée du test de maturité IA : une route ouverte exige le secret n8n → Vercel et l'ID de sa liste
  const intake = process.env.ALTHOCE_INTAKE_TEST_MATURITE?.trim().toLowerCase();
  if (intake === "on" || intake === "qa") {
    const intakeMissing = ["SEQUENCE_API_SECRET", "BREVO_LIST_TEST_MATURITE"].filter((k) => !process.env[k]?.trim());
    if (!/^[1-9]\d{0,8}$/.test(process.env.BREVO_LIST_TEST_MATURITE?.trim() ?? "") && !intakeMissing.includes("BREVO_LIST_TEST_MATURITE")) {
      intakeMissing.push("BREVO_LIST_TEST_MATURITE (ID numérique)");
    }
    if (intakeMissing.length) {
      throw new Error(`ALTHOCE_INTAKE_TEST_MATURITE défini sans : ${intakeMissing.join(", ")} (voir docs/INTAKE_TEST_MATURITE.md)`);
    }
  }
  for (const testOnly of ["BREVO_API_BASE_URL", "TURNSTILE_VERIFY_URL"]) {
    if (process.env[testOnly]) throw new Error(`${testOnly} est réservée aux tests et ne doit pas être définie en Production`);
  }
}

/** Clé de site de TEST officielle Cloudflare (publique, toujours valide) — Preview uniquement */
const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
const turnstileSiteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  (process.env.VERCEL_ENV === "preview" ? TURNSTILE_TEST_SITE_KEY : "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_TURNSTILE_SITE_KEY: turnstileSiteKey },
  async redirects() {
    // Ressource Claude dans Silae (post retiré le 18/12/2026) : remplacée par le service paie le 19/12.
    // Temporaire (307) : les liens déjà envoyés restent utilisables.
    return [
      { source: "/g/claude-silae", destination: "/g/service-paie-claude", permanent: false },
      { source: "/r/claude-silae", destination: "/r/service-paie-claude", permanent: false },
      { source: "/r/claude-silae/merci", destination: "/r/service-paie-claude/merci", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // CSP minimale qui ne peut pas casser les scripts tiers (Turnstile, Meta, Brevo) :
          // pas d'intégration en iframe, pas de plugin, pas de <base> ni d'envoi de formulaire ailleurs.
          // Une CSP stricte des scripts (nonces) reste à faire : docs/SECURITE.md.
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
        ],
      },
      {
        // Polices auto-hébergées (app/globals.css) : fichiers immuables, un nouveau dossier à chaque mise à jour.
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
