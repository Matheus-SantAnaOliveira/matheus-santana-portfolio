/**
 * Baixa as imagens oficiais das badges públicas para public/assets/badges/.
 * - Credly: usa o JSON público do perfil (badges.json) e salva cada imagem como <slug>.png
 * - Elastic: abre a página pública da badge com Playwright e salva a imagem principal.
 * Gera scripts/badges-snapshot.json com id da badge, nome, data e URL de verificação.
 *
 * Uso: node scripts/download-badges.mjs
 */
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("public/assets/badges");
fs.mkdirSync(outDir, { recursive: true });

const CREDLY_USER = "matheus-sant-ana.cb91836a";
const ELASTIC_BADGE_URL =
  "https://learn.elastic.co/share/gamification/badges/external/caa52565-fcc5-4eeb-8908-6b98946ca95f?lang=en";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/ - training badge$/i, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function save(url, file) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

async function credly() {
  const res = await fetch(`https://www.credly.com/users/${CREDLY_USER}/badges.json`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Credly HTTP ${res.status}`);
  const json = await res.json();
  const out = [];
  for (const b of json.data ?? []) {
    const name = b.badge_template?.name ?? b.id;
    const slug = slugify(name);
    const file = path.join(outDir, `${slug}.png`);
    try {
      await save(b.badge_template.image_url, file);
      console.log(`  OK  ${name} -> ${path.relative(process.cwd(), file)}`);
      out.push({
        source: "credly",
        id: b.id,
        name,
        issuedAt: b.issued_at_date,
        image: `/assets/badges/${slug}.png`,
        verifyUrl: `https://www.credly.com/badges/${b.id}/public_url`,
      });
    } catch (err) {
      console.error(`  FALHA ${name}: ${err.message}`);
    }
  }
  return out;
}

async function elastic() {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("  Playwright não encontrado — pulando Elastic.");
    return [];
  }
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ userAgent: UA });
    await page.goto(ELASTIC_BADGE_URL, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      // A página (Docebo) também carrega o logo da Elastic (themes/...); a badge fica em /assets/badges/.
      const badge = Array.from(document.images).find((i) => /\/badges\//.test(i.currentSrc));
      const square = Array.from(document.images)
        .filter((i) => i.naturalWidth >= 100 && Math.abs(i.naturalWidth - i.naturalHeight) < 10)
        .sort((a, b) => b.naturalWidth - a.naturalWidth)[0];
      const og = document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "";
      const m = document.body.innerText.match(/earning the (.+?) badge/i);
      const title = m ? m[1] : document.title;
      return { src: badge?.currentSrc || square?.currentSrc || og, og, title };
    });
    const src = info.src || info.og;
    if (!src) throw new Error("nenhuma imagem de badge encontrada na página");
    const file = path.join(outDir, "elastic-enabled-technical-support-contact.png");
    const res = await page.request.get(src);
    if (!res.ok()) throw new Error(`HTTP ${res.status()} em ${src}`);
    fs.writeFileSync(file, await res.body());
    console.log(`  OK  Elastic (${info.title}) -> ${path.relative(process.cwd(), file)}`);
    return [
      {
        source: "elastic",
        id: "caa52565-fcc5-4eeb-8908-6b98946ca95f",
        name: info.title,
        image: "/assets/badges/elastic-enabled-technical-support-contact.png",
        verifyUrl: ELASTIC_BADGE_URL,
      },
    ];
  } catch (err) {
    console.error(`  FALHA Elastic: ${err.message}`);
    return [];
  } finally {
    await browser.close();
  }
}

console.log("[BADGES] Credly");
const a = await credly().catch((e) => (console.error("  FALHA Credly:", e.message), []));
console.log("[BADGES] Elastic");
const b = await elastic();
fs.writeFileSync(path.resolve("scripts/badges-snapshot.json"), JSON.stringify([...a, ...b], null, 2), "utf-8");
console.log(`\n[CONCLUÍDO] ${a.length + b.length} badges em ${path.relative(process.cwd(), outDir)}`);
