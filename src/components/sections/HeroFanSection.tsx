"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Bell, ChevronLeft, ChevronRight, FileDown, Pause, Play, X } from "lucide-react";
import { LIVE_PRODUCTS, PROFILE } from "@/data/portfolio";
import { OrbitButton } from "@/components/ui/OrbitButton";
import { QuantumGrid } from "@/components/ui/QuantumGrid";
import { SmartImage } from "@/components/ui/SmartImage";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";

/**
 * VAULT: components-vault/03-hero-leque-3d-de-telas (+ 04-quantum-grid no fundo + 05-botao-borda-orbital no CTA)
 * Cinco telas feitas em HTML chegam voando do fundo, empilhadas, e se abrem em leque no espaço 3D.
 * O leque inclina com o mouse (cada tela numa profundidade), a tela sob o mouse vem para a frente e o clique
 * (ou Enter) traz a tela para perto com legenda; setas trocam, Esc ou clique fora volta. Passar o mouse no CTA
 * abre mais o leque. Sem mouse, balança sozinho; o botão de pausa congela tudo.
 * As telas representam o trabalho real descrito em src/data/portfolio.ts (nada de métricas inventadas).
 */

const STAGE_W = 680;
const STAGE_H = 560;
const CX = STAGE_W / 2;
const CY = STAGE_H / 2;

const DOCS_TARGET = 5_000_000_000;

function DocsCounter({ animate }: { animate: boolean }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
    if (!animate) {
      el.textContent = fmt(DOCS_TARGET);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 900;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1800));
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(DOCS_TARGET * e);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate]);

  return (
    <span ref={ref} className="tabular-nums">
      {DOCS_TARGET.toLocaleString("pt-BR")}
    </span>
  );
}

/** Tamanho da "moldura" de cada tela no carrossel mobile/tablet (< lg). */
const CARD_W = 288;
const CARD_H = 196;

/** Carrossel com scroll-snap que substitui o leque 3D abaixo de lg — sem 3D, sem sobreposição. */
function HeroCarousel({ animate }: { animate: boolean }) {
  return (
    <div className="min-w-0 lg:hidden">
      <ul
        className="thin-scroll -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6"
        aria-label="Telas do trabalho em destaque"
      >
        {SLOTS.map((s, i) => {
          const n = s.native ?? 1;
          const nw = s.w * n;
          const nh = s.h * n;
          const k = Math.min((CARD_W - 28) / nw, (CARD_H - 28) / nh, 1);
          return (
            <li key={s.id} className="w-[min(78vw,320px)] shrink-0 snap-start">
              <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                <div
                  className="relative grid place-items-center overflow-hidden border-b border-white/[0.06] bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.12),transparent_65%)]"
                  style={{ height: CARD_H }}
                  aria-hidden="true"
                >
                  <div style={{ width: nw * k, height: nh * k }} className="relative">
                    <div className="absolute left-0 top-0 origin-top-left" style={{ width: nw, height: nh, transform: `scale(${k.toFixed(4)})` }}>
                      {s.render(animate)}
                    </div>
                  </div>
                </div>
                <figcaption className="flex-1 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-electric">
                    {String(i + 1).padStart(2, "0")}/{String(SLOTS.length).padStart(2, "0")}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-white">{s.label}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">{s.caption}</p>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Deslize para ver as telas →</p>
    </div>
  );
}

function ScreenChrome({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b1018]/95 text-left shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-1.5 border-b border-white/[0.07] px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-2 truncate font-mono text-[10px] text-zinc-500">{title}</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}

function PipelineScreen() {
  // id único: a tela aparece no leque (lg+) e no carrossel (< lg) ao mesmo tempo no DOM
  const gradId = `hero-area-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
      <ScreenChrome title="arquitetura · fluxo de eventos">
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-zinc-400">
            <span>Back-end</span>
            <span className="text-electric">→</span>
            <span>Mensageria</span>
            <span className="text-electric">→</span>
            <span className="text-center leading-tight">Consumer / Webhook</span>
            <span className="text-electric">→</span>
            <span>Banco</span>
          </div>
          <svg viewBox="0 0 280 100" className="mt-2 w-full flex-1" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#38BDF8" stopOpacity="0.35" />
                <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[25, 50, 75].map((y) => (
              <line key={y} x1="0" x2="280" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" />
            ))}
            <path
              d="M0 80 C20 70 30 74 45 62 S75 40 95 52 S130 70 150 44 S190 20 210 34 S250 28 280 12 L280 100 L0 100Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M0 80 C20 70 30 74 45 62 S75 40 95 52 S130 70 150 44 S190 20 210 34 S250 28 280 12"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="400"
              style={{ ["--dash" as string]: 400, animation: "draw-line 4.5s cubic-bezier(.6,0,.3,1) infinite" }}
            />
          </svg>
          <p className="mt-1 font-mono text-[9px] text-zinc-500">processamento assíncrono · alta vazão diária</p>
        </div>
      </ScreenChrome>
  );
}

interface Slot {
  id: string;
  label: string;
  caption: string;
  x: number;
  y: number;
  z: number;
  r: number;
  w: number;
  h: number;
  /**
   * Fator de tamanho nativo. A tela é renderizada em w·native × h·native e reduzida com scale(1/native),
   * de modo que nem no foco ela passa de scale(1) — sob perspective o Chrome rasteriza a camada no tamanho
   * original e borra qualquer ampliação.
   */
  native?: number;
  render: (animate: boolean) => ReactNode;
}

const HERO_CHIPS = ["C#/.NET + RabbitMQ", "Elastic Stack + AWS", `${LIVE_PRODUCTS.length} produtos web no ar`];

const convite = LIVE_PRODUCTS.find((p) => p.id === "convite-facil");

const SLOTS: Slot[] = [
  {
    id: "elastic",
    label: "Cluster Elasticsearch",
    caption: "Cluster Elasticsearch de produção em escala de bilhões de documentos, com Elastic Agent, Fleet Server e ILM.",
    x: 228,
    y: 170,
    z: 30,
    r: -7,
    w: 330,
    h: 210,
    render: (animate) => (
      <ScreenChrome title="elastic · cluster de produção">
        <div className="flex h-full flex-col justify-between p-4 font-mono">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">documentos indexados</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none text-white">
              <DocsCounter animate={animate} />
              <span className="text-electric">+</span>
            </p>
          </div>
          <div className="space-y-2 text-[10px] text-zinc-400">
            <div>
              <div className="flex justify-between">
                <span>ciclo de vida · ILM</span>
                <span className="text-zinc-200">hot → warm → cold</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-electric-glow to-electric" />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Elastic Agent", "Fleet Server", "ILM", "Logstash"].map((t) => (
                <span key={t} className="rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-zinc-300">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </ScreenChrome>
    ),
  },
  {
    id: "pipeline",
    label: "Arquitetura orientada a eventos",
    caption: "Fluxo assíncrono de ponta a ponta: o back-end publica, a mensageria desacopla, consumers e webhooks processam e o banco persiste — feito para alta vazão diária.",
    x: 478,
    y: 138,
    z: 0,
    r: 6,
    w: 300,
    h: 190,
    render: () => <PipelineScreen />,
  },
  {
    id: "f1",
    label: "RaceCtrl — Telemetria F1",
    caption: "Print real do RaceCtrl (F1 Telemetry v2): voltas sobrepostas sincronizadas por distância e domínio por trecho.",
    x: 410,
    y: 352,
    z: 70,
    r: 3,
    w: 360,
    h: 238,
    render: () => (
      <ScreenChrome title="racectrl · h2h · interlagos">
        <SmartImage
          src="/assets/projects/f1-telemetry-desktop-sm.webp"
          alt="RaceCtrl comparando voltas no Autódromo José Carlos Pace"
          width={958}
          height={598}
          priority
          className="h-full w-full object-cover object-top"
          fallback={
            <div className="grid h-full place-items-center bg-graphite font-mono text-[10px] text-zinc-500">
              RaceCtrl · F1 26
            </div>
          }
        />
      </ScreenChrome>
    ),
  },
  {
    id: "alert",
    label: "Alerta automatizado",
    caption: "Alertas no Grafana disparados via webhook para o time — observabilidade que avisa antes do usuário perceber.",
    x: 176,
    y: 410,
    z: 110,
    r: -4,
    w: 262,
    h: 96,
    render: () => (
      <div className="flex h-full items-center gap-3 rounded-2xl border border-white/10 bg-[#0b1018]/95 p-3 text-left shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)]">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-electric/15 text-electric">
          <Bell size={18} />
          <span className="absolute inset-0 rounded-xl border border-electric/50" style={{ animation: "ping-soft 2.4s ease-out infinite" }} />
        </span>
        <span className="min-w-0">
          <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-500">grafana · webhook</span>
          <span className="block truncate text-[13px] font-semibold text-white">Alerta automatizado enviado</span>
          <span className="block truncate text-[11px] text-zinc-400">Pipeline Logstash monitorado</span>
        </span>
      </div>
    ),
  },
  {
    id: "phone",
    label: convite ? `${convite.name} no celular` : "Produto no celular",
    caption: convite
      ? `${convite.name} em produção (${convite.domain}): ${convite.tagline}`
      : "Produto web em produção.",
    x: 604,
    y: 326,
    z: 140,
    r: 9,
    w: 136,
    h: 284,
    native: 1.65,
    render: () => (
      <div className="h-full w-full overflow-hidden rounded-[36px] border-[8px] border-zinc-800 bg-black shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)]">
        {convite ? (
          <SmartImage
            src={convite.mobileScreenshot.replace(/\.webp$/, "-sm.webp")}
            alt={`${convite.name} no celular`}
            width={1170}
            height={2532}
            className="h-full w-full object-cover object-top [image-rendering:auto]"
            fallback={<div className="grid h-full place-items-center bg-graphite text-[10px] text-zinc-500">{convite.name}</div>}
          />
        ) : null}
      </div>
    ),
  },
];

export function HeroFanSection() {
  const reduced = usePrefersReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const isLg = useMediaQuery("(min-width: 1024px)");

  const sectionRef = useRef<HTMLElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(1);
  const [opened, setOpened] = useState(false);
  const [entered, setEntered] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [spread, setSpread] = useState(1);
  const [paused, setPaused] = useState(false);

  const [lead = PROFILE.headline, tail = ""] = PROFILE.headline.split(" — ");
  const commaAt = lead.indexOf(", ");
  // hífen não separável: evita quebrar "Back-end" no mobile
  const line1 = (commaAt > -1 ? `${lead.slice(0, commaAt)},` : lead).replace(/-/g, "‑");
  const line2 = commaAt > -1 ? lead.slice(commaAt + 2) : "";

  // Escala o palco 680x560 para caber na coluna
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(1, entry.contentRect.width / STAGE_W));
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Entrada: telas voam do fundo e abrem em leque
  useEffect(() => {
    if (reduced) {
      setOpened(true);
      setEntered(true);
      return;
    }
    const t = window.setTimeout(() => setOpened(true), 250);
    const t2 = window.setTimeout(() => setEntered(true), 1700);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [reduced]);

  // Inclinação com o mouse + balanço sozinho (somente com mouse e fora de reduced-motion)
  useEffect(() => {
    const section = sectionRef.current;
    const tilt = tiltRef.current;
    if (!section || !tilt) return;
    if (reduced || !finePointer || paused || !isLg) {
      tilt.style.transform = "rotateX(6deg) rotateY(-10deg)";
      return;
    }
    let raf = 0;
    let visible = true;
    let tx = -10;
    let ty = 6;
    let cx = tx;
    let cy = ty;
    let lastMove = 0;
    const t0 = performance.now();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = section.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tx = -10 + nx * 16;
      ty = 6 - ny * 10;
      lastMove = performance.now();
    };
    const loop = (now: number) => {
      if (now - lastMove > 2500) {
        const t = (now - t0) / 1000;
        tx = -10 + Math.sin(t * 0.5) * 6;
        ty = 6 + Math.cos(t * 0.4) * 3;
      }
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      tilt.style.transform = `rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
      if (visible) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(section);
    section.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
    };
  }, [reduced, finePointer, paused, isLg]);

  const step = useCallback((dir: 1 | -1) => {
    setFocused((f) => (f === null ? 0 : (f + dir + SLOTS.length) % SLOTS.length));
  }, []);

  useEffect(() => {
    if (focused === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocused(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused, step]);

  const slotTransform = (s: Slot, i: number): { transform: string; opacity: number; zIndex: number } => {
    const n = s.native ?? 1;
    const hw = (s.w * n) / 2;
    const hh = (s.h * n) / 2;
    if (!opened) {
      return {
        transform: `translate3d(${CX - hw}px, ${CY - hh}px, -420px) rotate(0deg) scale(${0.8 / n})`,
        opacity: 0,
        zIndex: i,
      };
    }
    if (focused === i) {
      const k = Math.min(1.55, 470 / s.w, 470 / s.h);
      return {
        transform: `translate3d(${CX - hw}px, ${CY - hh}px, 260px) rotate(0deg) scale(${(k / n).toFixed(4)})`,
        opacity: 1,
        zIndex: 50,
      };
    }
    const x = CX + (s.x - CX) * spread;
    const y = CY + (s.y - CY) * spread;
    const lift = hovered === i ? 60 : 0;
    return {
      transform: `translate3d(${x - hw}px, ${y - hh}px, ${s.z + lift}px) rotate(${s.r}deg)${n !== 1 ? ` scale(${(1 / n).toFixed(4)})` : ""}`,
      opacity: focused === null ? 1 : 0.22,
      zIndex: hovered === i ? 40 : i + 1,
    };
  };

  const current = focused !== null ? SLOTS[focused] : null;

  return (
    <section
      id="topo"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-white/5 pb-16 pt-28 sm:pt-32 lg:min-h-[100svh] lg:pb-20"
      data-paused={paused ? "true" : "false"}
    >
      <QuantumGrid />

      <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-8">
        {/* Texto */}
        <div className="max-w-2xl">
          <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2.5 pr-4 font-mono text-[11px] text-zinc-300 sm:text-xs">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
            </span>
            <span className="min-w-0">{PROFILE.roleBadge}</span>
          </p>

          <h1 className="mt-6 font-display text-[clamp(2rem,6vw+0.5rem,3.5rem)] font-bold lg:text-[clamp(2.25rem,3.3vw+0.2rem,3.75rem)] leading-[1.02] tracking-[-0.035em] text-white">
            <span className="block">{line1}</span>
            {line2 && <span className="block text-electric">{line2}</span>}
            {tail && <span className="mt-1 block text-[0.62em] font-medium leading-tight tracking-[-0.02em] text-zinc-400">— {tail}</span>}
          </h1>

          <p className="mt-6 max-w-[56ch] text-base leading-relaxed text-zinc-300 sm:text-lg">{PROFILE.subheadline}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3" onPointerEnter={() => setSpread(1.1)} onPointerLeave={() => setSpread(1)}>
            <OrbitButton href="#engenharia">Ver projetos</OrbitButton>
            <a
              href={PROFILE.cvPath}
              download
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 text-[15px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
            >
              <FileDown size={17} aria-hidden="true" />
              Baixar CV
            </a>
          </div>

          <ul className="mt-9 flex flex-wrap gap-2 font-mono text-[11px] sm:text-xs" aria-label="Destaques">
            {HERO_CHIPS.map((c) => (
              <li key={c} className="rounded-full border border-electric/25 bg-electric/[0.07] px-3 py-1.5 text-sky-100">
                {c}
              </li>
            ))}
            <li className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1.5 text-gold-soft">Destaque Avalia 2025</li>
          </ul>
        </div>

        {/* < lg: carrossel com scroll-snap */}
        {/* só monta a variante visível: evita desenhar (e animar) as 5 telas duas vezes */}
        {!isLg && <HeroCarousel animate={!reduced && !paused} />}

        {/* Leque 3D (lg+) */}
        <div className="hidden lg:block">
          <div ref={wrapRef} className="relative mx-auto w-full max-w-[680px]" style={{ height: STAGE_H * scale }}>
            <div
              className="absolute left-0 top-0 origin-top-left [perspective:1400px]"
              style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setFocused(null);
              }}
            >
              <div
                ref={tiltRef}
                className="relative h-full w-full [transform-style:preserve-3d]"
                style={{ transform: "rotateX(6deg) rotateY(-10deg)" }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setFocused(null);
                }}
              >
                {isLg && SLOTS.map((s, i) => {
                  const t = slotTransform(s, i);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`${s.label} — ampliar`}
                      aria-pressed={focused === i}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                      onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered((h) => (h === i ? null : h))}
                      onClick={() => setFocused((f) => (f === i ? null : i))}
                      className="hero-slot absolute left-0 top-0 cursor-pointer rounded-xl text-left focus-visible:outline-offset-4"
                      style={{
                        width: s.w * (s.native ?? 1),
                        height: s.h * (s.native ?? 1),
                        transform: t.transform,
                        opacity: t.opacity,
                        zIndex: t.zIndex,
                        transition: reduced ? "none" : "transform .9s cubic-bezier(.2,.8,.2,1), opacity .6s ease",
                        transitionDelay: entered ? "0s" : `${0.1 + i * 0.09}s`,
                      }}
                    >
                      {/* Miniatura decorativa: o nome acessível vem do aria-label do botão */}
                      <span aria-hidden="true" className="block h-full w-full">
                        {s.render(!reduced && !paused)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legenda + controles */}
          <div className="mx-auto mt-4 flex max-w-[680px] items-center gap-2" aria-live="polite">
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {current ? (
                <>
                  <span className="font-mono text-electric">
                    {String((focused ?? 0) + 1).padStart(2, "0")}/{String(SLOTS.length).padStart(2, "0")}
                  </span>{" "}
                  <strong className="font-semibold text-zinc-100">{current.label}.</strong> {current.caption}
                </>
              ) : (
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                  Toque ou clique numa tela para ampliar
                </span>
              )}
            </p>
            {current && (
              <>
                <button type="button" onClick={() => step(-1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-300 hover:text-white" aria-label="Tela anterior">
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => step(1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-300 hover:text-white" aria-label="Próxima tela">
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setFocused(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-300 hover:text-white" aria-label="Voltar ao leque">
                  <X size={16} aria-hidden="true" />
                </button>
              </>
            )}
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-300 hover:text-white"
                aria-label={paused ? "Retomar animações" : "Pausar animações"}
                aria-pressed={paused}
              >
                {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
