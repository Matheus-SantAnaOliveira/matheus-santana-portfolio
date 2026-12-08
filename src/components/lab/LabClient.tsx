"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Link2, RotateCcw, Share2, Trophy } from "lucide-react";
import { BRAND_COLORS, TechIcon } from "@/components/ui/TechIcons";
import { CodeChallenges } from "./CodeChallenges";
import { KqlArena, type KqlChallengeId } from "./KqlArena";
import { QueueSimulator } from "./QueueSimulator";
import { SqlChallenge } from "./SqlChallenge";
import { TraceChallenge } from "./TraceChallenge";
import { trackEvent } from "@/lib/analytics";
import type { ChallengeId } from "./challenges";
import type { TechBrand } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/motion";

type DoneId = ChallengeId | KqlChallengeId | "sql-1" | "trace-1";
/** Ordem = numeração dos desafios (1 a 7). */
const ALL: DoneId[] = ["csharp", "python", "typescript", "kql-1", "kql-2", "sql-1", "trace-1"];
const STORAGE_KEY = "lab-progress-v1";
const LAB_URL = "https://matheussantanadev-imvsx.web.app/lab";
const SHARE_TEXT =
  "Completei os 7 desafios do Lab Interativo de Engenharia do Matheus Sant Ana: C#, Python, TypeScript, KQL, SQL, um trace do OpenTelemetry e uma fila com Retry/DLQ. Consegue também?";

/** Compartilhar a conquista: LinkedIn, menu nativo do celular (quando existe) e copiar o link. */
function ShareAchievement() {
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${LAB_URL}`);
      setCopied(true);
      trackEvent("lab_share", { method: "copy" });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard bloqueado: o botão do LinkedIn continua funcionando */
    }
  };
  const native = async () => {
    try {
      await navigator.share({ title: "Lab Interativo de Engenharia", text: SHARE_TEXT, url: LAB_URL });
      trackEvent("lab_share", { method: "native" });
    } catch {
      /* usuário cancelou */
    }
  };
  const btn = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors";

  return (
    <div className="relative mt-4 flex flex-wrap gap-2">
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(LAB_URL)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("lab_share", { method: "linkedin" })}
        className={`${btn} bg-[#0A66C2] text-white hover:bg-[#0b75de]`}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
        </svg>
        Compartilhar no LinkedIn
      </a>
      {canNative && (
        <button type="button" onClick={native} className={`${btn} border border-white/15 text-zinc-100 hover:border-white/30`}>
          <Share2 size={15} aria-hidden="true" />
          Compartilhar
        </button>
      )}
      <button type="button" onClick={copy} className={`${btn} border border-white/15 text-zinc-100 hover:border-white/30`} aria-live="polite">
        {copied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
        {copied ? "Link copiado!" : "Copiar link"}
      </button>
    </div>
  );
}

interface TechCard {
  brand: TechBrand;
  name: string;
  sub: string;
  glow: string;
  target: "desafios" | "kql" | "sql" | "trace" | "mensageria";
  code?: ChallengeId;
  done: DoneId[];
}

const TECH: TechCard[] = [
  { brand: "dotnet", name: "C# / .NET", sub: "LINQ", glow: BRAND_COLORS.dotnet, target: "desafios", code: "csharp", done: ["csharp"] },
  { brand: "python", name: "Python", sub: "List comprehension", glow: "#FFD43B", target: "desafios", code: "python", done: ["python"] },
  { brand: "typescript", name: "TypeScript", sub: "Tipos + filter/map", glow: "#3B8EEA", target: "desafios", code: "typescript", done: ["typescript"] },
  { brand: "elastic", name: "Elastic / KQL", sub: "Mini-Kibana", glow: BRAND_COLORS.elastic, target: "kql", done: ["kql-1", "kql-2"] },
  { brand: "sql", name: "SQL", sub: "Consulta em OS", glow: BRAND_COLORS.sql, target: "sql", done: ["sql-1"] },
  { brand: "opentelemetry", name: "OpenTelemetry", sub: "Trace & gargalo", glow: BRAND_COLORS.opentelemetry, target: "trace", done: ["trace-1"] },
  { brand: "rabbitmq", name: "RabbitMQ / Mensageria", sub: "Retry & DLQ", glow: BRAND_COLORS.rabbitmq, target: "mensageria", done: [] },
];

const CONFETTI = ["#38BDF8", "#F59E0B", "#34D399", "#A78BFA", "#FF6600", "#FBBF24"];

function SectionHeader({ id, kicker, title, text, color }: { id: string; kicker: string; title: string; text: string; color: string }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.22em]" style={{ color }}>
        {kicker}
      </p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
        {title}
      </h2>
      <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-zinc-400">{text}</p>
    </header>
  );
}

export function LabClient() {
  const reduced = usePrefersReducedMotion();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [activeCode, setActiveCode] = useState<ChallengeId>("csharp");
  const [missionDone, setMissionDone] = useState(false);

  // progresso salvo só neste navegador (conveniência; a página funciona sem isso)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const clean: Record<string, boolean> = {};
          ALL.forEach((k) => {
            if ((parsed as Record<string, unknown>)[k] === true) clean[k] = true;
          });
          setDone(clean);
        }
      }
    } catch {
      /* armazenamento indisponível: segue sem persistir */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* ignora */
    }
  }, [done, loaded]);

  // ref com o estado mais recente: os eventos do GA4 disparam uma única vez, fora do updater do setState
  const doneRef = useRef(done);
  doneRef.current = done;

  const solve = useCallback((id: DoneId) => {
    const prev = doneRef.current;
    if (prev[id]) return;
    const next = { ...prev, [id]: true };
    doneRef.current = next;
    setDone(next);
    trackEvent("lab_challenge_complete", { challenge_id: id, challenge_number: ALL.indexOf(id) + 1 });
    if (ALL.every((k) => next[k])) trackEvent("lab_all_complete", { total: ALL.length });
  }, []);
  const onMission = useCallback(() => {
    setMissionDone(true);
    trackEvent("lab_mission_complete", { mission: "dlq_redrive" });
  }, []);

  const count = ALL.filter((k) => done[k]).length;
  const complete = count === ALL.length;

  const go = (t: TechCard) => {
    if (t.code) setActiveCode(t.code);
    document.getElementById(t.target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <main className="relative z-10">
      {/* Topo */}
      <section className="relative overflow-hidden border-b border-white/5 pb-12 pt-28 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_15%_0%,rgba(56,189,248,0.14),transparent_60%),radial-gradient(45%_40%_at_95%_30%,rgba(255,102,0,0.08),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Voltar ao portfólio
          </Link>

          <p className="mt-8 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-electric">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric/60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
            </span>
            /lab · 100% no navegador
          </p>
          <h1 className="mt-4 max-w-[18ch] font-display text-[clamp(2.3rem,6vw+0.4rem,4.6rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white">
            Lab Interativo de <span className="text-electric">Engenharia</span>
          </h1>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-zinc-300 sm:text-lg">
            Pratique desafios rápidos nas linguagens que uso no dia a dia, teste consultas KQL em um mini-Kibana ao vivo e simule
            uma fila com Retry e DLQ. Bônus: uma consulta SQL e a caça a um gargalo num trace do OpenTelemetry.
          </p>

          {/* Faixa de tecnologias */}
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {TECH.map((t) => {
              const ok = t.done.length > 0 ? t.done.every((d) => done[d]) : missionDone;
              return (
                <li key={t.name} className={t.brand === "rabbitmq" ? "col-span-2 sm:col-span-1" : undefined}>
                  <button
                    type="button"
                    onClick={() => go(t)}
                    style={{ ["--glow" as string]: t.glow }}
                    className="group relative flex h-full w-full flex-col items-start gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-[color:var(--glow)] hover:shadow-[0_18px_50px_-22px_var(--glow)] motion-reduce:hover:translate-y-0"
                  >
                    <span
                      className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-60"
                      style={{ background: t.glow }}
                      aria-hidden="true"
                    />
                    <span
                      className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-black/40"
                      style={{ boxShadow: `0 0 22px -6px ${t.glow}` }}
                    >
                      <TechIcon brand={t.brand} size={24} colored />
                    </span>
                    <span className="relative">
                      <span className="block font-display text-[15px] font-semibold leading-tight text-white [overflow-wrap:anywhere]">{t.name}</span>
                      <span className="mt-0.5 block font-mono text-[10.5px] text-zinc-500">{t.sub}</span>
                    </span>
                    {ok && (
                      <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-emerald-400/20 text-emerald-300" aria-label="concluído">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Barra de progresso do visitante (fixa abaixo da navbar) */}
      <div className="sticky top-[68px] z-30 border-b border-white/5 bg-obsidian/80 backdrop-blur-xl sm:top-[76px]">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <p className="shrink-0 font-mono text-xs text-zinc-300" aria-live="polite">
            <span className={`font-semibold ${complete ? "text-gold-soft" : "text-electric"}`}>{count}</span> / {ALL.length} desafios concluídos
          </p>
          <div className="flex min-w-0 flex-1 gap-1.5" aria-hidden="true">
            {ALL.map((k) => (
              <span key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                <span
                  className={`block h-full rounded-full transition-[width] duration-700 ease-out ${complete ? "bg-gradient-to-r from-gold to-gold-soft" : "bg-gradient-to-r from-electric-glow to-electric"}`}
                  style={{ width: done[k] ? "100%" : "0%" }}
                />
              </span>
            ))}
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={() => setDone({})}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:text-white"
              aria-label="Zerar progresso"
              title="Zerar progresso"
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {complete && (
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-[linear-gradient(120deg,rgba(245,158,11,0.16),rgba(13,17,23,0.9)_55%,rgba(56,189,248,0.10))] p-5 sm:p-6" role="status">
            {!reduced &&
              Array.from({ length: 18 }, (_, i) => (
                <span
                  key={i}
                  className="pointer-events-none absolute top-0 h-2 w-1.5 rounded-sm"
                  style={{
                    left: `${(i * 37) % 100}%`,
                    background: CONFETTI[i % CONFETTI.length],
                    animation: `lab-confetti ${1.4 + (i % 5) * 0.25}s ease-out ${(i % 6) * 0.12}s both`,
                  }}
                  aria-hidden="true"
                />
              ))}
            <div className="relative flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold" aria-hidden="true">
                <Trophy size={22} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold text-white sm:text-xl">Conquista desbloqueada: Engenheiro(a) Full-Lab 🏆</p>
                <p className="mt-1 text-sm text-zinc-300">
                  {ALL.length} de {ALL.length} — C#, Python, TypeScript, KQL, SQL e traces. Bora conversar sobre isso de verdade?{" "}
                  <Link href="/#contato" className="font-medium text-gold-soft underline-offset-4 hover:underline">
                    Falar comigo →
                  </Link>
                </p>
                <ShareAchievement />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A — Desafios de código */}
      <section id="desafios" aria-labelledby="desafios-title" className="scroll-mt-36 border-b border-white/5 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            id="desafios"
            kicker="Bloco A · Desafios 1–3"
            title="Três desafios rápidos de código"
            text="Complete a lacuna, rode os testes unitários e veja o resultado na hora. Tudo roda no seu navegador — nada é enviado para servidor."
            color="#38BDF8"
          />
          <CodeChallenges active={activeCode} onSelect={setActiveCode} done={done} onSolved={solve} />
        </div>
      </section>

      {/* B — KQL */}
      <section id="kql" aria-labelledby="kql-title" className="scroll-mt-36 border-b border-white/5 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            id="kql"
            kicker="Bloco B · Desafios 4–5"
            title="Mini Arena Elastic & KQL"
            text="O Elastic Stack junta, guarda e pesquisa logs em escala. No Kibana, o KQL é o jeito rápido de filtrar: escreva a consulta e a tabela responde ao vivo — o desafio fecha sozinho quando o resultado bater."
            color="#00BFB3"
          />
          <KqlArena done={done} onSolved={solve} />
        </div>
      </section>

      {/* C — SQL & Traces */}
      <section id="dados" aria-labelledby="dados-title" className="scroll-mt-36 border-b border-white/5 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            id="dados"
            kicker="Bloco C · Desafios 6–7"
            title="Dados & Traces: SQL e OpenTelemetry"
            text="Duas tarefas do dia a dia de quem sustenta sistema em produção: tirar a resposta certa do banco e descobrir, num trace distribuído, onde a requisição está perdendo tempo."
            color="#4FC3F7"
          />
          <div id="sql" className="scroll-mt-36">
            <SqlChallenge done={Boolean(done["sql-1"])} onSolved={() => solve("sql-1")} />
          </div>
          <div id="trace" className="mt-12 scroll-mt-36">
            <TraceChallenge done={Boolean(done["trace-1"])} onSolved={() => solve("trace-1")} />
          </div>
        </div>
      </section>

      {/* D — Mensageria */}
      <section id="mensageria" aria-labelledby="mensageria-title" className="scroll-mt-36 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            id="mensageria"
            kicker="Bloco D · Simulador"
            title="Publisher → Fila → Consumer → Retry → DLQ"
            text="O padrão que uso em produção com RabbitMQ: publique mensagens, quebre o consumer de propósito e veja como a fila segura a carga, tenta de novo e isola o que não tem jeito na DLQ."
            color="#FF8A3D"
          />
          <QueueSimulator onMissionComplete={onMission} />
        </div>
      </section>

      <footer className="border-t border-white/5 px-4 pb-28 pt-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-zinc-500 sm:flex-row">
          <p>Lab Interativo · feito com Next.js, TypeScript e zero back-end.</p>
          <Link href="/" className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.16em] hover:text-electric">
            <ArrowLeft size={13} aria-hidden="true" />
            Voltar ao portfólio
          </Link>
        </div>
      </footer>
    </main>
  );
}
