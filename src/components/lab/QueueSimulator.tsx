"use client";

import { useEffect, useReducer, useRef } from "react";
import { AlertTriangle, Check, Pause, Play, RotateCcw, Send, Trash2, Zap } from "lucide-react";
import { useInView, useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";

/**
 * Simulador de mensageria: Publisher → Fila Principal → Consumer → ACK, com ramificação NACK → Retry (até 3x) → DLQ.
 * Um reducer puro avança o "relógio" a cada tick; o SVG só reposiciona as bolinhas (transição CSS em transform).
 */

type Stage = "publishing" | "queued" | "consuming" | "retry" | "acked" | "dlq";
type EventName = "PUBLISHED" | "CONSUMING" | "ACK" | "NACK" | "RETRY" | "MOVED_TO_DLQ" | "REDRIVE" | "CONSUMER_PAUSED" | "CONSUMER_RESUMED";

interface Msg {
  id: number;
  kind: "ok" | "fail";
  /** true depois do redrive: o "bug" foi corrigido e a mensagem passa a ser processada. */
  fixed: boolean;
  /** Falhas acumuladas (cada falha gera um retry até o limite). */
  failures: number;
  stage: Stage;
  until: number;
  seq: number;
}

interface LogEntry {
  n: number;
  at: number;
  event: EventName;
  msg?: number;
  detail?: string;
}

interface Mission {
  pressure: boolean;
  dlq: boolean;
  redrive: boolean;
}

interface SimState {
  msgs: Msg[];
  log: LogEntry[];
  consumerOn: boolean;
  counters: { published: number; acked: number; retries: number; dlq: number };
  nextId: number;
  nextLog: number;
  seq: number;
  mission: Mission;
}

const MAX_RETRIES = 3;
const PUBLISH_MS = 650;
const CONSUME_MS = 1050;
const RETRY_MS = 1300;
const ACK_SHOW_MS = 1400;

type Action =
  | { type: "tick"; now: number; wall: number }
  | { type: "publish"; kinds: ("ok" | "fail")[]; now: number; wall: number }
  | { type: "toggle"; wall: number }
  | { type: "redrive"; now: number; wall: number }
  | { type: "reset" };

const INITIAL: SimState = {
  msgs: [],
  log: [],
  consumerOn: true,
  counters: { published: 0, acked: 0, retries: 0, dlq: 0 },
  nextId: 1,
  nextLog: 1,
  seq: 1,
  mission: { pressure: false, dlq: false, redrive: false },
};

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case "reset":
      return { ...INITIAL, consumerOn: true };

    case "publish": {
      let nextId = state.nextId;
      let nextLog = state.nextLog;
      const added: Msg[] = [];
      const logs: LogEntry[] = [];
      action.kinds.forEach((kind, i) => {
        const id = nextId++;
        // rajada: cada mensagem sai um pouco depois da anterior
        added.push({ id, kind, fixed: false, failures: 0, stage: "publishing", until: action.now + PUBLISH_MS + i * 220, seq: 0 });
        logs.push({ n: nextLog++, at: action.wall + i * 220, event: "PUBLISHED", msg: id, detail: kind === "fail" ? "payload com bug" : "payload válido" });
      });
      return {
        ...state,
        msgs: [...state.msgs, ...added],
        log: [...logs.reverse(), ...state.log].slice(0, 80),
        nextId,
        nextLog,
        counters: { ...state.counters, published: state.counters.published + added.length },
        mission: action.kinds.includes("fail") ? { ...state.mission, pressure: true } : state.mission,
      };
    }

    case "toggle": {
      const on = !state.consumerOn;
      return {
        ...state,
        consumerOn: on,
        log: [{ n: state.nextLog, at: action.wall, event: on ? "CONSUMER_RESUMED" : "CONSUMER_PAUSED" } as LogEntry, ...state.log].slice(0, 80),
        nextLog: state.nextLog + 1,
      };
    }

    case "redrive": {
      const dead = state.msgs.filter((m) => m.stage === "dlq");
      if (dead.length === 0) return state;
      let seq = state.seq;
      let nextLog = state.nextLog;
      const logs: LogEntry[] = [];
      const msgs = state.msgs.map((m) => {
        if (m.stage !== "dlq") return m;
        logs.push({ n: nextLog++, at: action.wall, event: "REDRIVE", msg: m.id, detail: "DLQ → fila principal (bug corrigido)" });
        return { ...m, stage: "queued" as const, fixed: true, failures: 0, seq: seq++, until: action.now };
      });
      return { ...state, msgs, seq, nextLog, log: [...logs.reverse(), ...state.log].slice(0, 80) };
    }

    case "tick": {
      const { now, wall } = action;
      let { seq, nextLog } = state;
      const counters = { ...state.counters };
      const mission = { ...state.mission };
      const logs: LogEntry[] = [];
      const log = (event: EventName, msg?: number, detail?: string) => logs.push({ n: nextLog++, at: wall, event, msg, detail });
      let changed = false;

      let msgs: Msg[] = [];
      for (const m of state.msgs) {
        if (m.until > now || m.stage === "queued" || m.stage === "dlq") {
          msgs.push(m);
          continue;
        }
        changed = true;
        if (m.stage === "publishing") {
          msgs.push({ ...m, stage: "queued", seq: seq++ });
        } else if (m.stage === "consuming") {
          if (m.kind === "ok" || m.fixed) {
            counters.acked++;
            if (m.fixed) mission.redrive = true;
            log("ACK", m.id, m.fixed ? "reprocessada com sucesso" : "processada");
            msgs.push({ ...m, stage: "acked", until: now + ACK_SHOW_MS });
          } else {
            const failures = m.failures + 1;
            log("NACK", m.id, "exceção no consumer");
            if (failures <= MAX_RETRIES) {
              counters.retries++;
              log("RETRY", m.id, `${failures}/${MAX_RETRIES}`);
              msgs.push({ ...m, failures, stage: "retry", until: now + RETRY_MS });
            } else {
              counters.dlq++;
              mission.dlq = true;
              log("MOVED_TO_DLQ", m.id, `após ${MAX_RETRIES} retries`);
              msgs.push({ ...m, failures, stage: "dlq", until: Infinity });
            }
          }
        } else if (m.stage === "retry") {
          // volta para o fim da fila principal
          msgs.push({ ...m, stage: "queued", seq: seq++ });
        }
        // "acked" vencido: some da tela
      }

      // consumer com prefetch 1: pega a mais antiga da fila
      if (state.consumerOn && !msgs.some((m) => m.stage === "consuming")) {
        const next = msgs.filter((m) => m.stage === "queued").sort((a, b) => a.seq - b.seq)[0];
        if (next) {
          changed = true;
          log("CONSUMING", next.id, next.failures > 0 ? `tentativa ${next.failures + 1}` : next.fixed ? "após redrive" : "tentativa 1");
          msgs = msgs.map((m) => (m.id === next.id ? { ...m, stage: "consuming", until: now + CONSUME_MS } : m));
        }
      }

      if (!state.consumerOn && msgs.filter((m) => m.stage === "queued").length >= 3 && !mission.pressure) {
        mission.pressure = true;
        changed = true;
      }

      if (!changed) return state;
      return { ...state, msgs, seq, nextLog, counters, mission, log: [...logs.reverse(), ...state.log].slice(0, 80) };
    }
  }
}

/* ---------------------------------- layout ---------------------------------- */

type NodeId = "publisher" | "queue" | "consumer" | "ack" | "retry" | "dlq";
interface Layout {
  w: number;
  h: number;
  nodes: Record<NodeId, { x: number; y: number; w: number; h: number }>;
  paths: { d: string; tone: "main" | "ok" | "retry" | "dlq" | "redrive" }[];
}

const WIDE: Layout = {
  w: 920,
  h: 350,
  nodes: {
    publisher: { x: 85, y: 110, w: 138, h: 86 },
    queue: { x: 300, y: 110, w: 196, h: 92 },
    consumer: { x: 525, y: 110, w: 138, h: 86 },
    ack: { x: 795, y: 110, w: 168, h: 86 },
    retry: { x: 525, y: 270, w: 138, h: 86 },
    dlq: { x: 795, y: 270, w: 168, h: 86 },
  },
  paths: [
    { d: "M154 110 H202", tone: "main" },
    { d: "M398 110 H456", tone: "main" },
    { d: "M594 110 H711", tone: "ok" },
    { d: "M525 153 V227", tone: "retry" },
    { d: "M456 270 C360 270 330 220 320 156", tone: "retry" },
    { d: "M594 270 H711", tone: "dlq" },
    { d: "M795 313 C795 348 290 348 290 156", tone: "redrive" },
  ],
};

const NARROW: Layout = {
  w: 360,
  h: 660,
  nodes: {
    publisher: { x: 180, y: 50, w: 150, h: 78 },
    queue: { x: 180, y: 175, w: 220, h: 86 },
    consumer: { x: 180, y: 305, w: 150, h: 78 },
    ack: { x: 85, y: 450, w: 140, h: 78 },
    retry: { x: 275, y: 450, w: 140, h: 78 },
    dlq: { x: 275, y: 590, w: 140, h: 78 },
  },
  paths: [
    { d: "M180 89 V132", tone: "main" },
    { d: "M180 218 V266", tone: "main" },
    { d: "M160 344 C120 372 85 380 85 411", tone: "ok" },
    { d: "M200 344 C240 372 275 380 275 411", tone: "retry" },
    { d: "M345 450 C358 380 358 200 290 190", tone: "retry" },
    { d: "M275 489 V551", tone: "dlq" },
  ],
};

const TONE: Record<Layout["paths"][number]["tone"], string> = {
  main: "#38BDF8",
  ok: "#34D399",
  retry: "#F59E0B",
  dlq: "#F87171",
  redrive: "#A78BFA",
};

function msgColor(m: Msg): string {
  if (m.fixed) return "#22D3EE";
  if (m.kind === "ok") return "#34D399";
  return m.failures > 0 ? "#F87171" : "#F59E0B";
}

function positionOf(m: Msg, L: Layout, msgs: Msg[]): { x: number; y: number; hidden?: boolean } {
  const n = L.nodes;
  const inStage = (s: Stage) => msgs.filter((o) => o.stage === s).sort((a, b) => a.seq - b.seq || a.id - b.id);
  switch (m.stage) {
    case "publishing":
      return { x: n.publisher.x, y: n.publisher.y + 4 };
    case "queued": {
      const list = inStage("queued");
      const i = list.indexOf(m);
      const slots = 6;
      const k = Math.min(i, slots - 1);
      // a mais antiga (próxima a sair) fica do lado do consumer
      return { x: n.queue.x + n.queue.w / 2 - 22 - k * 26, y: n.queue.y + 4, hidden: i >= slots };
    }
    case "consuming":
      return { x: n.consumer.x, y: n.consumer.y + 4 };
    case "retry": {
      const i = inStage("retry").indexOf(m);
      return { x: n.retry.x - 30 + (i % 4) * 20, y: n.retry.y + 4 };
    }
    case "acked": {
      const i = inStage("acked").indexOf(m);
      return { x: n.ack.x - 40 + (i % 5) * 20, y: n.ack.y + 4 };
    }
    case "dlq": {
      const i = inStage("dlq").indexOf(m);
      return { x: n.dlq.x - 50 + (i % 6) * 20, y: n.dlq.y + 4 };
    }
  }
}

const EVENT_STYLE: Record<EventName, string> = {
  PUBLISHED: "text-sky-300",
  CONSUMING: "text-zinc-300",
  ACK: "text-emerald-300",
  NACK: "text-rose-300",
  RETRY: "text-amber-300",
  MOVED_TO_DLQ: "text-rose-400 font-semibold",
  REDRIVE: "text-violet-300",
  CONSUMER_PAUSED: "text-amber-200",
  CONSUMER_RESUMED: "text-emerald-200",
};

/** "1 confirmada" / "2 confirmadas" */
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const fmtTime = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}.${String(d.getMilliseconds()).padStart(3, "0")}`;
};

const CONCEPTS = [
  { k: "Publisher", t: "Quem produz o evento (uma API, um webhook). Publica e segue a vida — não espera o processamento." },
  { k: "Queue", t: "A fila guarda as mensagens com segurança até alguém consumir. É ela que desacopla quem envia de quem processa." },
  { k: "Consumer", t: "O worker que processa cada mensagem. Se cair ou pausar, nada se perde: a fila segura a carga." },
  { k: "ACK / NACK", t: "ACK confirma o processamento e remove a mensagem. NACK avisa que falhou — ela volta para nova tentativa." },
  { k: "DLQ", t: "Dead-Letter Queue: para onde vão as mensagens que esgotaram os retries, sem travar a fila principal." },
];

interface Props {
  onMissionComplete?: () => void;
}

export function QueueSimulator({ onMissionComplete }: Props) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const wide = useMediaQuery("(min-width: 768px)");
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef, { rootMargin: "200px" });
  const L = wide ? WIDE : NARROW;

  const active = state.msgs.some((m) => m.stage !== "dlq" && !(m.stage === "queued" && !state.consumerOn));

  useEffect(() => {
    if (!inView || !active) return;
    const id = window.setInterval(() => dispatch({ type: "tick", now: performance.now(), wall: Date.now() }), 110);
    return () => window.clearInterval(id);
  }, [inView, active]);

  const missionDone = state.mission.pressure && state.mission.dlq && state.mission.redrive;
  const notified = useRef(false);
  useEffect(() => {
    if (missionDone && !notified.current) {
      notified.current = true;
      onMissionComplete?.();
    }
  }, [missionDone, onMissionComplete]);

  const now = () => ({ now: performance.now(), wall: Date.now() });
  const count = (s: Stage) => state.msgs.filter((m) => m.stage === s).length;
  const queued = count("queued");
  const dlq = count("dlq");

  const btn =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div ref={rootRef}>
      {/* Missão */}
      <div className={`rounded-2xl border p-4 sm:p-5 ${missionDone ? "border-emerald-400/40 bg-emerald-400/[0.06]" : "border-[#FF6600]/30 bg-[#FF6600]/[0.05]"}`}>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF8A3D]">Mini missão (opcional)</p>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
          Missão: pause o consumer ou envie uma mensagem com falha até ela cair na DLQ e depois clique em Reprocessar DLQ.
        </p>
        <ol className="mt-3 flex flex-wrap gap-2 font-mono text-[11px]">
          {[
            { ok: state.mission.pressure, t: "1 · gerar pressão (pausa ou falha)" },
            { ok: state.mission.dlq, t: "2 · mensagem na DLQ" },
            { ok: state.mission.redrive, t: "3 · redrive + ACK" },
          ].map((s) => (
            <li
              key={s.t}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                s.ok ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-white/10 text-zinc-400"
              }`}
            >
              {s.ok ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" aria-hidden="true" />}
              {s.t}
            </li>
          ))}
        </ol>
        {missionDone && <p className="mt-3 text-sm font-medium text-emerald-200">Missão cumprida: você viu retry, DLQ e redrive funcionando sem perder nenhuma mensagem. 🎉</p>}
      </div>

      {/* Controles */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => dispatch({ type: "publish", kinds: ["ok"], ...now() })} className={`${btn} border-emerald-400/40 bg-emerald-400/10 text-emerald-100 hover:border-emerald-400/70`}>
          <Send size={14} aria-hidden="true" />
          Publicar Mensagem OK
        </button>
        <button type="button" onClick={() => dispatch({ type: "publish", kinds: ["fail"], ...now() })} className={`${btn} border-amber-400/40 bg-amber-400/10 text-amber-100 hover:border-amber-400/70`}>
          <AlertTriangle size={14} aria-hidden="true" />
          Publicar Mensagem com Falha
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "publish", kinds: ["ok", "ok", "fail", "ok", "ok"], ...now() })}
          className={`${btn} border-electric/40 bg-electric/10 text-sky-100 hover:border-electric/70`}
        >
          <Zap size={14} aria-hidden="true" />
          Disparar Rajada (5 eventos)
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "toggle", wall: Date.now() })}
          aria-pressed={!state.consumerOn}
          className={`${btn} ${state.consumerOn ? "border-white/15 text-zinc-200 hover:border-white/30" : "border-amber-300/60 bg-amber-300/15 text-amber-100"}`}
        >
          {state.consumerOn ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {state.consumerOn ? "Pausar Consumer" : "Ligar Consumer"}
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "redrive", ...now() })}
          disabled={dlq === 0}
          className={`${btn} border-violet-400/40 bg-violet-400/10 text-violet-100 hover:border-violet-400/70`}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reprocessar DLQ (Redrive)
        </button>
        <button type="button" onClick={() => dispatch({ type: "reset" })} className={`${btn} border-white/10 text-zinc-400 hover:text-white`} aria-label="Zerar simulador">
          <Trash2 size={14} aria-hidden="true" />
          <span className="sm:hidden">Zerar</span>
        </button>
      </div>

      {/* Diagrama */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] bg-[radial-gradient(circle_at_30%_20%,rgba(255,102,0,0.08),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.08),transparent_55%)]">
        <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full" role="img" aria-label="Diagrama do fluxo de mensagens: Publisher, Fila Principal, Consumer, ACK, Retry e DLQ">
          <defs>
            <filter id="lab-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Linhas de fluxo */}
          {L.paths.map((p, i) => (
            <g key={i}>
              <path d={p.d} fill="none" stroke={TONE[p.tone]} strokeOpacity={0.18} strokeWidth={6} strokeLinecap="round" />
              <path
                d={p.d}
                fill="none"
                stroke={TONE[p.tone]}
                strokeOpacity={p.tone === "redrive" ? 0.55 : 0.9}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray={p.tone === "redrive" ? "3 7" : "6 10"}
                className={reduced ? undefined : "lab-flow"}
                filter="url(#lab-glow)"
              />
            </g>
          ))}

          {/* Nós */}
          {(Object.keys(L.nodes) as NodeId[]).map((id) => {
            const nd = L.nodes[id];
            const meta: Record<NodeId, { title: string; sub: string; color: string }> = {
              publisher: { title: "Publisher", sub: plural(state.counters.published, "publicada", "publicadas"), color: "#38BDF8" },
              queue: { title: "Fila Principal", sub: `${queued} na fila`, color: "#FF6600" },
              consumer: {
                title: "Consumer",
                sub: state.consumerOn ? (count("consuming") ? "processando…" : "ocioso · ligado") : "PAUSADO",
                color: state.consumerOn ? "#38BDF8" : "#FBBF24",
              },
              ack: { title: "Processado (ACK)", sub: plural(state.counters.acked, "confirmada", "confirmadas"), color: "#34D399" },
              retry: { title: `Retry (até ${MAX_RETRIES}x)`, sub: plural(state.counters.retries, "retry", "retries"), color: "#F59E0B" },
              dlq: { title: "DLQ", sub: `${plural(dlq, "morta", "mortas")} · dead-letter`, color: "#F87171" },
            };
            const m = meta[id];
            const hot = (id === "dlq" && dlq > 0) || (id === "consumer" && !state.consumerOn) || (id === "queue" && queued >= 4);
            return (
              <g key={id}>
                <rect
                  x={nd.x - nd.w / 2}
                  y={nd.y - nd.h / 2}
                  width={nd.w}
                  height={nd.h}
                  rx={14}
                  fill="#0D1117"
                  stroke={m.color}
                  strokeOpacity={hot ? 0.95 : 0.45}
                  strokeWidth={hot ? 2 : 1.2}
                  filter={hot ? "url(#lab-glow)" : undefined}
                />
                <text x={nd.x} y={nd.y - nd.h / 2 + 21} textAnchor="middle" className="fill-white font-display" fontSize={14} fontWeight={600}>
                  {m.title}
                </text>
                <text x={nd.x} y={nd.y + nd.h / 2 - 10} textAnchor="middle" className="font-mono" fontSize={10} fill={m.color} fillOpacity={0.85}>
                  {m.sub}
                </text>
              </g>
            );
          })}

          {queued > 6 && (
            <text x={L.nodes.queue.x - L.nodes.queue.w / 2 + 10} y={L.nodes.queue.y - 6} className="font-mono" fontSize={10} fill="#FF8A3D">
              +{queued - 6}
            </text>
          )}

          {/* Mensagens */}
          {state.msgs.map((m) => {
            const pos = positionOf(m, L, state.msgs);
            const color = msgColor(m);
            return (
              <g
                key={m.id}
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px)`,
                  transition: reduced ? "none" : "transform .6s cubic-bezier(.2,.8,.2,1), opacity .3s",
                  opacity: pos.hidden ? 0 : m.stage === "acked" ? 0.75 : 1,
                }}
              >
                <circle r={10} fill={color} fillOpacity={0.22} className={reduced ? undefined : "lab-pop"} />
                <circle r={m.failures > 0 ? 8 : 6} fill={color} filter="url(#lab-glow)" />
                {m.failures > 0 && (
                  <text y={3.2} textAnchor="middle" className="font-mono" fontSize={9} fontWeight={700} fill="#09090B">
                    {Math.min(m.failures, MAX_RETRIES)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/[0.06] px-4 py-2.5 font-mono text-[10px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />mensagem OK</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />com bug</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#F87171]" aria-hidden="true" />já falhou (nº = retries)</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#22D3EE]" aria-hidden="true" />reprocessada</span>
          <span className="hidden items-center gap-1.5 md:inline-flex"><span className="h-px w-4 border-t border-dashed border-[#A78BFA]" aria-hidden="true" />caminho do redrive</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Log ao vivo */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07090d]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Log de eventos · ao vivo</p>
            <span className="font-mono text-[10px] text-zinc-600">{state.log.length} linhas</span>
          </div>
          <ol className="thin-scroll h-64 overflow-y-auto px-4 py-2 font-mono text-[11.5px] leading-[1.85]" aria-live="polite" aria-relevant="additions">
            {state.log.length === 0 && <li className="text-zinc-600">Publique uma mensagem para ver o fluxo…</li>}
            {state.log.map((l) => (
              <li key={l.n} className="flex gap-3 whitespace-nowrap">
                <span className="text-zinc-600">{fmtTime(l.at)}</span>
                <span className={`w-[118px] shrink-0 ${EVENT_STYLE[l.event]}`}>
                  {l.event === "RETRY" ? `RETRY ${l.detail}` : l.event}
                </span>
                {l.msg !== undefined && <span className="text-zinc-400">msg#{l.msg}</span>}
                {l.detail && l.event !== "RETRY" && <span className="truncate text-zinc-600">{l.detail}</span>}
              </li>
            ))}
          </ol>
        </div>

        {/* Conceitos */}
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {CONCEPTS.map((c) => (
            <li key={c.k} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF8A3D]">{c.k}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">{c.t}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
