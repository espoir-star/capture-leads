/**
 * Téléchargement du skill « Réponses sourcées » de la ressource « Claude et les sources
 * officielles » (post du 04/12/2026). Généré depuis le contenu de la ressource : toujours à jour.
 */
import { NextResponse } from "next/server";
import { CLAUDE_SOURCES, skillZip } from "@/content/guides/claude-sources-officielles";

export const dynamic = "force-static";

export function GET() {
  const body = skillZip();
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${CLAUDE_SOURCES.gratuit.skill.file}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
