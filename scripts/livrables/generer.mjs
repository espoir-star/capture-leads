// Recopie content/guides/livrables/livrable_althoce.py dans un module TypeScript,
// pour que les fichiers ZIP des agents le contiennent sans lecture de fichier au moment du build.
// Après toute modification du script Python : node scripts/livrables/generer.mjs
import { readFileSync, writeFileSync } from "node:fs";

const source = readFileSync("content/guides/livrables/livrable_althoce.py", "utf8");
const ts = `// Fichier généré par scripts/livrables/generer.mjs à partir de livrable_althoce.py : ne pas modifier à la main.
/** Script Python joint aux agents : met en forme les livrables Excel et Word, signature Althoce discrète */
export const LIVRABLE_ALTHOCE_PY: string = ${JSON.stringify(source)};
`;
writeFileSync("content/guides/livrables/livrable-althoce.ts", ts);
console.log("livrable-althoce.ts à jour (" + source.length + " caractères)");
