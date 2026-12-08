"use client";

import { useState, type KeyboardEvent } from "react";
import { Check, Eye, Lightbulb, Play, RotateCcw, X } from "lucide-react";
import { CODE_CHALLENGES, highlight, runChallenge, type ChallengeId, type CodeChallenge, type TestOutcome, type TokKind } from "./challenges";
import { TechIcon } from "@/components/ui/TechIcons";
import type { TechBrand } from "@/data/portfolio";

const TOKEN_CLASS: Record<TokKind, string> = {
  kw: "text-[#C792EA]",
  type: "text-[#7DD3FC]",
  str: "text-[#C3E88D]",
  num: "text-[#F78C6C]",
  com: "italic text-zinc-500",
  fn: "text-[#82AAFF]",
  plain: "text-zinc-200",
};

export const CHALLENGE_BRAND: Record<ChallengeId, TechBrand> = {
  csharp: "dotnet",
  python: "python",
  typescript: "typescript",
};

interface Props {
  active: ChallengeId;
  onSelect: (id: ChallengeId) => void;
  done: Record<string, boolean>;
  onSolved: (id: ChallengeId) => void;
}

function CodeLineView({
  line,
  ch,
  answers,
  setAnswer,
  onEnter,
  status,
}: {
  line: string;
  ch: CodeChallenge;
  answers: string[];
  setAnswer: (i: number, v: string) => void;
  onEnter: () => void;
  status: "idle" | "pass" | "fail";
}) {
  const parts = line.split(/(\{\{\d+\}\})/);
  return (
    <>
      {parts.map((part, pi) => {
        const blank = part.match(/^\{\{(\d+)\}\}$/);
        if (blank) {
          const i = Number(blank[1]);
          const b = ch.blanks[i];
          if (!b) return null;
          const val = answers[i] ?? "";
          return (
            <input
              key={`b-${pi}`}
              value={val}
              onChange={(e) => setAnswer(i, e.target.value)}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onEnter();
                }
              }}
              placeholder={b.placeholder}
              aria-label={`Lacuna ${i + 1}: ${b.placeholder}`}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              style={{ width: `${Math.max(b.width, val.length + 1)}ch` }}
              className={`mx-0.5 inline-block max-w-full rounded-md border bg-electric/[0.06] px-1.5 py-0.5 font-mono text-[13px] text-sky-100 outline-none focus-visible:outline-none transition-colors placeholder:text-electric/45 focus:border-electric focus:bg-electric/10 ${
                status === "pass" ? "border-emerald-400/70" : status === "fail" ? "border-rose-400/70" : "border-electric/40 border-dashed"
              }`}
            />
          );
        }
        return highlight(part, ch.lang).map((t, ti) => (
          <span key={`${pi}-${ti}`} className={TOKEN_CLASS[t.k]}>
            {t.v}
          </span>
        ));
      })}
    </>
  );
}

export function CodeChallenges({ active, onSelect, done, onSolved }: Props) {
  const [answers, setAnswers] = useState<Record<ChallengeId, string[]>>({ csharp: [""], python: [""], typescript: ["", ""] });
  const [results, setResults] = useState<Partial<Record<ChallengeId, { error: string | null; results: TestOutcome[] }>>>({});
  const [hint, setHint] = useState<Partial<Record<ChallengeId, boolean>>>({});

  const ch = CODE_CHALLENGES.find((c) => c.id === active) ?? CODE_CHALLENGES[0];
  const res = results[ch.id];
  const allPass = Boolean(res && !res.error && res.results.every((r) => r.pass));
  const status: "idle" | "pass" | "fail" = !res ? "idle" : allPass ? "pass" : "fail";

  const setAnswer = (i: number, v: string) => {
    setAnswers((prev) => {
      const next = [...prev[ch.id]];
      next[i] = v;
      return { ...prev, [ch.id]: next };
    });
    setResults((prev) => ({ ...prev, [ch.id]: undefined }));
  };

  const run = () => {
    const r = runChallenge(ch, answers[ch.id]);
    setResults((prev) => ({ ...prev, [ch.id]: r }));
    if (!r.error && r.results.every((t) => t.pass)) onSolved(ch.id);
  };

  const showSolution = () => {
    setAnswers((prev) => ({ ...prev, [ch.id]: ch.blanks.map((b) => b.solution) }));
    setResults((prev) => ({ ...prev, [ch.id]: undefined }));
  };

  const reset = () => {
    setAnswers((prev) => ({ ...prev, [ch.id]: ch.blanks.map(() => "") }));
    setResults((prev) => ({ ...prev, [ch.id]: undefined }));
    setHint((prev) => ({ ...prev, [ch.id]: false }));
  };

  const passCount = res?.results.filter((r) => r.pass).length ?? 0;

  return (
    <div>
      {/* Abas de linguagem */}
      <div role="tablist" aria-label="Desafios de código" className="thin-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {CODE_CHALLENGES.map((c, i) => {
          const sel = c.id === ch.id;
          return (
            <button
              key={c.id}
              role="tab"
              id={`code-tab-${c.id}`}
              aria-selected={sel}
              aria-controls="code-panel"
              type="button"
              tabIndex={sel ? 0 : -1}
              onClick={() => onSelect(c.id)}
              onKeyDown={(e) => {
                // padrão WAI-ARIA de abas: setas/Home/End movem a seleção e o foco
                const n = CODE_CHALLENGES.length;
                const to =
                  e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
                if (to < 0) return;
                e.preventDefault();
                const id = CODE_CHALLENGES[to].id;
                onSelect(id);
                document.getElementById(`code-tab-${id}`)?.focus();
              }}
              className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl border px-3.5 text-sm transition-colors ${
                sel ? "border-electric/40 bg-electric/10 text-white" : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <TechIcon brand={CHALLENGE_BRAND[c.id]} size={18} colored={sel} />
              <span className="font-mono text-[11px] text-zinc-500">0{i + 1}</span>
              {c.label}
              {done[c.id] && (
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-400/15 text-emerald-300" aria-label="concluído">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div id="code-panel" role="tabpanel" aria-labelledby={`code-tab-${ch.id}`} className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Mini-IDE */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] shadow-[0_30px_80px_-40px_rgba(56,189,248,0.35)]">
          <div className="flex items-center gap-2 border-b border-white/[0.07] bg-black/40 px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
            </span>
            <span className="ml-2 flex min-w-0 items-center gap-2 rounded-md bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
              <TechIcon brand={CHALLENGE_BRAND[ch.id]} size={13} colored />
              <span className="truncate">{ch.file}</span>
            </span>
            <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 sm:inline">lab · sandbox</span>
          </div>

          <div className="thin-scroll overflow-x-auto py-3 font-mono text-[12.5px] leading-[1.9] sm:text-[13px]">
            <ol className="min-w-max">
              {ch.lines.map((line, i) => (
                <li key={`${ch.id}-${i}`} className={`flex pr-4 ${line.includes("{{") ? "bg-electric/[0.04]" : ""}`}>
                  <span className="w-10 shrink-0 select-none pr-3 text-right text-zinc-600" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">
                    <CodeLineView line={line} ch={ch} answers={answers[ch.id]} setAnswer={setAnswer} onEnter={run} status={status} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] bg-black/30 p-3">
            <button
              type="button"
              onClick={run}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-electric px-4 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Executar / Validar
            </button>
            <button
              type="button"
              onClick={() => setHint((h) => ({ ...h, [ch.id]: !h[ch.id] }))}
              aria-expanded={Boolean(hint[ch.id])}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.06] px-4 text-sm text-gold-soft transition-colors hover:border-gold/60"
            >
              <Lightbulb size={14} aria-hidden="true" />
              Ver Dica
            </button>
            <button
              type="button"
              onClick={showSolution}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <Eye size={14} aria-hidden="true" />
              Mostrar Solução
            </button>
            <button
              type="button"
              onClick={reset}
              className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:text-white"
              aria-label="Limpar lacunas"
              title="Limpar"
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Enunciado + testes */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-electric">Desafio · {ch.label}</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-white">{ch.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{ch.goal}</p>
            {hint[ch.id] && (
              <p className="mt-3 rounded-xl border border-gold/25 bg-gold/[0.06] p-3 text-[13px] leading-relaxed text-amber-100">
                <strong className="font-semibold text-gold-soft">Dica:</strong> {ch.hint}
              </p>
            )}
            <p className="mt-3 font-mono text-[11px] text-zinc-500">Enter dentro da lacuna também executa.</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a0e14] p-5" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Testes unitários</p>
              {res && !res.error && (
                <p className={`font-mono text-[11px] ${allPass ? "text-emerald-300" : "text-rose-300"}`}>
                  {passCount}/{res.results.length} passando
                </p>
              )}
            </div>
            {!res && (
              <ul className="mt-3 space-y-2">
                {ch.tests.map((t) => (
                  <li key={t.name} className="flex items-start gap-2.5 text-[13px] text-zinc-500">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-zinc-600" aria-hidden="true" />
                    {t.name}
                  </li>
                ))}
              </ul>
            )}
            {res?.error && (
              <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/[0.07] px-3 py-2.5 font-mono text-[12px] text-rose-200">
                ✗ {res.error}
              </p>
            )}
            {res && !res.error && (
              <ul className="mt-3 space-y-2">
                {res.results.map((t) => (
                  <li key={t.name} className="text-[13px]">
                    <span className={`flex items-start gap-2.5 ${t.pass ? "text-emerald-200" : "text-rose-200"}`}>
                      <span
                        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${t.pass ? "bg-emerald-400/20 text-emerald-300" : "bg-rose-400/20 text-rose-300"}`}
                        aria-hidden="true"
                      >
                        {t.pass ? <Check size={10} strokeWidth={3} /> : <X size={10} strokeWidth={3} />}
                      </span>
                      {t.name}
                    </span>
                    {!t.pass && (
                      <span className="mt-1 block break-all pl-6 font-mono text-[11px] leading-relaxed text-zinc-500">
                        esperado {t.expected} · recebido {t.got}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {allPass && (
              <p className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.08] px-3 py-2.5 text-sm font-medium text-emerald-200">
                Todos os testes passaram — desafio concluído! ✓
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
