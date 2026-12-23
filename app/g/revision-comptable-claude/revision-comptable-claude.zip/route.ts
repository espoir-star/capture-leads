/**
 * Le dossier complet de la ressource « La révision d'un dossier dans Claude » : les 12 agents, la méthode
 * du cabinet, les 10 prompts, les 5 routines et les 3 workflows. Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { REVISION, packZip } from "@/content/guides/revision-comptable";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${REVISION.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
