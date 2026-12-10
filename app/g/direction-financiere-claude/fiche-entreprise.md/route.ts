/** La fiche entreprise à remplir, en Markdown (ressource « La direction financière dans Claude »). */
import { NextResponse } from "next/server";
import { DIRECTION_FINANCIERE } from "@/content/guides/direction-financiere";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(DIRECTION_FINANCIERE.fiche.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${DIRECTION_FINANCIERE.fiche.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
