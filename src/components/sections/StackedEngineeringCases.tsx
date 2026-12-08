"use client";

import { trackEvent } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { EngineeringProject } from "@/data/portfolio";
import { useContent, useLocalePath, useT } from "@/i18n/LocaleProvider";
import { SmartImage } from "@/components/ui/SmartImage";
import { useMediaQuery } from "@/lib/motion";

/**
 * VAULT: components-vault/10-cards-empilhados-no-scroll
 * Cada projeto é um cartão que chega, "pousa" e fica preso no topo; os de baixo encolhem, escurecem e ficam
 * visíveis só pela aba, como pastas num arquivo. Clique numa aba para voltar àquele cartão.
 * A arte de cada cartão só se mexe enquanto ele é o da vez.
 * O empilhamento só liga em telas ≥1024px de largura e ≥720px de altura; abaixo disso vira lista comum
 * (o conteúdo é longo e precisa caber no mobile sem cortes).
 */

const STEP = 58; // altura da aba que fica aparecendo
const STACK_QUERY = "(min-width: 1024px) and (min-height: 720px)";

/* ------------------------------------------------------------------ */
/* Artes                                                               */
/* ------------------------------------------------------------------ */

type CellKind = "ok" | "diff" | "ambig" | "fixed";

// Bytes genéricos determinísticos — NUNCA conteúdo real de arquivos .bin do MecatronApp.
function genericBytes(): { hex: string; kind: CellKind }[][] {
  let seed = 0x5eed;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const special: Record<string, CellKind> = {
    "1-5": "diff",
    "2-2": "ambig",
    "4-6": "diff",
    "5-1": "fixed",
    "6-4": "ambig",
    "3-7": "fixed",
  };
  return Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c) => ({
      hex: Math.floor(rnd() * 256)
        .toString(16)
        .toUpperCase()
        .padStart(2, "0"),
      kind: special[`${r}-${c}`] ?? "ok",
    })),
  );
}

const HEX_ROWS = genericBytes();

const CELL_STYLE: Record<CellKind, string> = {
  ok: "text-zinc-500",
  diff: "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50",
  ambig: "bg-violet-500/15 text-violet-200 ring-1 ring-dashed ring-violet-300/40",
  fixed: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40",
};

function HexDiffArt() {
  const t = useT();
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
        <span>hex diff · {t("referência × defeituoso", "reference × faulty")}</span>
        <span className="text-electric">8 × 8</span>
      </div>
      <div className="relative p-4 font-mono text-[11px] sm:text-xs">
        <span
          className="pointer-events-none absolute inset-x-4 top-4 h-[12.5%] rounded bg-electric/[0.07]"
          style={{ animation: "scan-row 4.8s steps(8) infinite" }}
          aria-hidden="true"
        />
        <table className="relative w-full border-separate border-spacing-1" aria-label={t("Amostra genérica de comparação hexadecimal", "Generic hex comparison sample")}>
          <tbody>
            {HEX_ROWS.map((row, r) => (
              <tr key={r}>
                <th scope="row" className="pr-2 text-left font-normal text-zinc-500">
                  0x{(r * 8).toString(16).toUpperCase().padStart(4, "0")}
                </th>
                {row.map((cell, c) => (
                  <td key={c} className={`rounded px-1 py-0.5 text-center ${CELL_STYLE[cell.kind]}`}>
                    {cell.hex}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.07] px-4 py-2.5 font-mono text-[10px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-rose-400/70" aria-hidden="true" /> {t("Diferente", "Different")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-violet-300/60" aria-hidden="true" /> {t("Ambíguo", "Ambiguous")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-emerald-400/70" aria-hidden="true" /> {t("Aplicado", "Applied")}
        </span>
        <span className="ml-auto">{t("amostra genérica · sem dados reais", "generic sample · no real data")}</span>
      </figcaption>
    </figure>
  );
}

function NlqFlowArt() {
  const t = useT();
  const k = (t: string) => <span className="text-sky-200">&quot;{t}&quot;</span>;
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-4 sm:p-5">
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-electric/15 px-4 py-2.5 text-sm text-sky-100">
          {t("Quais serviços tiveram mais erros 5xx nas últimas 24h?", "Which services had the most 5xx errors in the last 24h?")}
        </p>
      </div>
      <div className="my-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500" aria-hidden="true">
        <span className="h-px flex-1 bg-white/10" />
        {t("linguagem natural → consulta", "natural language → query")}
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <pre tabIndex={0} aria-label={t("Consulta gerada", "Generated query")} className="thin-scroll overflow-x-auto rounded-xl border border-white/[0.07] bg-graphite p-3 font-mono text-[11px] leading-relaxed text-zinc-400">
        <code>
          <span className="text-electric">GET</span> app-logs-*/_search{"\n"}
          {"{ "}
          {k("query")}: {"{ "}
          {k("range")}: {"{ "}
          {k("http.status")}: {"{ "}
          {k("gte")}: <span className="text-amber-200">500</span>
          {" } } },"}
          {"\n  "}
          {k("aggs")}: {"{ "}
          {k("by_service")}: {"{ "}
          {k("terms")}: {"{ "}
          {k("field")}: {k("service.name")}
          {" } } } }"}
          <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-electric" style={{ animation: "blink-caret 1s steps(1) infinite" }} />
        </code>
      </pre>
      <div className="mt-3 flex">
        <p className="max-w-[85%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-zinc-200">
          {t(
            "Nos últimos 24h, o serviço de pedidos concentrou 64% dos erros 502 (pico às 14h20). Quer detalhar por rota?",
            "In the last 24h, the orders service accounted for 64% of the 502 errors (peak at 2:20 pm). Want a breakdown by route?",
          )}
        </p>
      </div>
      <figcaption className="mt-3 font-mono text-[10px] text-zinc-500">{t("exemplo ilustrativo · observabilidade de microserviços", "illustrative example · microservices observability")}</figcaption>
    </figure>
  );
}

export function ProjectArt({ project }: { project: EngineeringProject }) {
  if (project.visual === "hex-diff") return <HexDiffArt />;
  if (project.visual === "nlq-flow") return <NlqFlowArt />;
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
      <div className="relative aspect-[958/598]">
        {project.image ? (
          <SmartImage
            src={project.image}
            alt={project.imageAlt ?? project.title}
            width={958}
            height={598}
            className="absolute inset-0 h-full w-full object-cover object-top"
            fallback={
              <div className="absolute inset-0 grid place-items-center bg-graphite font-mono text-xs text-zinc-500">
                {project.badge}
              </div>
            }
          />
        ) : null}
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Seção                                                               */
/* ------------------------------------------------------------------ */

export function StackedEngineeringCases() {
  const { ENGINEERING_PROJECTS } = useContent();
  const t = useT();
  const lp = useLocalePath();
  const bigScreen = useMediaQuery(STACK_QUERY);
  const listRef = useRef<HTMLOListElement | null>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [fits, setFits] = useState(false);
  const stackMode = bigScreen && fits;

  // Só empilha se todo cartão couber inteiro abaixo das abas — senão o final dele ficaria escondido.
  useEffect(() => {
    if (!bigScreen) {
      setFits(false);
      return;
    }
    const check = () => {
      const navOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-offset")) || 88;
      const ok = cardRefs.current.every(
        (c, i) => !c || c.offsetHeight <= window.innerHeight - navOffset - i * STEP - 16,
      );
      setFits(ok);
    };
    check();
    const ro = new ResizeObserver(check);
    cardRefs.current.forEach((c) => c && ro.observe(c));
    window.addEventListener("resize", check);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [bigScreen]);

  useEffect(() => {
    const cards = cardRefs.current.filter((c): c is HTMLLIElement => c !== null);
    const reset = () =>
      cards.forEach((c) => {
        c.style.transform = "";
        c.style.setProperty("--dim", "0");
        c.style.setProperty("--body", "1");
      });
    if (!stackMode || cards.length === 0) {
      reset();
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const navOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-offset")) || 88;
    let raf = 0;
    let near = false;

    const update = () => {
      raf = 0;
      const rects = cards.map((c) => c.getBoundingClientRect());
      let current = 0;
      cards.forEach((card, i) => {
        if (rects[i].top <= navOffset + i * STEP + 2) current = i;
        const next = rects[i + 1];
        if (!next) return;
        const stuckNext = navOffset + (i + 1) * STEP;
        const distance = next.top - stuckNext;
        const p = Math.max(0, Math.min(1, 1 - distance / Math.max(1, rects[i].height)));
        if (!reduce) card.style.transform = `scale(${(1 - 0.04 * p).toFixed(4)})`;
        card.style.setProperty("--dim", (0.55 * p).toFixed(3));
        card.style.setProperty("--body", (1 - 0.9 * p).toFixed(3));
      });
      setActive(current);
    };

    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        if (near) onScroll();
      },
      { rootMargin: "200px 0px" },
    );
    if (listRef.current) io.observe(listRef.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      reset();
    };
  }, [stackMode]);

  const goTo = (i: number) => {
    const list = listRef.current;
    const cards = cardRefs.current;
    const card = cards[i];
    if (!list || !card) return;
    if (!stackMode) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const navOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-offset")) || 88;
    let y = list.getBoundingClientRect().top + window.scrollY;
    for (let k = 0; k < i; k++) {
      const el = cards[k];
      if (!el) continue;
      y += el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom || "0");
    }
    window.scrollTo({ top: y - (navOffset + i * STEP) + 1, behavior: "smooth" });
  };

  return (
    <section id="engenharia" className="relative border-b border-white/5 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-12 grid items-end gap-6 sm:mb-16 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Engenharia & projetos autorais", "Engineering & personal projects")}</p>
            <h2 className="mt-4 max-w-[18ch] font-display text-[clamp(2.1rem,5.4vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
              {t("Do pacote UDP ao byte do arquivo.", "From the UDP packet to the file byte.")}
            </h2>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-zinc-400 sm:text-base">
            {t(
              "Projetos que construí fora do expediente para resolver problemas reais — tempo real, baixo nível e IA aplicada.",
              "Projects I built outside work hours to solve real problems — real time, low level and applied AI.",
            )}
          </p>
        </header>

        <ol ref={listRef} className="pb-[6vh]">
          {ENGINEERING_PROJECTS.map((p, i) => (
            <li
              key={p.id}
              id={`case-${p.id}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              data-live={!stackMode || active === i ? "true" : "false"}
              className={`relative origin-top overflow-hidden rounded-[26px] border border-white/10 bg-graphite shadow-[0_-22px_50px_-28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] last:mb-0 ${
                stackMode ? "sticky mb-[16vh]" : "mb-6"
              }`}
              style={{ top: stackMode ? `calc(var(--nav-offset) + ${i * STEP}px)` : undefined }}
            >
              <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/70 to-transparent" aria-hidden="true" />

              <button
                type="button"
                onClick={() => goTo(i)}
                className="flex w-full items-center gap-4 border-b border-white/[0.07] px-5 text-left font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 transition-colors hover:text-white sm:px-8"
                style={{ height: STEP }}
              >
                <span className="sr-only">{t("Ir para o projeto", "Go to project")} {p.title}:</span>
                <span className="text-electric">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 truncate">{p.badge}</span>
                <span className="hidden rounded-full border border-white/10 px-3 py-1.5 normal-case tracking-normal text-zinc-300 sm:inline">
                  {p.period}
                </span>
              </button>

              <div
                className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:p-10"
                style={{ opacity: "var(--body, 1)" }}
              >
                <div className="flex min-w-0 flex-col">
                  <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-electric/90">{p.subtitle}</p>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">{p.summary}</p>

                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                    {p.stack.map((s) => (
                      <li key={s} className="rounded-full bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-zinc-300">
                        {s}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2 lg:mt-auto lg:pt-6">
                    <Link
                      href={lp(`/projetos/${p.id}`)}
                      className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-4 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
                    >
                      {t("Ver case completo", "Read the full case")}
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      <span className="sr-only">: {p.title}</span>
                    </Link>
                    {p.links.map((l) => {
                      const isVideo = /v[íi]deo/i.test(l.label);
                      const external = /^https?:/.test(l.url);
                      return (
                        <a
                          key={l.url + l.label}
                          href={l.url}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          onClick={l.url.startsWith("/lab") ? () => trackEvent("lab_cta_click", { source: "engineering_case" }) : undefined}
                          className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-electric/30 bg-electric/[0.08] px-4 text-sm text-sky-100 transition-colors hover:border-electric/60"
                        >
                          {isVideo && <Play size={13} fill="currentColor" className="text-electric" aria-hidden="true" />}
                          {l.label}
                          <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="min-w-0">
                  <ProjectArt project={p} />
                  <ul className="mt-5 space-y-2.5">
                    {p.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-400">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <span
                className="pointer-events-none absolute inset-0 rounded-[inherit] bg-black"
                style={{ opacity: "var(--dim, 0)" }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
