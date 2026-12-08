/**
 * Gera public/assets/images/og-lab.png (1200x630): capa de compartilhamento do /lab para LinkedIn/WhatsApp.
 * Uso: node scripts/generate-lab-og.mjs   (requer Playwright + chromium instalados)
 */
import path from "node:path";
import { chromium } from "playwright";

const out = path.resolve("public/assets/images/og-lab.png");

const chips = [
  ["C# / .NET", "#8B6CFF"],
  ["Python", "#FFD43B"],
  ["TypeScript", "#3B8EEA"],
  ["Elastic / KQL", "#00BFB3"],
  ["SQL", "#4FC3F7"],
  ["OpenTelemetry", "#F5A800"],
  ["RabbitMQ", "#FF6600"],
];

const rows = [
  ["10:42:03.540", "pedidos-api", 503, "2310"],
  ["10:42:11.002", "pedidos-api", 500, "870"],
  ["10:42:14.233", "pedidos-api", 502, "1480"],
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;600&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;overflow:hidden;background:#09090B;color:#f4f4f5;font-family:Inter,sans-serif;position:relative}
.bg{position:absolute;inset:0;background:
 radial-gradient(50% 60% at 12% 0%,rgba(56,189,248,.20),transparent 60%),
 radial-gradient(40% 50% at 100% 100%,rgba(255,102,0,.14),transparent 60%),
 linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/40px 40px,
 linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px) 0 0/40px 40px}
.wrap{position:relative;display:grid;grid-template-columns:1.05fr .95fr;gap:40px;padding:56px 60px;height:100%}
.mono{font-family:'JetBrains Mono',monospace}
.kicker{font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#38BDF8;display:flex;align-items:center;gap:12px}
.dot{width:10px;height:10px;border-radius:50%;background:#38BDF8;box-shadow:0 0 14px #38BDF8}
h1{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:74px;line-height:1;letter-spacing:-.035em;margin-top:22px}
h1 span{color:#38BDF8}
p.sub{margin-top:22px;font-size:21px;line-height:1.45;color:#a1a1aa;max-width:520px}
.chips{display:flex;flex-wrap:wrap;gap:9px;margin-top:28px;max-width:540px}
.chip{font-family:'JetBrains Mono',monospace;font-size:14px;padding:7px 13px;border-radius:999px;border:1px solid;background:rgba(255,255,255,.03)}
.foot{position:absolute;left:60px;bottom:40px;display:flex;align-items:center;gap:14px;font-size:16px;color:#a1a1aa}
.mono-badge{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#38BDF8,#0EA5E9);color:#09090B;font-family:'Space Grotesk';font-weight:700;font-size:14px}
.card{border:1px solid rgba(255,255,255,.1);border-radius:18px;background:#0a0e14;overflow:hidden;box-shadow:0 30px 80px -30px rgba(0,191,179,.35)}
.bar{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(0,0,0,.4);font-size:13px;color:#d4d4d8}
.q{margin:14px 16px;padding:11px 14px;border-radius:11px;border:1px solid #00BFB3;background:rgba(0,0,0,.4);font-size:14px;color:#e0f2fe}
.q b{color:#00BFB3;font-weight:600}
table{width:100%;border-collapse:collapse;font-size:13px}
td{padding:8px 16px;border-top:1px solid rgba(255,255,255,.05)}
.s5{color:#fda4af;border:1px solid rgba(251,113,133,.35);background:rgba(251,113,133,.1);border-radius:4px;padding:1px 6px}
.ok{margin:10px 16px 14px;font-size:13px;color:#6ee7b7}
.flow{margin-top:18px;border:1px solid rgba(255,255,255,.1);border-radius:18px;background:#0a0e14;padding:18px 16px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.node{font-family:'Space Grotesk';font-weight:500;font-size:14px;padding:10px 12px;border-radius:11px;border:1px solid;background:#0D1117;white-space:nowrap}
.arrow{flex:1;height:2px;background:repeating-linear-gradient(90deg,var(--c) 0 6px,transparent 6px 12px);box-shadow:0 0 8px var(--c)}
</style></head><body><div class="bg"></div>
<div class="wrap">
  <div>
    <p class="kicker mono"><span class="dot"></span>/lab · 100% no navegador</p>
    <h1>Lab Interativo<br>de <span>Engenharia</span></h1>
    <p class="sub">7 desafios rápidos: código, KQL num mini-Kibana, SQL, traces do OpenTelemetry e um simulador de fila com Retry e DLQ.</p>
    <div class="chips">${chips.map(([n, c]) => `<span class="chip" style="color:${c};border-color:${c}66">${n}</span>`).join("")}</div>
  </div>
  <div style="padding-top:6px">
    <div class="card">
      <div class="bar mono"><span style="color:#00BFB3">●</span> Discover <span style="color:#52525b">· logs-servicos-*</span><span style="margin-left:auto">3 hits</span></div>
      <div class="q mono"><b>service.name</b>: "pedidos-api" and <b>http.status</b> &gt;= 500</div>
      <table class="mono">${rows.map((r) => `<tr><td style="color:#71717a">${r[0]}</td><td style="color:#bae6fd">${r[1]}</td><td><span class="s5">${r[2]}</span></td><td style="color:#fde68a">${r[3]} ms</td></tr>`).join("")}</table>
      <p class="ok mono">✓ Desafio 4 concluído</p>
    </div>
    <div class="flow">
      <span class="node" style="border-color:#38BDF8aa">Publisher</span>
      <span class="arrow" style="--c:#38BDF8"></span>
      <span class="node" style="border-color:#FF6600aa">Fila</span>
      <span class="arrow" style="--c:#F59E0B"></span>
      <span class="node" style="border-color:#F59E0Baa">Retry 3/3</span>
      <span class="arrow" style="--c:#F87171"></span>
      <span class="node" style="border-color:#F87171aa;color:#fca5a5">DLQ</span>
    </div>
  </div>
</div>
<div class="foot"><span class="mono-badge">MS</span><span><b style="color:#fff;font-weight:500">Matheus Sant Ana</b> · matheussantanadev-imvsx.web.app/lab</span></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, type: "png" });
await browser.close();
console.log(`[OK] ${out}`);
