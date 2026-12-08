/**
 * Gera assets derivados para o portfólio (rodar com: node scripts/generate-assets.mjs)
 *  - public/assets/projects/f1-telemetry-desktop.jpg  → recorte do dashboard real (carrossel RaceCtrl em E:\F1 - Programa\output)
 *  - public/assets/images/og-cover.png                 → capa 1200x630 para LinkedIn/WhatsApp
 *  - public/assets/cv/Curriculo-Matheus-Sant-Ana.pdf   → cópia do CV com nome seguro para URL
 * Requer Playwright (npm i -D playwright && npx playwright install chromium).
 * Nunca lê arquivos .bin do MecatronApp.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(".");
const projectsDir = path.join(root, "public/assets/projects");
const imagesDir = path.join(root, "public/assets/images");
const cvDir = path.join(root, "public/assets/cv");

const F1_SLIDE = "E:\\F1 - Programa\\output\\linkedin_carousel_pages\\02_RaceCtrl_Carrossel.png";

const browser = await chromium.launch();

// 1) Recorte do dashboard F1 (região da tela dentro do slide 1080x1350)
if (fs.existsSync(F1_SLIDE)) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  // Abre o PNG diretamente (file:// não carrega dentro de setContent/about:blank)
  await page.goto(pathToFileURL(F1_SLIDE).href);
  await page.addStyleTag({ content: "html,body{margin:0;background:#0b1114} img{display:block;margin:0!important}" });
  await page.screenshot({
    path: path.join(projectsDir, "f1-telemetry-desktop.jpg"),
    type: "jpeg",
    quality: 82,
    clip: { x: 62, y: 430, width: 958, height: 598 },
  });
  await page.close();
  console.log("[OK] f1-telemetry-desktop.jpg");
} else {
  console.log("[PULADO] Slide F1 não encontrado:", F1_SLIDE);
}

// 2) Capa Open Graph
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<!doctype html><html><head><meta charset="utf-8">
<style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#09090B;color:#f4f4f5;font-family:'Segoe UI',system-ui,sans-serif;position:relative;overflow:hidden}
  .grid{position:absolute;inset:0;background-image:radial-gradient(circle at 78% 10%,rgba(56,189,248,.22),transparent 45%),linear-gradient(to right,rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.04) 1px,transparent 1px);background-size:100% 100%,48px 48px,48px 48px}
  .wrap{position:relative;padding:72px 80px;height:100%;display:flex;flex-direction:column}
  .tag{font:600 18px/1 Consolas,monospace;letter-spacing:.22em;color:#38BDF8;text-transform:uppercase}
  h1{margin-top:28px;font-size:74px;line-height:1;font-weight:800;letter-spacing:-.03em}
  p{margin-top:22px;font-size:28px;line-height:1.35;color:#a1a1aa;max-width:900px}
  .row{margin-top:auto;display:flex;gap:14px;flex-wrap:wrap}
  .chip{padding:12px 18px;border-radius:999px;border:1px solid rgba(56,189,248,.35);background:rgba(56,189,248,.08);font:600 20px/1 Consolas,monospace;color:#e0f2fe}
  .gold{border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.1);color:#FBBF24}
</style></head><body><div class="grid"></div><div class="wrap">
  <div class="tag">Back-end · Cloud · Observabilidade</div>
  <h1>Matheus Sant Ana</h1>
  <p>C#/.NET, RabbitMQ, Elasticsearch e AWS em produção — e produtos web do zero ao ar.</p>
  <div class="row">
    <span class="chip">5B+ docs indexados</span>
    <span class="chip">+400 GB migrados p/ AWS</span>
    <span class="chip">~1 TB/mês de tráfego</span>
    <span class="chip gold">Destaque Avalia 2025</span>
  </div>
</div></body></html>`);
await og.screenshot({ path: path.join(imagesDir, "og-cover.png") });
await og.close();
console.log("[OK] og-cover.png");

await browser.close();

// 3) CV com nome seguro para URL
const cvTarget = path.join(cvDir, "Curriculo-Matheus-Sant-Ana.pdf");
if (!fs.existsSync(cvTarget)) {
  const source = fs.readdirSync(cvDir).find((f) => f.toLowerCase().endsWith(".pdf"));
  if (source) {
    fs.copyFileSync(path.join(cvDir, source), cvTarget);
    console.log("[OK] CV copiado de", source);
  } else {
    console.log("[PULADO] Nenhum PDF de CV encontrado em public/assets/cv");
  }
}
