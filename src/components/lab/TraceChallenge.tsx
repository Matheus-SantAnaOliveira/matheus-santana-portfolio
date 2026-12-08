"use client";

import { useMemo, useState } from "react";
import { Check, Crosshair } from "lucide-react";
import { TechIcon } from "@/components/ui/TechIcons";

/**
 * Desafio 7: um trace distribuído (formato OpenTelemetry) de um POST /api/pedidos lento.
 * O visitante clica no span que mais contribui para a latência. A resposta certa é o padrão N+1:
 * 12 SELECTs sequenciais no estoque, cada um rápido sozinho, mas somando ~1,1 s.
 */

interface Span {
  id: string;
  name: string;
  service: "pedidos-api" | "auth" | "sql-server" | "rabbitmq" | "redis";
  start: number;
  duration: number;
  depth: number;
  parent?: string;
  attrs: Record<string, string>;
  /** Faz parte do grupo N+1 (resposta certa). */
  nPlusOne?: boolean;
}

const N1_COUNT = 12;
const N1_DUR = 92;

const SPANS: Span[] = (() => {
  const s: Span[] = [
    { id: "root", name: "POST /api/pedidos", service: "pedidos-api", start: 0, duration: 1860, depth: 0, attrs: { "http.method": "POST", "http.route": "/api/pedidos", "http.status_code": "201" } },
    { id: "auth", name: "auth.validar_token", service: "auth", start: 8, duration: 38, depth: 1, parent: "root", attrs: { "enduser.role": "atendente" } },
    { id: "svc", name: "PedidoService.Criar", service: "pedidos-api", start: 52, duration: 1745, depth: 1, parent: "root", attrs: { "code.function": "Criar", "pedido.itens": String(N1_COUNT) } },
    { id: "cli", name: "SELECT clientes", service: "sql-server", start: 58, duration: 31, depth: 2, parent: "svc", attrs: { "db.system": "mssql", "db.statement": "SELECT * FROM clientes WHERE id = @id" } },
  ];
  for (let i = 0; i < N1_COUNT; i++) {
    s.push({
      id: `est-${i}`,
      name: "SELECT estoque",
      service: "sql-server",
      start: 96 + i * (N1_DUR + 3),
      duration: N1_DUR + ((i * 7) % 9) - 4,
      depth: 2,
      parent: "svc",
      nPlusOne: true,
      attrs: { "db.system": "mssql", "db.statement": "SELECT qtd FROM estoque WHERE sku = @sku", "sku.index": `${i + 1}/${N1_COUNT}` },
    });
  }
  const after = 96 + N1_COUNT * (N1_DUR + 3);
  s.push(
    { id: "ins", name: "INSERT pedidos", service: "sql-server", start: after + 6, duration: 48, depth: 2, parent: "svc", attrs: { "db.system": "mssql", "db.statement": "INSERT INTO pedidos (...) VALUES (...)" } },
    { id: "pub", name: "rabbitmq publish pedido.criado", service: "rabbitmq", start: after + 60, duration: 44, depth: 2, parent: "svc", attrs: { "messaging.system": "rabbitmq", "messaging.destination": "pedidos.exchange" } },
    { id: "cache", name: "redis SET cache:pedido", service: "redis", start: after + 110, duration: 9, depth: 2, parent: "svc", attrs: { "db.system": "redis" } },
    { id: "ser", name: "serializar resposta", service: "pedidos-api", start: 1802, duration: 22, depth: 1, parent: "root", attrs: { "content.length": "1.4 KB" } },
  );
  return s;
})();

const TOTAL = SPANS[0].duration;

const SERVICE_COLOR: Record<Span["service"], string> = {
  "pedidos-api": "#38BDF8",
  auth: "#A78BFA",
  "sql-server": "#4FC3F7",
  rabbitmq: "#FF8A3D",
  redis: "#F87171",
};

function selfTime(span: Span): number {
  const kids = SPANS.filter((c) => c.parent === span.id);
  return Math.max(0, span.duration - kids.reduce((a, c) => a + c.duration, 0));
}

function feedback(span: Span): { ok: boolean; text: string } {
  if (span.nPlusOne) {
    const total = SPANS.filter((x) => x.nPlusOne).reduce((a, x) => a + x.duration, 0);
    return {
      ok: true,
      text: `Achou! É um N+1: ${N1_COUNT} SELECTs no estoque, um por item, em sequência. Cada um leva só ~${N1_DUR} ms, mas juntos somam ${total} ms (${Math.round((total / TOTAL) * 100)}% da requisição). Correção: buscar tudo de uma vez (WHERE sku IN (...)) ou paralelizar.`,
    };
  }
  if (span.id === "root" || span.id === "svc") {
    return {
      ok: false,
      text: `Esse span é longo (${span.duration} ms), mas o tempo próprio dele é só ${selfTime(span)} ms: ele fica esperando os filhos. Procure quem gasta o tempo de verdade.`,
    };
  }
  return { ok: false, text: `Esse leva só ${span.duration} ms — não explica uma requisição de ${(TOTAL / 1000).toFixed(2)} s. Olhe o padrão que se repete.` };
}

export function TraceChallenge({ done, onSolved }: { done: boolean; onSolved: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const span = useMemo(() => SPANS.find((s) => s.id === picked) ?? null, [picked]);
  const fb = span ? feedback(span) : null;

  const pick = (s: Span) => {
    setPicked(s.id);
    if (s.nPlusOne) onSolved();
  };

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] shadow-[0_30px_80px_-40px_rgba(245,168,0,0.3)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/[0.07] bg-black/40 px-4 py-2.5">
          <TechIcon brand="opentelemetry" size={16} colored />
          <span className="font-mono text-[11px] text-zinc-300">Trace</span>
          <span className="font-mono text-[11px] text-zinc-600">4bf92f3577b34da6</span>
          <span className="ml-auto font-mono text-[11px] text-zinc-400">
            {SPANS.length} spans · <span className="text-amber-200">{(TOTAL / 1000).toFixed(2)} s</span>
          </span>
        </div>

        <div className="thin-scroll overflow-x-auto">
          <div className="min-w-[640px] px-3 py-2">
            {/* régua */}
            <div className="grid grid-cols-[210px_minmax(0,1fr)_56px] items-end gap-2 pb-1 font-mono text-[10px] text-zinc-600">
              <span>span</span>
              <span className="relative h-4">
                {ticks.map((t) => (
                  <span key={t} className="absolute -translate-x-1/2" style={{ left: `${t * 100}%` }}>
                    {Math.round(TOTAL * t)}ms
                  </span>
                ))}
              </span>
              <span className="text-right">dur.</span>
            </div>
            <ol aria-label="Spans do trace — clique no maior gargalo">
              {SPANS.map((s) => {
                const sel = s.id === picked;
                const color = SERVICE_COLOR[s.service];
                const group = picked && span?.nPlusOne && s.nPlusOne;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => pick(s)}
                      aria-pressed={sel}
                      className={`grid w-full grid-cols-[210px_minmax(0,1fr)_56px] items-center gap-2 rounded-md px-1 py-[3px] text-left font-mono text-[11.5px] transition-colors ${
                        sel ? "bg-white/[0.08]" : group ? "bg-emerald-400/[0.07]" : "hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: s.depth * 14 }}>
                        <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: color }} aria-hidden="true" />
                        <span className={`truncate ${sel ? "text-white" : "text-zinc-300"}`}>{s.name}</span>
                      </span>
                      <span className="relative h-3.5 rounded-sm bg-white/[0.03]">
                        <span
                          className="absolute inset-y-0 rounded-sm"
                          style={{
                            left: `${(s.start / TOTAL) * 100}%`,
                            width: `max(2px, ${(s.duration / TOTAL) * 100}%)`,
                            background: color,
                            opacity: sel || group ? 1 : 0.7,
                            boxShadow: sel ? `0 0 10px ${color}` : undefined,
                          }}
                        />
                      </span>
                      <span className="text-right tabular-nums text-zinc-500">{s.duration}ms</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/[0.06] px-4 py-2.5 font-mono text-[10px] text-zinc-500">
          {(Object.keys(SERVICE_COLOR) as Span["service"][]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: SERVICE_COLOR[k] }} aria-hidden="true" />
              {k}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className={`rounded-2xl border p-5 ${done ? "border-emerald-400/30 bg-emerald-400/[0.04]" : "border-white/10 bg-white/[0.02]"}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5A800]">Desafio 7 · Traces</p>
            {done && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                <Check size={11} strokeWidth={3} aria-hidden="true" /> concluído
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold text-white">Ache o gargalo do POST /api/pedidos</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            A criação de pedido está levando quase 2 segundos. No trace ao lado (como no Jaeger, Zipkin ou Kibana APM), clique no
            span que mais contribui para essa latência.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0e14] p-5" aria-live="polite">
          {!span ? (
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-500">
              <Crosshair size={16} className="mt-0.5 shrink-0 text-zinc-600" aria-hidden="true" />
              Clique numa linha do trace para ver os detalhes do span.
            </p>
          ) : (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Span selecionado</p>
              <p className="mt-1 font-mono text-[13px] text-white">{span.name}</p>
              <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-[11.5px]">
                <dt className="text-zinc-500">service.name</dt>
                <dd className="truncate text-zinc-300">{span.service}</dd>
                <dt className="text-zinc-500">duração</dt>
                <dd className="text-zinc-300">{span.duration} ms</dd>
                <dt className="text-zinc-500">tempo próprio</dt>
                <dd className="text-zinc-300">{selfTime(span)} ms</dd>
                {Object.entries(span.attrs).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="break-all text-sky-200">{v}</dd>
                  </div>
                ))}
              </dl>
              {fb && (
                <p
                  className={`mt-4 rounded-xl border px-3 py-2.5 text-[13px] leading-relaxed ${
                    fb.ok ? "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-100" : "border-amber-400/25 bg-amber-400/[0.06] text-amber-100"
                  }`}
                >
                  {fb.ok ? "✓ " : ""}
                  {fb.text}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
