/**
 * Captura screenshots desktop (1440x900) e mobile (390x844 @3x) dos 4 sites em produção
 * e extrai título, descrição e textos principais.
 *
 * Uso: node scripts/capture-sites.mjs            (todos os sites)
 *      node scripts/capture-sites.mjs mecatronea (só os ids informados; o snapshot dos demais é preservado)
 * Requer: npx playwright install chromium (na primeira vez)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const outDir = path.resolve("public/assets/projects");
fs.mkdirSync(outDir, { recursive: true });

const SITES = [
  { id: "convitefacil", name: "Convite Fácil", url: "https://convitefacilapp.com.br/" },
  { id: "delalume", name: "DelaLume", url: "https://delalume.web.app/" },
  { id: "moldevo3d", name: "Moldevo 3D", url: "https://moldevo3d.web.app/" },
  // desktopScale 2: print desktop em alta resolução (o mobile já sai @3x)
  { id: "mecatronea", name: "Mecatron EA", url: "https://mecatronea.web.app/", desktopScale: 2 },
];

const only = process.argv.slice(2);
const TARGETS = only.length ? SITES.filter((s) => only.includes(s.id)) : SITES;

async function run() {
  let chromium;
  try {
    const pw = await import("playwright");
    chromium = pw.chromium;
  } catch {
    console.error("\n[ERRO] Playwright não encontrado.");
    console.error("Execute uma única vez: npm i -D playwright && npx playwright install chromium\n");
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: true });
  const snapshots = [];

  for (const site of TARGETS) {
    console.log(`\n[CAPTURANDO] ${site.name} -> ${site.url}`);
    try {
      const desktopContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: site.desktopScale ?? 1,
      });
      const page = await desktopContext.newPage();
      await page.goto(site.url, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(1500);

      const desktopFile = path.join(outDir, `${site.id}-desktop.png`);
      await page.screenshot({ path: desktopFile, fullPage: false });

      // Print longo (até 4200px) em JPEG para rolar dentro do "Navegador com Abas de Projetos"
      await page.evaluate(async () => {
        // força carregamento de imagens lazy rolando a página
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(800);
      const fullHeight = Math.min(
        4200,
        await page.evaluate(() => document.documentElement.scrollHeight),
      );
      const fullFile = path.join(outDir, `${site.id}-full.jpg`);
      // o print longo sempre sai em 1x (rola dentro da janela; 2x ficaria pesado demais)
      await page.screenshot({
        scale: "css",
        path: fullFile,
        type: "jpeg",
        quality: 70,
        fullPage: true,
        clip: { x: 0, y: 0, width: 1440, height: fullHeight },
      });

      const metadata = await page.evaluate(() => {
        const title = document.title || "";
        const metaDesc =
          document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
        const h1 = document.querySelector("h1")?.textContent?.trim() || "";
        const h2s = Array.from(document.querySelectorAll("h2"))
          .slice(0, 6)
          .map((el) => el.textContent?.trim())
          .filter(Boolean);
        return { title, metaDesc, h1, h2s };
      });

      await desktopContext.close();

      const mobileContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
      });
      const mobilePage = await mobileContext.newPage();
      await mobilePage.goto(site.url, { waitUntil: "networkidle", timeout: 45000 });
      await mobilePage.waitForTimeout(1200);

      const mobileFile = path.join(outDir, `${site.id}-mobile.png`);
      await mobilePage.screenshot({ path: mobileFile, fullPage: false });
      await mobileContext.close();

      snapshots.push({
        ...site,
        capturedAt: new Date().toISOString(),
        desktopScreenshot: `/assets/projects/${site.id}-desktop.webp`,
        mobileScreenshot: `/assets/projects/${site.id}-mobile.webp`,
        fullScreenshot: `/assets/projects/${site.id}-full.webp`,
        metadata,
      });

      console.log(`  OK: ${desktopFile}`);
      console.log(`  OK: ${mobileFile}`);
    } catch (err) {
      console.error(`  [FALHA] ${site.name}:`, err.message);
      snapshots.push({ ...site, error: err.message });
    }
  }

  await browser.close();

  const reportPath = path.resolve("scripts/sites-snapshot.json");
  // mescla com o snapshot anterior para não perder os sites que não foram recapturados
  let previous = [];
  try {
    previous = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
  } catch {
    previous = [];
  }
  const merged = SITES.map(
    (s) => snapshots.find((n) => n.id === s.id) ?? previous.find((p) => p.id === s.id),
  ).filter(Boolean);
  fs.writeFileSync(reportPath, JSON.stringify(merged, null, 2), "utf-8");
  console.log(`\n[CONCLUÍDO] Relatório salvo em ${reportPath}`);
}

run();
