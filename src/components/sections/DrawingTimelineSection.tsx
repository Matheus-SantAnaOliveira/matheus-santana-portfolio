"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import type { TimelineMilestone } from "@/data/portfolio";
import { useContent, useT } from "@/i18n/LocaleProvider";

/**
 * VAULT: components-vault/12-linha-do-tempo-que-se-desenha (OBRIGATÓRIO)
 * Uma linha sinuosa desce pelos marcos e é desenhada conforme o scroll, com um ponto de luz na ponta.
 * Quando a linha chega num marco, ele acende: o ponto se preenche, o ícone se desenha e o card entra.
 * Ao lado (desktop), um ano gigante fica fixo e mostra o ano do último marco alcançado (2020 → 2027).
 * O Ensino Médio técnico (2020) tem cor própria: violeta #A78BFA.
 * A linha troca de azul elétrico para dourado ao entrar no Roadmap 2027.
 * Tudo é atualizado direto no DOM (sem re-render do React por frame) e só escuta o scroll perto da tela.
 */

const SVG_NS_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function milestoneIcon(m: TimelineMilestone): ReactNode {
  if (m.category === "carreira" && m.highlightGold) {
    // troféu (Avalia 2025)
    return (
      <>
        <path d="M9 4h10v6a5 5 0 0 1-10 0z" />
        <path d="M9 6H5c0 3 2 5 4 5M19 6h4c0 3-2 5-4 5" />
        <path d="M14 15v5M10 24h8M11 20h6" />
      </>
    );
  }
  switch (m.category) {
    case "ensino-medio":
    case "formacao":
      return (
        <>
          <path d="M3 11l11-5 11 5-11 5z" />
          <path d="M8 13.5V19c0 1.5 3 3 6 3s6-1.5 6-3v-5.5" />
          <path d="M25 11v6" />
        </>
      );
    case "carreira":
      return (
        <>
          <rect x="4" y="9" width="20" height="14" rx="2.5" />
          <path d="M10 9V6.5A1.5 1.5 0 0 1 11.5 5h5A1.5 1.5 0 0 1 18 6.5V9" />
          <path d="M4 15h20" />
        </>
      );
    case "projeto":
      return (
        <>
          <path d="M6 25V4" />
          <path d="M6 5h15l-3 5 3 5H6" />
        </>
      );
    case "certificacao":
      return (
        <>
          <circle cx="14" cy="11" r="7" />
          <path d="M10 17l-2 8 6-3 6 3-2-8" />
          <path d="M11.5 11l1.8 1.8 3.4-3.6" />
        </>
      );
    case "roadmap-2027":
      return (
        <>
          <path d="M14 3c4 2 6 6 6 11l-3 4h-6l-3-4c0-5 2-9 6-11z" />
          <circle cx="14" cy="11" r="2" />
          <path d="M11 18l-3 4M17 18l3 4M14 21v4" />
        </>
      );
  }
}

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function RoadmapPlan({ bullets }: { bullets: string[] }) {
  const [main, ...rest] = bullets;
  const t = useT();
  return (
    <div className="mt-5 rounded-xl border border-gold/20 bg-black/25 p-4">
      <div className="flex justify-between font-mono text-[10px] text-gold/70" aria-hidden="true">
        {MONTHS.map((m, i) => (
          <span key={`${m}-${i}`} className="w-4 text-center">
            {m}
          </span>
        ))}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-gold/50 via-gold to-gold-soft" />
      </div>
      {main && <p className="mt-3 text-sm font-medium text-amber-100">{main}</p>}
      {rest.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("Certificações planejadas para 2027", "Certifications planned for 2027")}>
          {rest.map((b) => (
            <li
              key={b}
              className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 font-mono text-[11px] text-gold-soft"
            >
              {b.replace(/^Certificação Oficial( da)? /, "").replace(/^Official (.+?) certification\.?$/i, "$1").replace(/\.$/, "")}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Barra de progresso que anima de 0% até `value` quando entra na tela (IntersectionObserver).
 * Com prefers-reduced-motion, já aparece completa e sem brilho pulsando.
 */
function AnimatedProgress({ value, caption, gold = false }: { value: number; caption: string; gold?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(0);
  const [reduced, setReduced] = useState(false);
  const t = useT();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);
    if (reduce || typeof IntersectionObserver === "undefined") {
      setShown(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / 1800);
          const e = 1 - Math.pow(1 - p, 3);
          setShown(Math.round(value * e));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <div ref={ref} className={`mt-5 rounded-xl border bg-black/25 p-4 ${gold ? "border-gold/30" : "border-electric/20"}`}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">USJT · {t("Ciência da Computação", "Computer Science")}</span>
        <span className="font-display text-2xl font-semibold tabular-nums text-white">
          {shown}
          <span className={gold ? "text-gold" : "text-electric"}>%</span>
        </span>
      </div>
      <div
        className="relative mt-3 h-2.5 rounded-full bg-white/[0.06]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={caption}
      >
        <div
          className={`relative h-full rounded-full bg-gradient-to-r ${gold ? "from-gold/70 via-gold to-gold-soft" : "from-electric-glow via-electric to-sky-200"}`}
          style={{ width: `${shown}%` }}
        >
          <span
            className={`absolute -right-1 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full ${gold ? "bg-amber-100 shadow-[0_0_10px_3px_rgba(245,158,11,0.75),0_0_24px_6px_rgba(245,158,11,0.35)]" : "bg-sky-100 shadow-[0_0_10px_3px_rgba(56,189,248,0.75),0_0_24px_6px_rgba(56,189,248,0.35)]"} ${
              reduced ? "" : "animate-pulse"
            } ${shown === 0 ? "opacity-0" : "opacity-100"}`}
            aria-hidden="true"
          />
        </div>
      </div>
      <p className={`mt-3 font-mono text-[10px] tracking-[0.12em] sm:text-[11px] ${gold ? "text-amber-200/80" : "text-sky-200/80"}`}>{caption}</p>
    </div>
  );
}

export function DrawingTimelineSection() {
  const { TIMELINE_MILESTONES } = useContent();
  const t = useT();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gradRef = useRef<SVGLinearGradientElement | null>(null);
  const stopARef = useRef<SVGStopElement | null>(null);
  const stopBRef = useRef<SVGStopElement | null>(null);
  const stopV1Ref = useRef<SVGStopElement | null>(null);
  const stopV2Ref = useRef<SVGStopElement | null>(null);
  const baseRef = useRef<SVGPathElement | null>(null);
  const drawRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<SVGCircleElement | null>(null);
  const yearRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    const svg = svgRef.current;
    const base = baseRef.current;
    const draw = drawRef.current;
    const head = headRef.current;
    const grad = gradRef.current;
    const stopA = stopARef.current;
    const stopB = stopBRef.current;
    const stopV1 = stopV1Ref.current;
    const stopV2 = stopV2Ref.current;
    const items = itemRefs.current.filter((el): el is HTMLLIElement => el !== null);
    if (!root || !list || !svg || !base || !draw || !head || !grad || !stopA || !stopB || !stopV1 || !stopV2 || items.length < 2) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const years = TIMELINE_MILESTONES.map((m) => Number(m.yearTag) || 0);
    const goldIndex = TIMELINE_MILESTONES.findIndex((m) => m.category === "roadmap-2027");
    const violetCount = TIMELINE_MILESTONES.findIndex((m) => m.category !== "ensino-medio");
    let violetLen = 0;

    root.classList.add("is-js");

    let nodes: { x: number; y: number; len: number }[] = [];
    let total = 1;
    let lut: [number, number][] = [[0, 0]];
    let goldLen = Infinity;
    let raf = 0;
    let near = false;

    // comprimento da linha até a altura y (a linha sempre desce)
    const lenAt = (y: number): number => {
      if (y <= lut[0][1]) return 0;
      for (let k = 1; k < lut.length; k++) {
        if (lut[k][1] >= y) {
          const a = lut[k - 1];
          const b = lut[k];
          return a[0] + (b[0] - a[0]) * ((y - a[1]) / Math.max(0.001, b[1] - a[1]));
        }
      }
      return total;
    };

    const build = () => {
      const W = svg.getBoundingClientRect().width || 120;
      const listRect = list.getBoundingClientRect();
      const H = list.offsetHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

      nodes = items.map((item, i) => {
        const x = W * (i % 2 ? 0.72 : 0.28);
        item.style.setProperty("--tl-x", `${x.toFixed(1)}px`);
        const node = item.querySelector<HTMLElement>(".tl-node");
        const r = node ? node.getBoundingClientRect() : item.getBoundingClientRect();
        return { x, y: r.top + r.height / 2 - listRect.top, len: 0 };
      });

      let d = `M${nodes[0].x} ${nodes[0].y}`;
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1];
        const b = nodes[i];
        const my = (a.y + b.y) / 2;
        d += ` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
      }
      base.setAttribute("d", d);
      draw.setAttribute("d", d);
      total = draw.getTotalLength() || 1;
      draw.style.strokeDasharray = `${total}`;

      lut = [];
      for (let k = 0; k <= 240; k++) {
        const p = draw.getPointAtLength((total * k) / 240);
        lut.push([(total * k) / 240, p.y]);
      }
      nodes.forEach((n) => {
        n.len = lenAt(n.y);
      });

      // gradiente violeta (ensino médio técnico) → azul → dourado (Roadmap 2027)
      grad.setAttribute("y2", `${H}`);
      if (violetCount > 0 && nodes[violetCount]) {
        const vy = (nodes[violetCount - 1].y + nodes[violetCount].y) / 2;
        stopV1.setAttribute("offset", `${Math.max(0, (vy - 50) / H)}`);
        stopV2.setAttribute("offset", `${Math.min(1, (vy + 50) / H)}`);
        violetLen = lenAt(vy);
      } else {
        stopV1.setAttribute("offset", "0");
        stopV2.setAttribute("offset", "0");
      }
      if (goldIndex > 0 && nodes[goldIndex]) {
        const startY = (nodes[goldIndex - 1].y + nodes[goldIndex].y) / 2;
        stopA.setAttribute("offset", `${Math.max(0, (startY - 60) / H)}`);
        stopB.setAttribute("offset", `${Math.min(1, (startY + 60) / H)}`);
        goldLen = lenAt(startY);
      }
    };

    const update = () => {
      raf = 0;
      const listRect = list.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollLen = lenAt(vh * 0.58 - listRect.top);
      // reduced-motion: linha e marcos ficam completos; só o ano acompanha a leitura
      const len = reduce ? total : scrollLen;
      const progress = len / total;
      const pt = draw.getPointAtLength(Math.max(0.01, len));

      draw.style.strokeDashoffset = (total - len).toFixed(1);
      head.setAttribute("cx", pt.x.toFixed(1));
      head.setAttribute("cy", pt.y.toFixed(1));
      head.style.opacity = progress > 0 && progress < 1 ? "1" : "0";
      head.style.color = len >= goldLen ? "#F59E0B" : len < violetLen ? "#A78BFA" : "#38BDF8";

      // o ano mostrado é sempre o do último marco alcançado (começa em 2020; nunca exibe anos sem marco)
      let yr = years[0];
      nodes.forEach((n, i) => {
        items[i].dataset.on = len >= n.len - 2 ? "true" : "false";
        if (scrollLen >= n.len - 2) yr = years[i];
      });

      const yearEl = yearRef.current;
      if (yearEl) {
        // floor: o ano só vira quando a linha realmente chega no marco seguinte
        const y = String(yr);
        if (y !== yearEl.dataset.y) {
          yearEl.dataset.y = y;
          yearEl.dataset.gold = y === "2027" ? "true" : "false";
          yearEl.dataset.violet = y === String(years[0]) && violetCount > 0 ? "true" : "false";
          yearEl.innerHTML = `<b>${y.slice(0, 2)}</b>${y.slice(2)}`;
        }
      }
    };

    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };

    build();
    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        if (near) onScroll();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(root);

    const ro = new ResizeObserver(() => {
      build();
      onScroll();
    });
    ro.observe(list);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      build();
      update();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove("is-js");
    };
  }, []);

  return (
    <section id="trajetoria" className="relative border-b border-white/5 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-14 max-w-3xl sm:mb-20">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Trajetória", "Journey")} · 2020 → 2027</p>
          <h2 className="mt-4 font-display text-[clamp(2.1rem,5.4vw,4.4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
            {t("Uma linha que ainda está ", "A line that is still ")}
            <em className="not-italic text-electric">{t("sendo desenhada.", "being drawn.")}</em>
          </h2>
          <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-zinc-400 sm:text-lg">
            {t(
              "Da base em negócios ao back-end em escala, com as duas versões da telemetria F1 no caminho e um plano fechado para 2027. Role para atravessar os anos.",
              "From a business foundation to back end at scale, with both versions of the F1 telemetry along the way and a set plan for 2027. Scroll to move through the years.",
            )}
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.7)]" aria-hidden="true" /> {t("Ensino Médio · Técnico", "High School · Technical")}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-electric" aria-hidden="true" /> {t("Graduação, Carreira & Projetos", "Degrees, Career & Projects")}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" /> Avalia 2025 & Roadmap 2027
            </span>
          </p>
        </header>

        <div ref={rootRef} className="tl-root relative grid lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)]">
          {/* Ano gigante fixo (desktop) */}
          <div className="relative hidden min-w-0 pl-1 pr-6 lg:block" aria-hidden="true">
            <span
              ref={yearRef}
              data-violet="true"
              className="tl-year sticky top-[34vh] block whitespace-nowrap font-display text-[clamp(72px,8.6vw,150px)] font-medium leading-none tracking-[-0.03em]"
            >
              <b>20</b>20
            </span>
          </div>

          <div className="relative">
            <svg
              ref={svgRef}
              className="pointer-events-none absolute left-0 top-0 h-full w-14 overflow-visible sm:w-[120px]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient ref={gradRef} id="tl-line-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000">
                  <stop offset="0" stopColor="#A78BFA" />
                  <stop ref={stopV1Ref} offset="0.06" stopColor="#A78BFA" />
                  <stop ref={stopV2Ref} offset="0.1" stopColor="#38BDF8" />
                  <stop ref={stopARef} offset="0.9" stopColor="#38BDF8" />
                  <stop ref={stopBRef} offset="0.95" stopColor="#F59E0B" />
                  <stop offset="1" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
              <path
                ref={baseRef}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={1.5}
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
              <path ref={drawRef} fill="none" stroke="url(#tl-line-grad)" strokeWidth={2.5} strokeLinecap="round" />
              <circle ref={headRef} r={5} className="tl-head" fill="currentColor" style={{ color: "#38BDF8", opacity: 0 }} />
            </svg>

            <ol ref={listRef} className="relative" aria-label={t("Marcos da trajetória de 2020 a 2027", "Milestones from 2020 to 2027")}>
              {TIMELINE_MILESTONES.map((m, i) => {
                const gold = Boolean(m.highlightGold);
                const isRoadmap = m.category === "roadmap-2027";
                const violet = m.category === "ensino-medio";
                const accentText = gold ? "text-gold" : violet ? "text-violet-300" : "text-electric";
                return (
                  <li
                    key={m.id}
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    data-gold={gold ? "true" : "false"}
                    data-violet={violet ? "true" : "false"}
                    className="tl-item relative pb-12 pl-14 last:pb-0 sm:pb-16 sm:pl-[120px]"
                  >
                    <span
                      className="tl-node absolute top-[56px] -ml-2 h-4 w-4 rounded-full lg:top-[26px]"
                      style={{ left: "var(--tl-x, 28px)" }}
                      aria-hidden="true"
                    />
                    {/* < lg: o ano gigante some; cada marco ganha um badge compacto com o ano */}
                    <span
                      className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums lg:hidden ${
                        gold
                          ? "border-gold/40 bg-gold/10 text-gold-soft"
                          : violet
                            ? "border-violet-400/40 bg-violet-400/10 text-violet-200"
                            : "border-electric/30 bg-electric/10 text-sky-200"
                      }`}
                      aria-hidden="true"
                    >
                      {m.yearTag}
                    </span>
                    <article className={`tl-card rounded-2xl p-5 sm:p-7 ${gold ? "glass-panel-gold" : violet ? "glass-panel-violet" : "glass-panel"}`}>
                      <div className="flex items-start gap-4">
                        <svg
                          className={`tl-ico h-11 w-11 shrink-0 rounded-xl p-2 ${
                            gold ? "bg-gold/10 text-gold" : violet ? "bg-violet-400/10 text-violet-400" : "bg-electric/10 text-electric"
                          }`}
                          viewBox="0 0 28 28"
                          aria-hidden="true"
                          {...SVG_NS_STROKE}
                        >
                          {milestoneIcon(m)}
                        </svg>
                        <div className="min-w-0">
                          {m.tag && (
                            <p
                              className={`mb-2 inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.16em] ${
                                violet ? "border-violet-400/40 bg-violet-400/10 text-violet-200" : "border-white/15 text-zinc-300"
                              }`}
                            >
                              {m.tag}
                            </p>
                          )}
                          <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${accentText}`}>
                            {m.period}
                            {isRoadmap && <span className="ml-2 text-gold-soft">· {t("Meta", "Goal")}</span>}
                          </p>
                          <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                            {m.title}
                          </h3>
                          <p className="mt-1 text-sm text-zinc-400">{m.organization}</p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">{m.description}</p>

                      {m.progress && <AnimatedProgress value={m.progress.value} caption={m.progress.caption} gold={gold} />}

                      {isRoadmap && m.bullets ? (
                        <RoadmapPlan bullets={m.bullets} />
                      ) : (
                        m.bullets && (
                          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
                            {m.bullets.map((b) => (
                              <li key={b} className="flex items-start gap-2.5">
                                <span
                                  className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${gold ? "bg-gold" : violet ? "bg-violet-400" : "bg-electric"}`}
                                  aria-hidden="true"
                                />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )
                      )}

                      {m.link &&
                        (m.video ? (
                          <a
                            href={m.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group mt-5 inline-flex min-h-11 items-center gap-3 rounded-full border border-electric/30 bg-electric/10 py-1.5 pl-1.5 pr-4 text-sm font-medium text-sky-100 transition-colors hover:border-electric/60 hover:bg-electric/15"
                          >
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-electric text-obsidian">
                              <Play size={13} fill="currentColor" aria-hidden="true" />
                            </span>
                            {m.link.label}
                            <ArrowUpRight
                              size={15}
                              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <a
                            href={m.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-electric hover:underline"
                          >
                            {m.link.label}
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ))}
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
