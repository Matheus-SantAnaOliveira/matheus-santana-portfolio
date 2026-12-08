/**
 * Gera public/assets/projects/og/<id>.jpg (1200x630, recorte do topo) para as páginas de case.
 * Uso: node scripts/generate-case-og.mjs  — rode de novo depois de um `npm run capture:sites`.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = {
  "f1-telemetry": "public/assets/projects/f1-telemetry-desktop.jpg",
  "convite-facil": "public/assets/projects/convitefacil-desktop.png",
  delalume: "public/assets/projects/delalume-desktop.png",
  moldevo3d: "public/assets/projects/moldevo3d-desktop.png",
  "mecatron-ea": "public/assets/projects/mecatronea-desktop.png",
};

const outDir = path.resolve("public/assets/projects/og");
fs.mkdirSync(outDir, { recursive: true });
for (const [id, src] of Object.entries(SRC)) {
  const out = path.join(outDir, `${id}.jpg`);
  await sharp(src).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  console.log(`[OK] ${path.relative(process.cwd(), out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}
