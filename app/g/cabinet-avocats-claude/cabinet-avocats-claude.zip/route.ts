/**
 * Le dossier complet de la ressource « Le cabinet d'avocats dans Claude » : les 10 agents, la fiche du
 * cabinet, la méthode pour le secret professionnel, les 12 prompts, les 5 routines et les 3 workflows.
 * Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { CABINET_AVOCATS, packZip } from "@/content/guides/cabinet-avocats";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${CABINET_AVOCATS.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
