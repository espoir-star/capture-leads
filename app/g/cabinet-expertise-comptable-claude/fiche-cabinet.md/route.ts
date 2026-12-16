/** La fiche cabinet à remplir, en Markdown (ressource « Le cabinet d'expertise comptable dans Claude »). */
import { NextResponse } from "next/server";
import { CABINET_EC } from "@/content/guides/cabinet-expertise-comptable";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(CABINET_EC.fiche.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${CABINET_EC.fiche.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
