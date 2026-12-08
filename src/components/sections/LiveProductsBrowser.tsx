"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CreditCard, Lock, Monitor, RotateCw, Smartphone } from "lucide-react";
import { useContent, useLocalePath, useT } from "@/i18n/LocaleProvider";
import { SmartImage } from "@/components/ui/SmartImage";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";

/**
 * VAULT: components-vault/11-navegador-com-abas-de-projetos
 * Janela de navegador de vidro sobre um "céu" escuro com brilho azul. Cada aba é um site em produção:
 * ao trocar, o endereço é digitado na barra, a linha de carregamento corre e o site aparece.
 * Dá para rolar o print real (capturado por scripts/capture-sites.mjs) dentro da janela, alternar para a
 * versão celular, e a janela inclina levemente em 3D com o mouse. O painel embaixo mostra o projeto.
 * O cursor de demonstração automático do original foi omitido de propósito (menos JS e nada se mexendo sozinho).
 */

export function LiveProductsBrowser() {
  const { LIVE_PRODUCTS } = useContent();
  const t = useT();
  const lp = useLocalePath();
  const reduced = usePrefersReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  // < md: sempre a captura mobile (o print desktop ficaria espremido); o toggle só aparece do md para cima
  const isSmall = useMediaQuery("(max-width: 767px)");
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(LIVE_PRODUCTS[0]?.domain ?? "");
  const [loading, setLoading] = useState(0); // 0..100
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const product = LIVE_PRODUCTS[index];
  const shownDevice = isSmall ? "mobile" : device;

  // Mantém a aba ativa visível na barra rolável (mobile)
  useEffect(() => {
    const tab = tabRefs.current[index];
    const bar = tab?.parentElement;
    if (!tab || !bar || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [index, reduced]);

  // Digita o endereço + barra de carregamento ao trocar de aba
  useEffect(() => {
    if (!product) return;
    viewportRef.current?.scrollTo({ top: 0 });
    if (reduced) {
      setTyped(product.domain);
      setLoading(100);
      return;
    }
    let i = 0;
    setTyped("");
    setLoading(0);
    const typer = window.setInterval(() => {
      i += 1;
      setTyped(product.domain.slice(0, i));
      if (i >= product.domain.length) {
        window.clearInterval(typer);
        setLoading(100);
      }
    }, 22);
    return () => window.clearInterval(typer);
  }, [product, reduced]);

  // Inclinação 3D suave com o mouse
  useEffect(() => {
    const stage = stageRef.current;
    const win = windowRef.current;
    if (!stage || !win || reduced || !finePointer) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        win.style.transform = `rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      win.style.transform = "rotateY(0deg) rotateX(0deg)";
    };
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced, finePointer]);

  const select = (i: number, focus = false) => {
    setIndex(i);
    if (focus) tabRefs.current[i]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = LIVE_PRODUCTS.length;
    const map: Record<string, number> = {
      ArrowRight: (index + 1) % n,
      ArrowLeft: (index - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true);
  };

  if (!product) return null;
  const ready = loading >= 100;

  return (
    <section id="produtos" className="relative overflow-hidden border-b border-white/5 py-24 sm:py-32">
      {/* "céu" escuro */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgba(56,189,248,0.12),transparent_60%),radial-gradient(50%_40%_at_90%_80%,rgba(14,165,233,0.10),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-10 grid items-end gap-6 sm:mb-14 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Produtos em produção", "Products in production")}</p>
            <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5.4vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
              {t("Do zero até o domínio no ar.", "From zero to a live domain.")}
            </h2>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-zinc-400 sm:text-base">
            {t(
              "Quatro produtos web que concebi, construí e publiquei — com pagamento real integrado onde o negócio pede. Role dentro da janela para ver o site real.",
              "Four web products I conceived, built and shipped — with real payments integrated where the business needs them. Scroll inside the window to see the real site.",
            )}
          </p>
        </header>

        <div ref={stageRef} className="[perspective:1600px]">
          <div
            ref={windowRef}
            className="overflow-hidden rounded-2xl border border-white/10 bg-graphite/80 shadow-[0_40px_120px_-40px_rgba(56,189,248,0.25),0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-transform duration-300 ease-out"
          >
            {/* Abas */}
            <div className="flex items-end gap-2 border-b border-white/[0.07] bg-black/40 px-3 pt-3">
              <span className="mb-3 mr-2 hidden gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]/80" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]/80" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
              </span>
              <div role="tablist" aria-label={t("Sites em produção", "Live sites")} className="thin-scroll flex min-w-0 flex-1 gap-1 overflow-x-auto overscroll-x-contain whitespace-nowrap">
                {LIVE_PRODUCTS.map((p, i) => (
                  <button
                    key={p.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    id={`browser-tab-${p.id}`}
                    aria-selected={i === index}
                    aria-controls="browser-panel"
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={onTabKey}
                    className={`flex min-h-10 shrink-0 items-center gap-2 rounded-t-xl px-4 text-sm transition-colors ${
                      i === index ? "bg-graphite text-white" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-md font-mono text-[10px] font-bold ${
                        i === index ? "bg-electric text-obsidian" : "bg-white/10 text-zinc-400"
                      }`}
                      aria-hidden="true"
                    >
                      {p.name.charAt(0)}
                    </span>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Barra de endereço */}
            <div className="relative flex items-center gap-2 border-b border-white/[0.07] bg-graphite px-3 py-2.5">
              <RotateCw size={14} className={`shrink-0 text-zinc-500 ${!ready ? "animate-spin" : ""}`} aria-hidden="true" />
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-black/40 px-3.5 py-1.5 font-mono text-xs text-zinc-300">
                <Lock size={12} className="shrink-0 text-electric" aria-hidden="true" />
                <span className="truncate">
                  https://{typed}
                  {!ready && <span className="ml-px inline-block h-3 w-px translate-y-0.5 bg-electric" style={{ animation: "blink-caret 1s steps(1) infinite" }} />}
                </span>
              </div>
              <div className="hidden shrink-0 rounded-full bg-black/40 p-0.5 md:flex" role="group" aria-label={t("Versão exibida", "Displayed version")}>
                <button
                  type="button"
                  aria-pressed={device === "desktop"}
                  onClick={() => setDevice("desktop")}
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors ${device === "desktop" ? "bg-white/10 text-white" : "text-zinc-500"}`}
                  aria-label={t("Ver versão desktop", "Show desktop version")}
                >
                  <Monitor size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-pressed={device === "mobile"}
                  onClick={() => setDevice("mobile")}
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors ${device === "mobile" ? "bg-white/10 text-white" : "text-zinc-500"}`}
                  aria-label={t("Ver versão celular", "Show mobile version")}
                >
                  <Smartphone size={14} aria-hidden="true" />
                </button>
              </div>
              <span
                className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-electric-glow to-electric shadow-[0_0_8px_#38BDF8] transition-[width,opacity] duration-700 ease-out"
                style={{ width: `${loading}%`, opacity: ready ? 0 : 1 }}
                aria-hidden="true"
              />
            </div>

            {/* Viewport do site */}
            <div
              ref={viewportRef}
              id="browser-panel"
              role="tabpanel"
              aria-labelledby={`browser-tab-${product.id}`}
              tabIndex={0}
              className={`thin-scroll relative overflow-y-auto overscroll-contain bg-black ${
                shownDevice === "mobile" ? "aspect-[4/5] md:aspect-[16/10]" : "aspect-[16/10]"
              }`}
            >
              <div className={`transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                {shownDevice === "desktop" ? (
                  <SmartImage
                    key={`${product.id}-full`}
                    src={product.fullScreenshot}
                    alt={`${t("Página inicial de", "Home page of")} ${product.name} (${product.domain})`}
                    width={1440}
                    height={4200}
                    className="block h-auto w-full"
                    fallback={
                      <SmartImage
                        src={product.desktopScreenshot}
                        alt={`${t("Página inicial de", "Home page of")} ${product.name}`}
                        width={1440}
                        height={900}
                        className="block h-auto w-full"
                        fallback={
                          <div className="grid aspect-[16/10] place-items-center font-mono text-sm text-zinc-500">
                            {product.domain}
                          </div>
                        }
                      />
                    }
                  />
                ) : (
                  <div className="grid min-h-full place-items-center bg-[radial-gradient(circle_at_50%_30%,rgba(56,189,248,0.12),transparent_60%)] py-8">
                    <div className="w-[min(68%,300px)] overflow-hidden rounded-[30px] border-[6px] border-zinc-800 bg-black shadow-2xl">
                      <SmartImage
                        key={`${product.id}-mobile`}
                        src={product.mobileScreenshot}
                        alt={`${product.name} ${t("no celular", "on mobile")}`}
                        width={780}
                        height={1688}
                        className="block h-auto w-full"
                        fallback={<div className="grid aspect-[390/844] place-items-center text-xs text-zinc-500">{product.name}</div>}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Painel do projeto */}
        <div className="mt-6 grid gap-6 rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10" aria-live="polite">
          <div>
            <p className="font-mono text-xs text-zinc-500">{product.domain}</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{product.name}</h3>
            <p className="mt-1 text-[15px] text-electric">{product.tagline}</p>
            {product.payment && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/[0.07] py-1 pl-2 pr-3 font-mono text-[11px] text-emerald-200">
                <CreditCard size={13} aria-hidden="true" />
                {product.payment.label}
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">{product.description}</p>
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
            >
              {t("Visitar", "Visit")} {product.domain}
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <Link
              href={lp(`/projetos/${product.id}`)}
              className="group ml-2 mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
            >
              {t("Ver case", "Read the case")}
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              <span className="sr-only">: {product.name}</span>
            </Link>
          </div>
          <div>
            <ul className="space-y-3">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-400">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" aria-hidden="true" />
                  {f}
                </li>
              ))}
              {product.payment && (
                <li className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-emerald-200">{t("Pagamento em produção:", "Payments in production:")}</strong> {product.payment.detail}
                  </span>
                </li>
              )}
            </ul>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
              {product.stack.map((s) => (
                <li key={s} className="rounded-full bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-zinc-300">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
