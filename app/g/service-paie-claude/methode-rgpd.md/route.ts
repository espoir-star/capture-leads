/** La méthode RGPD pour masquer les données des salariés, en Markdown (ressource « Le service paie dans Claude »). */
import { NextResponse } from "next/server";
import { SERVICE_PAIE } from "@/content/guides/service-paie";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(SERVICE_PAIE.rgpd.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${SERVICE_PAIE.rgpd.file}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
