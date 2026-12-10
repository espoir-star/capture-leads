/**
 * Le dossier complet de la ressource « La direction financière dans Claude » : les 10 agents,
 * la fiche entreprise, les 12 prompts, les 8 routines et les 6 workflows. Généré depuis le contenu.
 */
import { NextResponse } from "next/server";
import { DIRECTION_FINANCIERE, packZip } from "@/content/guides/direction-financiere";

export const dynamic = "force-static";

export function GET() {
  const body = packZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${DIRECTION_FINANCIERE.agents.pack.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
