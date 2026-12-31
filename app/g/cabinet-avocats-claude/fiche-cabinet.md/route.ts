/** La fiche du cabinet à remplir, en Markdown (ressource « Le cabinet d'avocats dans Claude »). */
import { NextResponse } from "next/server";
import { CABINET_AVOCATS } from "@/content/guides/cabinet-avocats";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(CABINET_AVOCATS.fiche.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${CABINET_AVOCATS.fiche.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
