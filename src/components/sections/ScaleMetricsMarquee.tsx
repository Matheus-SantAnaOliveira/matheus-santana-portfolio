"use client";

import { useEffect, useRef, useState } from "react";
import type { MetricItem } from "@/data/portfolio";
import { useContent, useLocale, useT } from "@/i18n/LocaleProvider";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * VAULT: components-vault/06-estatisticas-com-odometro + 07-faixa-de-logos-infinita
 * Odômetro: cada dígito é uma fita 0–9 que rola até o valor quando o bloco entra na tela (com escalonamento);
 * passar o mouse gira de novo. Os números vêm de METRICS (dados reais), em formato pt-BR.
 * Faixa infinita: duas fileiras em sentidos opostos, bordas esmaecidas, pausa no hover e vira grade estática
 * com prefers-reduced-motion.
 */

const DIGITS = "01234567890123456789".split("");

function formatValue(m: MetricItem, en: boolean): string {
  return m.value.toLocaleString(en ? "en-US" : "pt-BR", {
    minimumFractionDigits: m.decimals ?? 0,
    maximumFractionDigits: m.decimals ?? 0,
  });
}

function Odometer({ metric, started, index }: { metric: MetricItem; started: boolean; index: number }) {
  const reduced = usePrefersReducedMotion();
  const text = formatValue(metric, useLocale() === "en");
  const chars = Array.from(text);
  const [spins, setSpins] = useState(0);
  const full = `${metric.prefix ?? ""}${text}${metric.suffix}`;

  let digitIndex = 0;
  return (
    <p
      className="mt-3 flex items-baseline whitespace-nowrap font-display text-[clamp(2.4rem,4.4vw,3.6rem)] font-semibold leading-none tracking-[-0.02em] text-white"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && started && !reduced) setSpins((s) => s + 1);
      }}
    >
      <span className="sr-only">{full}</span>
      {metric.prefix && (
        <span className="mr-0.5 text-[0.55em] text-electric" aria-hidden="true">
          {metric.prefix}
        </span>
      )}
      {chars.map((c, i) => {
        if (!/\d/.test(c)) {
          return (
            <span key={`c-${i}`} aria-hidden="true">
              {c}
            </span>
          );
        }
        const d = Number(c);
        const di = digitIndex++;
        // fita 0-19: a entrada rola uma volta completa até d+10; cada hover alterna entre d e d+10 (gira de novo)
        const pos = started ? d + (spins % 2 === 0 ? 10 : 0) : 0;
        return (
          <span key={`d-${i}`} className="odo-col" aria-hidden="true">
            <span
              className="odo-strip"
              style={{
                transform: `translateY(${-pos}em)`,
                transitionDelay: reduced ? "0s" : `${index * 0.12 + di * 0.09}s`,
              }}
            >
              {DIGITS.map((n, k) => (
                <span key={k}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
      <span className="ml-1 text-[0.42em] font-medium tracking-normal text-electric" aria-hidden="true">
        {metric.suffix.trim()}
      </span>
    </p>
  );
}

export function ScaleMetricsMarquee() {
  const { METRICS, TECH_LOGOS } = useContent();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio >= 0.3) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: [0, 0.3] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const half = Math.ceil(TECH_LOGOS.length / 2);
  const t = useT();
  const rows = [TECH_LOGOS.slice(0, half), TECH_LOGOS.slice(half)];

  return (
    <section aria-labelledby="escala-titulo" className="relative border-b border-white/5 bg-graphite/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Escala em produção", "Scale in production")}</p>
            <h2 id="escala-titulo" className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              {t("Ordem de grandeza em produção.", "Production-grade orders of magnitude.")}
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400">
            {t(
              "Referências de escala de ambientes distribuídos que ajudei a sustentar, monitorar e migrar ao longo da minha trajetória.",
              "Scale references from distributed environments I have helped run, monitor and migrate throughout my career.",
            )}
          </p>
        </div>

        <div ref={gridRef} className="mt-10 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-5">
          {METRICS.map((m, i) => (
            <article
              key={m.label}
              className={`glass-panel flex min-h-[168px] flex-col justify-between rounded-2xl p-5 transition-transform duration-500 hover:-translate-y-1 ${
                i === METRICS.length - 1 ? "min-[480px]:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <h3 className="text-sm font-medium text-zinc-300">{m.label}</h3>
              <Odometer metric={m} started={started} index={i} />
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">{m.sublabel}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="marquee mt-16 grid grid-cols-[minmax(0,1fr)] gap-5 overflow-hidden" aria-label={t("Tecnologias do dia a dia", "Everyday technologies")}>
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">{t("Ecossistema do dia a dia", "Everyday ecosystem")}</p>
        {rows.map((row, r) => (
          <ul key={r} className={`marquee__row ${r === 1 ? "is-reverse" : ""}`}>
            {[...row, ...row].map((tech, i) => (
              <li
                key={`${tech}-${i}`}
                aria-hidden={i >= row.length ? true : undefined}
                className={`${i >= row.length ? "marquee__dup " : ""}inline-flex shrink-0 items-center gap-3 whitespace-nowrap font-display text-xl font-semibold tracking-[-0.02em] text-zinc-200/55 transition-colors hover:text-white sm:text-2xl`}
              >
                <span className="h-2 w-2 rotate-45 rounded-[2px] bg-electric/70" aria-hidden="true" />
                {tech}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
