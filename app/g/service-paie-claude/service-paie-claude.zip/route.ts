/**
 * Le dossier complet de la ressource « Le service paie dans Claude » : les 10 agents, la fiche dossier,
 * la méthode RGPD, les 10 prompts, les 6 routines et les 4 workflows. Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { SERVICE_PAIE, packZip } from "@/content/guides/service-paie";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${SERVICE_PAIE.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
