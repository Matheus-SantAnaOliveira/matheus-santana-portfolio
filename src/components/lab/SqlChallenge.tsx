"use client";

import { useState } from "react";
import { Check, Eye, Lightbulb, Play, Table2 } from "lucide-react";
import { runSql, SqlError, type SqlResult, type SqlTable } from "./sql";
import { TechIcon } from "@/components/ui/TechIcons";

/** Tabela em memória: Ordens de Serviço de uma bancada de eletrônica automotiva (dados fictícios). */
const ORDENS: SqlTable = {
  name: "ordens_servico",
  columns: [
    { name: "codigo", type: "VARCHAR" },
    { name: "cliente", type: "VARCHAR" },
    { name: "modulo", type: "VARCHAR" },
    { name: "status", type: "VARCHAR" },
    { name: "dias_aberta", type: "INT" },
    { name: "valor", type: "DECIMAL" },
  ],
  rows: [
    { codigo: "OS-1031", cliente: "Oficina Turbo", modulo: "ECU", status: "aguardando_aprovacao", dias_aberta: 9, valor: 850 },
    { codigo: "OS-1034", cliente: "Auto Center Sul", modulo: "ABS", status: "em_bancada", dias_aberta: 6, valor: 620 },
    { codigo: "OS-1036", cliente: "Carlos M.", modulo: "BSI", status: "aguardando_aprovacao", dias_aberta: 2, valor: 480 },
    { codigo: "OS-1038", cliente: "Mecânica Rápida", modulo: "Airbag", status: "aguardando_aprovacao", dias_aberta: 5, valor: 1100 },
    { codigo: "OS-1039", cliente: "Fernanda R.", modulo: "Painel", status: "pronta", dias_aberta: 4, valor: 390 },
    { codigo: "OS-1040", cliente: "Oficina Turbo", modulo: "ECU", status: "aberta", dias_aberta: 1, valor: null },
    { codigo: "OS-1041", cliente: "Garagem 77", modulo: "TCM", status: "aguardando_aprovacao", dias_aberta: 7, valor: 1350 },
    { codigo: "OS-1042", cliente: "Auto Center Sul", modulo: "ECU", status: "pronta", dias_aberta: 3, valor: 920 },
    { codigo: "OS-1043", cliente: "João P.", modulo: "ABS", status: "aguardando_aprovacao", dias_aberta: 3, valor: 540 },
    { codigo: "OS-1044", cliente: "Mecânica Rápida", modulo: "BSI", status: "entregue", dias_aberta: 12, valor: 610 },
    { codigo: "OS-1045", cliente: "Lucas T.", modulo: "Airbag", status: "em_bancada", dias_aberta: 2, valor: 980 },
    { codigo: "OS-1046", cliente: "Garagem 77", modulo: "BCM", status: "aguardando_aprovacao", dias_aberta: 4, valor: 720 },
  ],
};

const SOLUTION = `SELECT codigo, cliente
FROM ordens_servico
WHERE status = 'aguardando_aprovacao'
  AND dias_aberta > 3
ORDER BY dias_aberta DESC;`;

const EXPECTED = runSql(SOLUTION, [ORDENS]);
const START = "SELECT *\nFROM ordens_servico;";

type Verdict = { ok: true } | { ok: false; msg: string };

function judge(r: SqlResult): Verdict {
  const sameCols = r.columns.length === 2 && r.columns[0] === "codigo" && r.columns[1] === "cliente";
  const key = (rows: SqlResult["rows"], idx: number) => rows.map((x) => String(x[idx]));
  const codIdx = r.columns.indexOf("codigo");
  const got = codIdx >= 0 ? key(r.rows, codIdx) : [];
  const want = key(EXPECTED.rows, 0);
  const sameSet = got.length === want.length && got.every((c) => want.includes(c));
  const sameOrder = sameSet && got.every((c, i) => c === want[i]);
  if (sameCols && sameOrder) return { ok: true };
  if (codIdx < 0) return { ok: false, msg: "Inclua a coluna codigo no SELECT." };
  if (!sameSet) {
    if (got.includes("OS-1043")) return { ok: false, msg: "Quase: a OS-1043 tem exatamente 3 dias — o pedido é mais de 3 (>), não 3 ou mais." };
    return { ok: false, msg: `O filtro ainda não bate: vieram ${got.length} linhas, o esperado são ${want.length}.` };
  }
  if (!sameOrder) return { ok: false, msg: "As linhas estão certas! Falta ordenar da mais antiga (maior dias_aberta) para a mais nova." };
  return { ok: false, msg: "Filtro e ordem certos — agora selecione só as colunas codigo e cliente, nessa ordem." };
}

const fmt = (v: string | number | null) => (v === null ? "NULL" : typeof v === "number" && !Number.isInteger(v) ? v.toFixed(2) : String(v));

export function SqlChallenge({ done, onSolved }: { done: boolean; onSolved: () => void }) {
  const [sql, setSql] = useState(START);
  const [res, setRes] = useState<{ result: SqlResult | null; error: string | null; verdict: Verdict | null }>(() => ({
    result: runSql(START, [ORDENS]),
    error: null,
    verdict: null,
  }));
  const [hint, setHint] = useState(false);

  const run = (src = sql) => {
    try {
      const result = runSql(src, [ORDENS]);
      const verdict = judge(result);
      setRes({ result, error: null, verdict });
      if (verdict.ok) onSolved();
    } catch (e) {
      setRes({ result: null, error: e instanceof SqlError ? e.message : "Erro ao executar a consulta.", verdict: null });
    }
  };

  const lines = sql.split("\n").length;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        {/* Editor */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] shadow-[0_30px_80px_-40px_rgba(79,195,247,0.35)]">
          <div className="flex items-center gap-2 border-b border-white/[0.07] bg-black/40 px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
            </span>
            <span className="ml-2 flex items-center gap-2 rounded-md bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
              <TechIcon brand="sql" size={13} colored />
              os_paradas.sql
            </span>
            <span className="ml-auto hidden font-mono text-[10px] text-zinc-500 sm:inline">Ctrl + Enter executa</span>
          </div>
          <div className="flex font-mono text-[13px] leading-[1.75]">
            <ol className="select-none py-3 pl-3 pr-3 text-right text-zinc-600" aria-hidden="true">
              {Array.from({ length: Math.max(lines, 6) }, (_, i) => (
                <li key={i}>{i + 1}</li>
              ))}
            </ol>
            <label htmlFor="sql-editor" className="sr-only">
              Consulta SQL
            </label>
            <textarea
              id="sql-editor"
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  run();
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              rows={Math.max(lines, 6)}
              className="thin-scroll min-w-0 flex-1 resize-none whitespace-pre bg-transparent py-3 pr-4 text-sky-100 caret-electric outline-none focus-visible:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] bg-black/30 p-3">
            <button
              type="button"
              onClick={() => run()}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-electric px-4 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Executar / Validar
            </button>
            <button
              type="button"
              onClick={() => setHint((h) => !h)}
              aria-expanded={hint}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.06] px-4 text-sm text-gold-soft transition-colors hover:border-gold/60"
            >
              <Lightbulb size={14} aria-hidden="true" />
              Ver Dica
            </button>
            <button
              type="button"
              onClick={() => {
                setSql(SOLUTION);
                setRes((r) => ({ ...r, verdict: null }));
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <Eye size={14} aria-hidden="true" />
              Mostrar Solução
            </button>
          </div>
        </div>

        {/* Resultado */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14]" aria-live="polite">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              <Table2 size={13} aria-hidden="true" /> Resultado
            </p>
            {res.result && <span className="font-mono text-[11px] text-zinc-500">{res.result.rows.length} linha(s)</span>}
          </div>
          {res.error && <p className="px-4 py-3 font-mono text-[12px] text-rose-300">✗ {res.error}</p>}
          {res.result && (
            <div className="thin-scroll max-h-72 overflow-auto" tabIndex={0} aria-label="Tabela de resultado da consulta">
              <table className="w-full min-w-[420px] border-collapse text-left font-mono text-[12px]">
                <thead className="sticky top-0 bg-[#0d131b] text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  <tr>
                    {res.result.columns.map((c) => (
                      <th key={c} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {res.result.rows.map((row, i) => (
                    <tr key={i} className="border-t border-white/[0.05]">
                      {row.map((v, j) => (
                        <td key={j} className={`whitespace-nowrap px-3 py-1.5 ${v === null ? "italic text-zinc-500" : typeof v === "number" ? "text-amber-200" : "text-zinc-200"}`}>
                          {fmt(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {res.result.rows.length === 0 && (
                    <tr>
                      <td colSpan={res.result.columns.length} className="px-3 py-6 text-center text-zinc-500">
                        Nenhuma linha.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {res.verdict && (
            <p
              className={`border-t px-4 py-3 text-sm ${
                res.verdict.ok ? "border-emerald-400/20 bg-emerald-400/[0.07] font-medium text-emerald-200" : "border-white/[0.06] text-amber-100"
              }`}
            >
              {res.verdict.ok ? "✓ Consulta perfeita — desafio concluído!" : res.verdict.msg}
            </p>
          )}
        </div>
      </div>

      {/* Enunciado + esquema */}
      <div className="flex flex-col gap-4">
        <div className={`rounded-2xl border p-5 ${done ? "border-emerald-400/30 bg-emerald-400/[0.04]" : "border-white/10 bg-white/[0.02]"}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4FC3F7]">Desafio 6 · SQL</p>
            {done && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                <Check size={11} strokeWidth={3} aria-hidden="true" /> concluído
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold text-white">OS paradas esperando o cliente</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Liste <strong className="text-zinc-200">codigo</strong> e <strong className="text-zinc-200">cliente</strong> das OS com status{" "}
            <code className="rounded bg-white/[0.06] px-1 text-sky-200">aguardando_aprovacao</code> abertas há{" "}
            <strong className="text-zinc-200">mais de 3 dias</strong>, da mais antiga para a mais nova — é a lista que o atendimento
            liga primeiro.
          </p>
          {hint && (
            <p className="mt-3 rounded-xl border border-gold/25 bg-gold/[0.06] p-3 text-[13px] leading-relaxed text-amber-100">
              <strong className="font-semibold text-gold-soft">Dica:</strong> combine duas condições no WHERE com AND (texto entre aspas
              simples) e use ORDER BY dias_aberta DESC.
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0a0e14] p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Esquema</p>
          <p className="mt-2 font-mono text-[13px] text-white">{ORDENS.name}</p>
          <ul className="mt-2 space-y-1 font-mono text-[12px]">
            {ORDENS.columns.map((c) => (
              <li key={c.name} className="flex justify-between gap-3 border-b border-dashed border-white/[0.06] pb-1">
                <span className="text-sky-200">{c.name}</span>
                <span className="text-zinc-500">{c.type}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] leading-relaxed text-zinc-500">
            Suporta SELECT, WHERE (=, &lt;&gt;, &gt;, &lt;, LIKE, IN, IS NULL, AND/OR/NOT), ORDER BY e LIMIT/TOP.
          </p>
        </div>
      </div>
    </div>
  );
}
