/**
 * Le dossier complet de la ressource « Les missions de conseil dans Claude » : les 10 agents, l'offre de
 * conseil du cabinet, les 8 prompts, les 4 modèles de propositions et les 3 workflows. Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { CONSEIL, packZip } from "@/content/guides/missions-conseil";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${CONSEIL.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
