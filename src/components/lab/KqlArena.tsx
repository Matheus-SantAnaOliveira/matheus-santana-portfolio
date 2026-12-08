"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, Database, Download, Search, X } from "lucide-react";
import { runKql, type LogDoc } from "./kql";
import { TechIcon } from "@/components/ui/TechIcons";

/** 12 logs realistas em memória (formato ECS simplificado, como chegariam via Elastic Agent). */
export const LOGS: LogDoc[] = [
  { "@timestamp": "2026-12-08T10:42:01.112Z", "service.name": "pedidos-api", "http.status": 201, "response.time_ms": 120, env: "prod", message: "POST /pedidos criado #48211" },
  { "@timestamp": "2026-12-08T10:42:03.540Z", "service.name": "pedidos-api", "http.status": 503, "response.time_ms": 2310, env: "prod", message: "Timeout ao publicar evento no RabbitMQ" },
  { "@timestamp": "2026-12-08T10:42:04.018Z", "service.name": "estoque-worker", "http.status": 200, "response.time_ms": 85, env: "prod", message: "Baixa de estoque aplicada SKU-7781" },
  { "@timestamp": "2026-12-08T10:42:06.771Z", "service.name": "pagamentos-api", "http.status": 500, "response.time_ms": 940, env: "prod", message: "Gateway Pix retornou erro interno" },
  { "@timestamp": "2026-12-08T10:42:07.205Z", "service.name": "pedidos-api", "http.status": 404, "response.time_ms": 45, env: "prod", message: "Pedido #99999 não encontrado" },
  { "@timestamp": "2026-12-08T10:42:09.390Z", "service.name": "notificacoes-worker", "http.status": 200, "response.time_ms": 1250, env: "prod", message: "WhatsApp enviado com atraso" },
  { "@timestamp": "2026-12-08T10:42:11.002Z", "service.name": "pedidos-api", "http.status": 500, "response.time_ms": 870, env: "staging", message: "NullReferenceException em PedidoService" },
  { "@timestamp": "2026-12-08T10:42:12.648Z", "service.name": "estoque-worker", "http.status": 200, "response.time_ms": 910, env: "staging", message: "Reindexação parcial concluída" },
  { "@timestamp": "2026-12-08T10:42:14.233Z", "service.name": "pedidos-api", "http.status": 502, "response.time_ms": 1480, env: "prod", message: "Bad gateway: estoque-worker indisponível" },
  { "@timestamp": "2026-12-08T10:42:15.870Z", "service.name": "pagamentos-api", "http.status": 200, "response.time_ms": 310, env: "prod", message: "Pix confirmado via webhook" },
  { "@timestamp": "2026-12-08T10:42:17.114Z", "service.name": "auth-api", "http.status": 401, "response.time_ms": 22, env: "prod", message: "Token expirado" },
  { "@timestamp": "2026-12-08T10:42:18.502Z", "service.name": "pedidos-api", "http.status": 200, "response.time_ms": 805, env: "prod", message: "GET /pedidos?page=12 respondeu lento" },
];

export type KqlChallengeId = "kql-1" | "kql-2";

interface KqlChallenge {
  id: KqlChallengeId;
  n: number;
  title: string;
  goal: string;
  example: string;
  expected: (d: LogDoc) => boolean;
}

const KQL_CHALLENGES: KqlChallenge[] = [
  {
    id: "kql-1",
    n: 4,
    title: "Erros 5xx do pedidos-api",
    goal: "Encontre todos os erros de servidor (5xx) do serviço pedidos-api — em qualquer ambiente.",
    example: 'service.name: "pedidos-api" and http.status >= 500',
    expected: (d) => d["service.name"] === "pedidos-api" && Number(d["http.status"]) >= 500,
  },
  {
    id: "kql-2",
    n: 5,
    title: "Requisições lentas em produção",
    goal: "Encontre as requisições de produção que demoraram mais de 800 ms.",
    example: 'env: "prod" and response.time_ms > 800',
    expected: (d) => d.env === "prod" && Number(d["response.time_ms"]) > 800,
  },
];

const CHIPS = ['service.name: "pedidos-api"', "http.status >= 500", 'env: "prod"', "response.time_ms > 800", "and", "or", "not", "message: *timeout*", "(  )"];

const FIELDS = ["@timestamp", "service.name", "http.status", "response.time_ms", "env", "message"] as const;

const GUIDE = [
  {
    step: "01",
    title: "Ingestão",
    sub: "Logstash / Elastic Agent",
    text: "Coleta logs e métricas dos serviços, padroniza os campos e envia tudo para o Elasticsearch.",
  },
  {
    step: "02",
    title: "Armazenamento & Índice",
    sub: "Elasticsearch",
    text: "Guarda cada log como um documento JSON indexado — dá para buscar em bilhões deles em milissegundos.",
  },
  {
    step: "03",
    title: "Busca & Dashboards",
    sub: "Kibana + KQL",
    text: "O Kibana é a tela; o KQL é a linguagem de filtro: você escreve campo: valor e a tabela responde na hora.",
  },
];

const sameSet = (a: LogDoc[], b: LogDoc[]) => a.length === b.length && a.every((x) => b.includes(x));

function statusColor(s: number): string {
  if (s >= 500) return "text-rose-300 bg-rose-400/10 border-rose-400/30";
  if (s >= 400) return "text-amber-200 bg-amber-400/10 border-amber-400/30";
  return "text-emerald-200 bg-emerald-400/10 border-emerald-400/25";
}

interface Props {
  done: Record<string, boolean>;
  onSolved: (id: KqlChallengeId) => void;
}

export function KqlArena({ done, onSolved }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [showExample, setShowExample] = useState<Partial<Record<KqlChallengeId, boolean>>>({});

  const result = useMemo(() => runKql(query, LOGS), [query]);
  const expectedSets = useMemo(() => KQL_CHALLENGES.map((c) => LOGS.filter(c.expected)), []);
  const matchedNow = useMemo(
    () => KQL_CHALLENGES.map((_, i) => query.trim() !== "" && !result.error && sameSet(result.matches, expectedSets[i])),
    [query, result, expectedSets],
  );

  // validação ao vivo: a tabela filtrada bate com o conjunto esperado → desafio concluído
  useEffect(() => {
    KQL_CHALLENGES.forEach((c, i) => {
      if (matchedNow[i] && !done[c.id]) onSolved(c.id);
    });
  }, [matchedNow, done, onSolved]);

  const addChip = (chip: string) => {
    setQuery((q) => {
      if (chip === "(  )") return q.trim() ? `(${q.trim()})` : "( )";
      const sep = q.trim() === "" ? "" : " ";
      return `${q.trimEnd()}${sep}${chip}`;
    });
  };

  return (
    <div>
      {/* Mini guia ELK */}
      <ol className="grid gap-3 md:grid-cols-3">
        {GUIDE.map((g, i) => (
          <li key={g.step} className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="text-[#00BFB3]">{g.step}</span>
              <span className="text-zinc-500">{g.sub}</span>
            </div>
            <h4 className="mt-2 flex items-center gap-2 font-display text-base font-semibold text-white">
              {i === 0 ? <Download size={16} className="text-[#00BFB3]" aria-hidden="true" /> : i === 1 ? <Database size={16} className="text-[#00BFB3]" aria-hidden="true" /> : <Search size={16} className="text-[#00BFB3]" aria-hidden="true" />}
              {g.title}
            </h4>
            <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">{g.text}</p>
            {i < GUIDE.length - 1 && (
              <ArrowRight
                size={16}
                className="absolute -right-[15px] top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-obsidian text-[#00BFB3] md:block"
                aria-hidden="true"
              />
            )}
          </li>
        ))}
      </ol>

      {/* Desafios KQL */}
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {KQL_CHALLENGES.map((c, i) => {
          const ok = Boolean(done[c.id]);
          return (
            <div
              key={c.id}
              className={`rounded-2xl border p-5 transition-colors ${
                matchedNow[i] ? "border-emerald-400/50 bg-emerald-400/[0.06]" : ok ? "border-emerald-400/25 bg-white/[0.02]" : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00BFB3]">Desafio {c.n} · KQL</p>
                {ok ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    <Check size={11} strokeWidth={3} aria-hidden="true" /> concluído
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-zinc-500">{expectedSets[i].length} docs esperados</span>
                )}
              </div>
              <h4 className="mt-2 font-display text-base font-semibold text-white">{c.title}</h4>
              <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">{c.goal}</p>
              <button
                type="button"
                onClick={() => setShowExample((s) => ({ ...s, [c.id]: !s[c.id] }))}
                className="mt-3 font-mono text-[11px] text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline"
                aria-expanded={Boolean(showExample[c.id])}
              >
                {showExample[c.id] ? "esconder exemplo" : "travou? ver um exemplo"}
              </button>
              {showExample[c.id] && (
                <button
                  type="button"
                  onClick={() => setQuery(c.example)}
                  className="mt-2 block w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-left font-mono text-[12px] text-sky-100 hover:border-[#00BFB3]/50"
                  title="Usar esta consulta"
                >
                  {c.example}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Mini Kibana Discover */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] shadow-[0_30px_80px_-40px_rgba(0,191,179,0.35)]">
        <div className="flex items-center gap-2 border-b border-white/[0.07] bg-black/40 px-4 py-2.5">
          <TechIcon brand="elastic" size={16} colored />
          <span className="font-mono text-[11px] text-zinc-300">Discover</span>
          <span className="font-mono text-[11px] text-zinc-600">· logs-servicos-*</span>
          <span className="ml-auto font-mono text-[11px] text-zinc-500">
            <span className="text-white">{result.error ? 0 : result.matches.length}</span> hits
          </span>
        </div>

        <div className="border-b border-white/[0.07] p-3 sm:p-4">
          <label htmlFor="kql-input" className="sr-only">
            Consulta KQL
          </label>
          <div
            className={`flex items-center gap-2 rounded-xl border bg-black/40 px-3 transition-colors focus-within:border-[#00BFB3] ${
              result.error ? "border-rose-400/60" : "border-white/10"
            }`}
          >
            <Search size={15} className="shrink-0 text-zinc-500" aria-hidden="true" />
            <input
              id="kql-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Filtre com KQL, ex.: service.name: "pedidos-api"'
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 bg-transparent font-mono text-[13px] text-zinc-100 outline-none focus-visible:outline-none placeholder:text-zinc-600"
            />
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#00BFB3] sm:inline">KQL</span>
            {query && (
              <button type="button" onClick={() => setQuery("")} className="grid h-8 w-8 place-items-center rounded-full text-zinc-500 hover:text-white" aria-label="Limpar consulta">
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Atalhos de sintaxe">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => addChip(c)}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-[#00BFB3]/50 hover:text-white"
              >
                {c === "(  )" ? "( agrupar )" : c}
              </button>
            ))}
          </div>
          <p className="mt-2 min-h-[1.25rem] font-mono text-[11px]" aria-live="polite">
            {result.error ? (
              <span className="text-rose-300">✗ Erro de sintaxe: {result.error.message}</span>
            ) : result.unknownFields.length > 0 ? (
              <span className="text-amber-200">⚠ Campo inexistente: {result.unknownFields.join(", ")} — confira os nomes na tabela.</span>
            ) : matchedNow.some(Boolean) ? (
              <span className="text-emerald-300">✓ Resultado bate com o desafio {KQL_CHALLENGES[matchedNow.findIndex(Boolean)].n}!</span>
            ) : (
              <span className="text-zinc-600">Suporta : &gt;= &gt; &lt;= &lt; · and / or / not · aspas · curinga *</span>
            )}
          </p>
        </div>

        <div className="thin-scroll max-h-[440px] overflow-auto">
          <table className="w-full min-w-[720px] border-collapse text-left font-mono text-[12px]">
            <thead className="sticky top-0 z-10 bg-[#0d131b] text-[10px] uppercase tracking-[0.12em] text-zinc-500">
              <tr>
                <th scope="col" className="w-8 px-3 py-2.5" />
                {FIELDS.map((f) => (
                  <th key={f} scope="col" className="whitespace-nowrap px-3 py-2.5 font-medium">
                    {f}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!result.error &&
                result.matches.map((d) => {
                  const idx = LOGS.indexOf(d);
                  const isOpen = open === idx;
                  const status = Number(d["http.status"]);
                  const slow = Number(d["response.time_ms"]) > 800;
                  return (
                    <FragmentRow
                      key={idx}
                      isOpen={isOpen}
                      onToggle={() => setOpen(isOpen ? null : idx)}
                      doc={d}
                      cells={[
                        <span key="t" className="whitespace-nowrap text-zinc-500">
                          {String(d["@timestamp"]).slice(11, 23)}
                        </span>,
                        <span key="s" className="whitespace-nowrap text-sky-200">
                          {d["service.name"]}
                        </span>,
                        <span key="h" className={`inline-block rounded border px-1.5 py-px ${statusColor(status)}`}>
                          {status}
                        </span>,
                        <span key="r" className={slow ? "text-amber-200" : "text-zinc-400"}>
                          {d["response.time_ms"]}
                        </span>,
                        <span key="e" className={d.env === "prod" ? "text-zinc-200" : "text-violet-300"}>
                          {d.env}
                        </span>,
                        <span key="m" className="text-zinc-300">
                          {d.message}
                        </span>,
                      ]}
                    />
                  );
                })}
              {(result.error || result.matches.length === 0) && (
                <tr>
                  <td colSpan={FIELDS.length + 1} className="px-4 py-10 text-center text-zinc-500">
                    Nenhum documento corresponde à consulta.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function FragmentRow({ isOpen, onToggle, doc, cells }: { isOpen: boolean; onToggle: () => void; doc: LogDoc; cells: ReactNode[] }) {
  return (
    <>
      <tr className={`border-t border-white/[0.05] transition-colors hover:bg-white/[0.03] ${isOpen ? "bg-white/[0.03]" : ""}`}>
        <td className="px-3 py-2">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Fechar documento JSON" : "Ver documento JSON"}
            className="grid h-6 w-6 place-items-center rounded text-zinc-500 hover:bg-white/10 hover:text-white"
          >
            <ChevronDown size={13} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </td>
        {cells.map((c, i) => (
          <td key={i} className="px-3 py-2 align-middle">
            {c}
          </td>
        ))}
      </tr>
      {isOpen && (
        <tr className="bg-black/40">
          <td colSpan={cells.length + 1} className="px-4 py-3">
            <pre className="overflow-x-auto text-[11.5px] leading-relaxed text-emerald-100/90">{JSON.stringify(doc, null, 2)}</pre>
          </td>
        </tr>
      )}
    </>
  );
}
