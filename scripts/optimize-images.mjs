/**
 * Gera versões WebP das imagens pesadas em public/assets (prints dos sites e selos).
 * Os originais PNG/JPG continuam como fonte; o site referencia apenas os .webp.
 *   - projects/*  → largura original, qualidade 80
 *   - projects/*-mobile → no máx. 640px (exibidos a ≤300px no mockup de celular)
 *   - badges/*    → redimensionados para no máx. 360px (exibidos a ~120–200px)
 *   - images/*    → no máx. 960px (foto da premiação; og-cover.png segue em PNG para redes sociais)
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public/assets");
const JOBS = [
  { dir: "projects", maxWidth: null, quality: 80 },
  { dir: "badges", maxWidth: 360, quality: 85 },
  { dir: "images", maxWidth: 960, quality: 80 },
];
const MOBILE_MAX_WIDTH = 640;

let before = 0;
let after = 0;
for (const job of JOBS) {
  const dir = path.join(ROOT, job.dir);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(png|jpe?g)$/i.test(file) || file.startsWith("og-cover")) continue;
    const src = path.join(dir, file);
    const dest = src.replace(/\.(png|jpe?g)$/i, ".webp");
    let img = sharp(src);
    const maxWidth = /-mobile\.(png|jpe?g)$/i.test(file) ? MOBILE_MAX_WIDTH : job.maxWidth;
    if (maxWidth) img = img.resize({ width: maxWidth, withoutEnlargement: true });
    await img.webp({ quality: job.quality, effort: 6 }).toFile(dest);
    const a = fs.statSync(src).size;
    const b = fs.statSync(dest).size;
    before += a;
    after += b;
    console.log(`[OK] ${job.dir}/${path.basename(dest)}  ${(a / 1024).toFixed(0)} KB → ${(b / 1024).toFixed(0)} KB`);
  }
}
// Variantes menores para as miniaturas do hero (exibidas a ~136–360px)
const SMALL_VARIANTS = [
  { src: "projects/f1-telemetry-desktop.jpg", width: 720 },
  { src: "projects/convitefacil-mobile.png", width: 300 },
];
for (const v of SMALL_VARIANTS) {
  const src = path.join(ROOT, v.src);
  if (!fs.existsSync(src)) continue;
  const dest = src.replace(/\.(png|jpe?g)$/i, "-sm.webp");
  await sharp(src).resize({ width: v.width, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(dest);
  console.log(`[OK] ${path.relative(ROOT, dest)}  ${(fs.statSync(dest).size / 1024).toFixed(0)} KB`);
}

console.log(`Total:${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`);
