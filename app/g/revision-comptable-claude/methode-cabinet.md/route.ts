/** La méthode du cabinet à remplir une seule fois, en Markdown (ressource « La révision d'un dossier dans Claude »). */
import { NextResponse } from "next/server";
import { REVISION } from "@/content/guides/revision-comptable";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(REVISION.methode.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${REVISION.methode.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
