"use client";

import { useRef, useState } from "react";
import { GraduationCap, MapPin, Trophy } from "lucide-react";
import { PROFILE, TIMELINE_MILESTONES } from "@/data/portfolio";
import { HoloCard } from "@/components/ui/HoloCard";
import { SmartImage } from "@/components/ui/SmartImage";
import { useInView } from "@/lib/motion";

/**
 * VAULT: components-vault/08-bento-grid-vivo + 09-cartao-holografico-3d
 * Bento em que cada bloco está vivo: pipeline de mensageria com interruptor de verdade (liga/desliga o fluxo),
 * ecossistema em camadas (faixas estáticas com destaque no hover), formação e o troféu Avalia 2025 (único bloco dourado). O Cartão Holográfico 3D
 * é o único elemento de alto impacto desta dobra. Tudo pausa fora da tela (data-live).
 */

const PIPELINE = ["C#/.NET", "RabbitMQ", "Elasticsearch", "Grafana"];

function PipelineTile() {
  const [on, setOn] = useState(true);
  return (
    <div className="glass-panel flex h-full flex-col rounded-3xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Pipeline ao vivo</p>
          <h3 className="mt-2 font-display text-xl font-semibold text-white">Mensageria até a observabilidade</h3>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Ligar ou desligar o fluxo de mensagens"
          onClick={() => setOn((v) => !v)}
          className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
            on ? "border-electric/60 bg-electric/30" : "border-white/15 bg-white/[0.06]"
          }`}
        >
          <span
            className={`absolute top-0.5 h-[22px] w-[22px] rounded-full shadow transition-all duration-300 ${
              on ? "left-[22px] bg-electric" : "left-0.5 bg-zinc-500"
            }`}
          />
        </button>
      </div>

      <div className="mt-auto pt-8">
        <div className="relative flex items-center justify-between">
          <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-white/10" aria-hidden="true">
            {on &&
              [0, 1, 2].map((k) => (
                <span
                  key={k}
                  className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-electric shadow-[0_0_10px_#38BDF8]"
                  style={{ animation: `packet 2.4s linear ${k * 0.8}s infinite` }}
                />
              ))}
          </div>
          {PIPELINE.map((n) => (
            <span
              key={n}
              className={`relative z-10 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors sm:text-[11px] ${
                on ? "border-electric/40 bg-obsidian text-sky-100" : "border-white/10 bg-obsidian text-zinc-500"
              }`}
            >
              {n}
            </span>
          ))}
        </div>
        <p className="mt-5 text-sm text-zinc-400">
          {on
            ? "Dezenas de milhares de mensagens por dia, com alertas automatizados via webhook."
            : "Fluxo pausado — é aqui que o alerta do Grafana avisa o time."}
        </p>
      </div>
    </div>
  );
}

const LAYERS: { n: string; name: string; items: string[] }[] = [
  { n: "01", name: "Core", items: ["C#/.NET 8", "ASP.NET Core", "Python"] },
  { n: "02", name: "Eventos", items: ["RabbitMQ", "Amazon SQS & SNS", "Webhooks"] },
  { n: "03", name: "Observabilidade", items: ["Elastic Stack", "Grafana", "OpenTelemetry"] },
  { n: "04", name: "Cloud & Web", items: ["AWS", "Docker", "Linux", "Next.js", "Firebase"] },
];

function LayersTile() {
  return (
    <div className="glass-panel flex h-full flex-col rounded-3xl p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Stack</p>
      <h3 className="mt-2 font-display text-xl font-semibold text-white">Ecossistema em Camadas</h3>
      <ol className="mt-5 flex flex-1 flex-col justify-end gap-1.5">
        {LAYERS.map((l) => (
          <li
            key={l.n}
            className="group relative flex flex-col gap-0.5 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3.5 py-2.5 transition-colors duration-300 hover:border-electric/35 hover:bg-electric/[0.06]"
          >
            <span
              className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-electric/0 transition-colors duration-300 group-hover:bg-electric"
              aria-hidden="true"
            />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500 transition-colors group-hover:text-sky-200">
              <span className="text-electric/80">{l.n}</span> · {l.name}
            </span>
            <span className="min-w-0 text-[13px] leading-snug text-zinc-300 transition-colors group-hover:text-white">
              {l.items.join(" · ")}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function EducationTile() {
  const ads = TIMELINE_MILESTONES.find((m) => m.id === "usjt-ads");
  const cc = TIMELINE_MILESTONES.find((m) => m.id === "usjt-cc");
  const road = TIMELINE_MILESTONES.find((m) => m.id === "roadmap-2027");
  const rows = [
    ads && { title: "Análise e Desenv. de Sistemas", meta: "USJT · Concluído 2025", gold: false },
    cc && { title: "Ciência da Computação", meta: `USJT · ${cc.period}`, gold: false },
    road && { title: "Pós-Graduação em IA", meta: "Roadmap · Jan → Dez/2027", gold: true },
  ].filter((r): r is { title: string; meta: string; gold: boolean } => Boolean(r));

  return (
    <div className="glass-panel flex h-full flex-col rounded-3xl p-6">
      <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">
        <GraduationCap size={14} aria-hidden="true" /> Formação
      </p>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.title} className="flex items-start gap-3">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.gold ? "bg-gold" : "bg-electric"}`} aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-zinc-100">{r.title}</span>
              <span className={`block font-mono text-[11px] ${r.gold ? "text-gold-soft" : "text-zinc-500"}`}>{r.meta}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-auto inline-flex items-center gap-2 pt-5 text-xs text-zinc-500">
        <MapPin size={13} aria-hidden="true" /> {PROFILE.location}
      </p>
    </div>
  );
}

function AwardTile() {
  return (
    <figure className="glass-panel-gold relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-3xl">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <SmartImage
          src={PROFILE.awardImage}
          alt="Troféu Premiação Avalia 2025 da Ger7: Matheus Oliveira, Plataformas — Fui destaque em 2025!"
          width={480}
          height={640}
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          fallback={
            <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(245,158,11,0.35),transparent_60%)]">
              <Trophy size={72} className="text-gold" aria-hidden="true" />
            </div>
          }
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent" aria-hidden="true" />
      </div>
      <figcaption className="relative -mt-16 p-6">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
          <Trophy size={13} aria-hidden="true" /> Premiação Avalia 2025
        </p>
        <p className="mt-2 font-display text-xl font-semibold text-white">Destaque em Plataformas</p>
        <p className="mt-1 text-sm text-amber-100/70">Ger7 Soluções · promovido a Analista de Sistemas I</p>
      </figcaption>
    </figure>
  );
}

export function AboutBentoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const live = useInView(sectionRef, { rootMargin: "120px 0px" });

  return (
    <section
      id="sobre"
      ref={sectionRef}
      data-live={live ? "true" : "false"}
      className="relative border-b border-white/5 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[auto_auto_auto]">
          {/* Bio */}
          <div className="glass-panel rounded-3xl p-7 sm:p-9 md:col-span-2 lg:col-span-4 lg:row-start-1">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">Sobre</p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
              Engenharia sólida nos bastidores. Curiosidade para construir do zero.
            </h2>
            <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-zinc-300 sm:text-base">
              Sou {PROFILE.fullName}, Analista de Sistemas I na Ger7 Soluções e graduando em Ciência da Computação (USJT).
              Comecei em 2024 como estagiário criando provas de conceito em observabilidade e, em pouco mais de dois anos,
              passei a atuar diretamente em sistemas distribuídos de alto volume, mensageria e nuvem.
            </p>
            <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-zinc-400 sm:text-base">
              Gosto de entender como as coisas funcionam por baixo dos panos — seja investigando bytes em um arquivo binário,
              capturando telemetria de corrida em tempo real ou colocando produtos web completos no ar.
            </p>
          </div>

          {/* Cartão holográfico */}
          <div className="glass-panel flex items-center rounded-3xl p-4 md:col-span-2 lg:col-span-2 lg:col-start-5 lg:row-span-2 lg:row-start-1">
            <HoloCard />
          </div>

          {/* Troféu Avalia */}
          <div className="md:row-span-2 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-2">
            <AwardTile />
          </div>

          {/* Pipeline */}
          <div className="lg:col-span-2 lg:col-start-3 lg:row-start-2">
            <PipelineTile />
          </div>

          {/* Ecossistema em camadas */}
          <div className="lg:col-span-2 lg:col-start-3 lg:row-start-3">
            <LayersTile />
          </div>

          {/* Formação */}
          <div className="md:col-span-2 lg:col-span-2 lg:col-start-5 lg:row-start-3">
            <EducationTile />
          </div>
        </div>
      </div>
    </section>
  );
}
