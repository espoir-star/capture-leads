/**
 * Téléchargement d'un des 10 agents à installer de la ressource « Le cabinet d'expertise comptable
 * dans Claude » (post du 16/12/2026). ZIP au format des compétences Claude (`<nom>/SKILL.md` et le
 * script du livrable), généré depuis le contenu de la ressource : toujours à jour.
 */
import { NextResponse } from "next/server";
import { agentZip, skillByFile, skillFiles } from "@/content/guides/cabinet-expertise-comptable";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return skillFiles().map((fichier) => ({ fichier }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const skill = skillByFile(fichier);
  if (!skill) return new NextResponse("Introuvable", { status: 404 });
  const body = agentZip(skill);
  return new NextResponse(body as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${fichier}"`,
      "Content-Length": String(body.length),
      "X-Robots-Tag": "noindex",
    },
  });
}
