/** La fiche dossier à remplir, en Markdown (ressource « Le service paie dans Claude »). */
import { NextResponse } from "next/server";
import { SERVICE_PAIE } from "@/content/guides/service-paie";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(SERVICE_PAIE.fiche.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${SERVICE_PAIE.fiche.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
