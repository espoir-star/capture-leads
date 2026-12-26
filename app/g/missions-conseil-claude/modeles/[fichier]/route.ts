/** Téléchargement d'un des 4 modèles de propositions, en Markdown (ressource « Les missions de conseil dans Claude »). */
import { NextResponse } from "next/server";
import { modeleByFile, modeleFiles } from "@/content/guides/missions-conseil";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return modeleFiles().map((fichier) => ({ fichier }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const modele = modeleByFile(fichier);
  if (!modele) return new NextResponse("Introuvable", { status: 404 });
  return new NextResponse(modele.contenu, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fichier}"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
