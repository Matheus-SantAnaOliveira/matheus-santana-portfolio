/**
 * Testes de ponta a ponta do site exportado (/out), num Chromium real (Playwright).
 *
 *   npm run build && npm run test:e2e
 *
 * O servidor local imita o Firebase Hosting: cleanUrls, 404.html com status 404 e os MESMOS headers do
 * firebase.json (inclusive a Content-Security-Policy) — assim uma CSP quebrada aparece aqui, antes do deploy.
 * Cobre: carregamento sem erros/violações de CSP em todas as rotas, rolagem horizontal, PT/EN, 404, sitemap,
 * os 7 desafios do Lab + eventos do GA4, abas por teclado, certificações, banner de cookies e acessibilidade (axe).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const FIREBASE = JSON.parse(fs.readFileSync(path.join(ROOT, "firebase.json"), "utf8")).hosting;
const PORT = Number(process.env.E2E_PORT || 4801);
const BASE = `http://localhost:${PORT}`;

if (!fs.existsSync(path.join(OUT, "index.html"))) {
  console.error("✗ /out não existe — rode `npm run build` antes.");
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Servidor estilo Firebase Hosting                                    */
/* ------------------------------------------------------------------ */
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".pdf": "application/pdf", ".ico": "image/x-icon",
};
const globToRe = (g) =>
  new RegExp(`^${g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*")}$`);
const HEADER_RULES = FIREBASE.headers.map((h) => ({ re: globToRe(h.source), headers: h.headers }));

function resolveFile(urlPath) {
  const p = decodeURIComponent(urlPath);
  const candidates = p === "/" ? ["index.html"] : [p, `${p}.html`, path.join(p, "index.html")];
  for (const c of candidates) {
    const f = path.join(OUT, c);
    if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  const file = resolveFile(urlPath);
  const headers = {};
  for (const r of HEADER_RULES) if (r.re.test(urlPath)) for (const h of r.headers) headers[h.key] = h.value;
  const target = file ?? path.join(OUT, "404.html");
  res.writeHead(file ? 200 : 404, { ...headers, "content-type": TYPES[path.extname(target)] || "application/octet-stream" });
  fs.createReadStream(target).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

/* ------------------------------------------------------------------ */
/* Mini test runner                                                    */
/* ------------------------------------------------------------------ */
const results = [];
async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ✓ ${name} (${Date.now() - t0}ms)`);
  } catch (e) {
    results.push({ name, ok: false, err: e });
    console.log(`  ✗ ${name}\n      ${String(e?.message ?? e).split("\n").join("\n      ")}`);
  }
}
function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}

const browser = await chromium.launch();

/** Abre uma página coletando erros de JS, erros de console e violações de CSP. */
async function open(url, { width = 1440, height = 900, mobile = false, consent = "denied", init, reducedMotion } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion });
  if (consent) await ctx.addInitScript((c) => { try { localStorage.setItem("ms-cookie-consent", c); } catch {} }, consent);
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const problems = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    const txt = m.text();
    if (m.type() === "error" && !/Failed to load resource.*404/.test(txt)) problems.push(`console: ${txt}`);
    if (/Content Security Policy|Refused to/.test(txt)) problems.push(`CSP: ${txt}`);
  });
  const resp = await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, ctx, problems, status: resp?.status() };
}

const ROUTES = ["/", "/en", "/lab", "/projetos/f1-telemetry", "/projetos/mecatron-ea", "/en/projetos/convite-facil", "/en/projetos/chatbot-elasticsearch"];

console.log("\nRotas, CSP e layout");
for (const route of ROUTES) {
  await test(`${route} carrega sem erros nem violações de CSP`, async () => {
    const { ctx, problems, status } = await open(route);
    await ctx.close();
    expect(status === 200, `status ${status}`);
    expect(problems.length === 0, problems.join("\n"));
  });
}

for (const [w, h, mobile] of [[390, 844, true], [768, 1024, true], [1440, 900, false]]) {
  await test(`sem rolagem horizontal em ${w}px (/, /en, /lab, case)`, async () => {
    for (const route of ["/", "/en", "/lab", "/projetos/f1-telemetry", "/projetos/moldevo3d"]) {
      const { page, ctx } = await open(route, { width: w, height: h, mobile });
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      await ctx.close();
      expect(sw <= w, `${route}: scrollWidth ${sw} > ${w}`);
    }
  });
}

await test("CSP do Lab permite os desafios e a do site não tem unsafe-eval", async () => {
  const csp = async (u) => (await fetch(BASE + u)).headers.get("content-security-policy") ?? "";
  const site = await csp("/");
  const lab = await csp("/lab");
  expect(site.includes("default-src 'self'") && !site.includes("unsafe-eval"), `CSP do site: ${site}`);
  expect(lab.includes("'unsafe-eval'"), `CSP do lab: ${lab}`);
  expect((await csp("/en/projetos/delalume")).length > 0, "case em inglês sem CSP");
});

await test("rota inexistente responde 404 com a página personalizada", async () => {
  const { page, ctx, status } = await open("/nao-existe-mesmo");
  const h1 = await page.locator("h1").textContent();
  await ctx.close();
  expect(status === 404, `status ${status}`);
  expect(/não existe/.test(h1 ?? ""), `h1: ${h1}`);
});

await test("sitemap.xml lista home, /en, /lab e os 14 cases com hreflang", async () => {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length === 17, `${locs.length} URLs`);
  expect(xml.includes('hreflang="en"'), "sem hreflang");
});

console.log("\nIdiomas");
await test("/en está em inglês, com lang=en e link de volta para o português", async () => {
  const { page, ctx } = await open("/en");
  const h1 = (await page.locator("h1").innerText()).replace(/\s+/g, " ");
  const lang = await page.evaluate(() => document.documentElement.lang);
  const hreflang = await page.locator('link[rel="alternate"][hreflang="pt-BR"]').count();
  await page.getByRole("link", { name: "Ver em português" }).first().click();
  await page.waitForURL(`${BASE}/`);
  const ptH1 = await page.locator("h1").innerText();
  await ctx.close();
  expect(/Back‑end, Cloud & Observability Engineer/.test(h1), `h1: ${h1}`);
  expect(lang === "en", `lang=${lang}`);
  expect(hreflang === 1, "sem <link hreflang=pt-BR>");
  expect(/Observabilidade/.test(ptH1), `pt h1: ${ptH1}`);
});

await test("case em inglês mostra o conteúdo traduzido e troca para a versão em português", async () => {
  const { page, ctx } = await open("/en/projetos/f1-telemetry");
  const h1 = await page.locator("h1").innerText();
  const hasArch = await page.getByRole("heading", { name: "From input data to result" }).count();
  await page.getByRole("link", { name: "Ver em português" }).first().click();
  await page.waitForURL(`${BASE}/projetos/f1-telemetry`);
  const ptH1 = await page.locator("h1").innerText();
  await ctx.close();
  expect(/F1 Telemetry & Race Analysis/.test(h1), `h1: ${h1}`);
  expect(hasArch === 1, "sem seção de arquitetura");
  expect(/Telemetria & Análise/.test(ptH1), `pt h1: ${ptH1}`);
});

console.log("\nHome");
await test("links de seção rolam até a seção sem deixar #âncora na URL", async () => {
  const { page, ctx } = await open("/", { reducedMotion: "reduce" });
  await page.getByRole("link", { name: "Ver projetos" }).first().click();
  await page.waitForTimeout(400);
  const urlHome = page.url();
  const top = await page.evaluate(() => Math.round(document.getElementById("engenharia").getBoundingClientRect().top));
  await ctx.close();
  expect(urlHome === `${BASE}/`, `URL na home: ${urlHome}`);
  expect(Math.abs(top) < 140, `seção fora do lugar: top=${top}`);

  // vindo de outra página (/lab → /#contato): chega na seção e a URL fica limpa
  const lab = await open("/lab", { reducedMotion: "reduce" });
  await lab.page.goto(`${BASE}/#contato`, { waitUntil: "networkidle" });
  await lab.page.waitForTimeout(400);
  const urlFromLab = lab.page.url();
  const contato = await lab.page.evaluate(() => Math.round(document.getElementById("contato").getBoundingClientRect().top));
  await lab.ctx.close();
  expect(urlFromLab === `${BASE}/`, `URL vinda de fora: ${urlFromLab}`);
  expect(Math.abs(contato) < 200, `contato fora do lugar: top=${contato}`);
});

await test("cards de engenharia e produtos levam às páginas de case", async () => {
  const { page, ctx } = await open("/");
  const eng = await page.locator('#engenharia a[href="/projetos/f1-telemetry"]').count();
  const prod = await page.locator('#produtos a[href="/projetos/convite-facil"]').count();
  await ctx.close();
  expect(eng === 1 && prod === 1, `eng=${eng} prod=${prod}`);
});

await test("certificações: a área acompanha a altura da aba ativa", async () => {
  const { page, ctx } = await open("/");
  const sec = page.locator("#certificacoes");
  await sec.scrollIntoViewIfNeeded();
  const h = async () => Math.round((await page.locator(".ltabs__panels").boundingBox()).height);
  const aws = await h();
  await sec.getByRole("tab", { name: /Roadmap/ }).click();
  await page.waitForTimeout(800);
  const road = await h();
  await ctx.close();
  expect(road < aws, `aws ${aws}px, roadmap ${road}px`);
});

await test("banner de cookies é compacto no celular", async () => {
  const { page, ctx } = await open("/", { width: 390, height: 844, mobile: true, consent: null });
  const box = await page.locator('[aria-label="Consentimento de cookies"]').boundingBox();
  await ctx.close();
  expect(box && box.height < 80, `altura ${box?.height}`);
});

await test("hero monta só a variante visível (carrossel no celular, leque no desktop)", async () => {
  const m = await open("/", { width: 390, height: 844, mobile: true });
  const mob = await m.page.locator(".hero-slot").count();
  await m.ctx.close();
  const d = await open("/");
  const desk = await d.page.locator(".hero-slot").count();
  await d.ctx.close();
  expect(mob === 0 && desk === 5, `mobile=${mob} desktop=${desk}`);
});

console.log("\nLab");
await test("os 7 desafios completam, disparam os eventos do GA4 e liberam o compartilhamento", async () => {
  const { page, ctx, problems } = await open("/lab", {
    init: () => {
      window.__ev = [];
      window.gtag = (...a) => window.__ev.push(a);
    },
  });
  const runCode = () => page.locator("#desafios").getByRole("button", { name: "Executar / Validar" }).click();
  const fill = (n, v) => page.locator('input[aria-label^="Lacuna"]').nth(n).fill(v);
  await fill(0, "e.Status >= 500");
  await runCode();
  await page.getByRole("tab", { name: /Python/ }).click();
  await fill(0, 'i["qtd"] < i["minimo"]');
  await runCode();
  await page.getByRole("tab", { name: /TypeScript/ }).click();
  await fill(0, 'os.status === "pronta"');
  await fill(1, "os.codigo");
  await runCode();
  await page.locator("#kql-input").fill('service.name: "pedidos-api" and http.status >= 500');
  await page.waitForTimeout(150);
  await page.locator("#kql-input").fill('env: "prod" and response.time_ms > 800');
  await page.waitForTimeout(150);
  await page.locator("#sql-editor").fill("SELECT codigo, cliente FROM ordens_servico WHERE status = 'aguardando_aprovacao' AND dias_aberta > 3 ORDER BY dias_aberta DESC");
  await page.locator("#sql").getByRole("button", { name: "Executar / Validar" }).click();
  await page.locator("#trace").getByRole("button", { name: /SELECT estoque/ }).first().click();
  await page.waitForTimeout(200);
  const label = await page.locator("text=/desafios concluídos/").first().textContent();
  const share = await page.getByRole("link", { name: "Compartilhar no LinkedIn" }).getAttribute("href");
  const events = await page.evaluate(() => window.__ev.filter((a) => a[0] === "event").map((a) => a[1]));
  await ctx.close();
  expect(/7\s*\/\s*7/.test(label ?? ""), `progresso: ${label}`);
  expect(share?.startsWith("https://www.linkedin.com/sharing/share-offsite/?url="), `share: ${share}`);
  expect(events.filter((e) => e === "lab_challenge_complete").length === 7 && events.includes("lab_all_complete"), events.join(","));
  expect(problems.length === 0, problems.join("\n"));
});

await test("SQL: dá dicas específicas para respostas quase certas", async () => {
  const { page, ctx } = await open("/lab");
  const run = async (q) => {
    await page.locator("#sql-editor").fill(q);
    await page.locator("#sql").getByRole("button", { name: "Executar / Validar" }).click();
    return (await page.locator("#sql [aria-live=polite] p").last().textContent()) ?? "";
  };
  const dq = await run('SELECT codigo FROM ordens_servico WHERE status = "x"');
  const ge = await run("SELECT codigo, cliente FROM ordens_servico WHERE status = 'aguardando_aprovacao' AND dias_aberta >= 3 ORDER BY dias_aberta DESC");
  const inj = await run("DROP TABLE ordens_servico");
  await ctx.close();
  expect(/aspas simples/.test(dq), dq);
  expect(/OS-1043/.test(ge), ge);
  expect(/^✗/.test(inj.trim()), inj);
});

await test("abas de código respondem às setas do teclado", async () => {
  const { page, ctx } = await open("/lab");
  await page.getByRole("tab", { name: /C#/ }).focus();
  await page.keyboard.press("ArrowRight");
  const sel = await page.getByRole("tab", { name: /Python/ }).getAttribute("aria-selected");
  const focused = await page.evaluate(() => document.activeElement?.id);
  await page.keyboard.press("End");
  const last = await page.getByRole("tab", { name: /TypeScript/ }).getAttribute("aria-selected");
  await ctx.close();
  expect(sel === "true" && focused === "code-tab-python" && last === "true", `sel=${sel} focus=${focused} end=${last}`);
});

await test("simulador de fila: mensagem com falha vai para a DLQ e volta com redrive", async () => {
  const { page, ctx } = await open("/lab");
  const sim = page.locator("#mensageria");
  await sim.scrollIntoViewIfNeeded();
  await sim.getByRole("button", { name: /Publicar Mensagem com Falha/ }).click();
  await page.waitForFunction(() => /1 morta/.test(document.querySelector("#mensageria")?.textContent ?? ""), null, { timeout: 15000 });
  await sim.getByRole("button", { name: /Redrive/ }).click();
  await page.waitForFunction(() => /1 confirmada/.test(document.querySelector("#mensageria")?.textContent ?? ""), null, { timeout: 15000 });
  await ctx.close();
});

// Com "reduzir movimento" as animações de entrada (linha do tempo que acende com a rolagem, revelações) já
// mostram o estado final — o contraste é medido no texto como ele fica para quem lê, não no meio do fade.
console.log("\nAcessibilidade (axe-core: violações sérias e críticas)");
for (const route of ["/", "/en", "/lab", "/projetos/f1-telemetry", "/projetos/convite-facil", "/nao-existe"]) {
  await test(`${route} sem violações sérias/críticas`, async () => {
    const { page, ctx } = await open(route, { reducedMotion: "reduce" });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.addScriptTag({ content: AXE });
    const res = await page.evaluate(async () =>
      // eslint-disable-next-line no-undef
      (await axe.run(document, { resultTypes: ["violations"] })).violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.length}× — ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`),
    );
    await ctx.close();
    expect(res.length === 0, res.join("\n"));
  });
}

await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passaram${failed.length ? ` — ${failed.length} falharam` : ""}.`);
process.exit(failed.length ? 1 : 0);
