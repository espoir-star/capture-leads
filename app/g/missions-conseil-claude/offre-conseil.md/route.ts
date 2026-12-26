/** L'offre de conseil du cabinet à remplir une seule fois, en Markdown (ressource « Les missions de conseil dans Claude »). */
import { NextResponse } from "next/server";
import { CONSEIL } from "@/content/guides/missions-conseil";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(CONSEIL.offre.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${CONSEIL.offre.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
