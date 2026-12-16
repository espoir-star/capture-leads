/**
 * Le dossier complet de la ressource « Le cabinet d'expertise comptable dans Claude » : les 10 agents,
 * la fiche cabinet, les 12 prompts, les 8 routines et les 5 workflows. Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { CABINET_EC, packZip } from "@/content/guides/cabinet-expertise-comptable";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${CABINET_EC.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
