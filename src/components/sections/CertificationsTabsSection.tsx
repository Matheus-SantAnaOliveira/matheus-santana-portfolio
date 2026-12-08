"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { CertificationItem } from "@/data/portfolio";
import { useContent, useT } from "@/i18n/LocaleProvider";
import { BadgeDialog, CertCard } from "@/components/ui/CertBadge";

/**
 * VAULT: components-vault/13-abas-com-indicador-liquido
 * Barra de abas em pílula com um indicador "líquido": duas gotas (uma rápida, uma lenta) passam por um filtro
 * SVG gooey e se esticam como líquido entre as abas. Os painéis deslizam com desfoque na direção da troca.
 * A aba Roadmap 2027 troca a gota para dourado (acento exclusivo). Teclado: setas, Home e End.
 * Cada card exibe o selo oficial (ou emblema vetorial do emissor) e abre um modal com o selo ampliado.
 */

const TABS: { key: CertificationItem["category"]; label: string; en?: string }[] = [
  { key: "aws", label: "AWS" },
  { key: "elastic", label: "Elastic" },
  { key: "dados-dotnet", label: "Dados & .NET", en: "Data & .NET" },
  { key: "roadmap-2027", label: "Roadmap 2027" },
];

const ROADMAP_INDEX = TABS.findIndex((t) => t.key === "roadmap-2027");

/**
 * Card final "E vem mais em 2027" nas abas de credenciais conquistadas. Clicar troca para a aba Roadmap 2027.
 * `wide`: vira uma faixa horizontal de largura total (quando ficaria sozinho na última linha da grade).
 */
function NextStepCard({ wide, onGo }: { wide: boolean; onGo: () => void }) {
  const tr = useT();
  return (
    <button
      type="button"
      onClick={onGo}
      className={`group relative flex h-full w-full overflow-hidden rounded-2xl border border-dashed border-gold/40 bg-gold/[0.03] p-6 text-left transition-[border-color,background-color,box-shadow] duration-300 hover:border-gold/70 hover:bg-gold/[0.06] hover:shadow-[0_0_40px_-12px_rgba(245,158,11,0.45)] ${
        wide ? "flex-col gap-5 sm:col-span-2 md:flex-row md:items-center md:justify-between lg:col-span-3" : "min-h-[260px] flex-col justify-between gap-6"
      }`}
    >
      <span
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gold/20 opacity-40 blur-3xl transition-opacity duration-300 group-hover:opacity-80"
        aria-hidden="true"
      />
      <span className={`relative flex gap-4 ${wide ? "items-start" : "flex-col"}`}>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold" aria-hidden="true">
          <Sparkles size={19} />
        </span>
        <span className="block">
          <span className="inline-flex rounded-full border border-gold/40 bg-black/40 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-gold-soft">
            {tr("Próximo passo · 2027", "Next step · 2027")}
          </span>
          <span className="mt-3 block font-display text-xl font-semibold tracking-[-0.02em] text-white">{tr("E vem mais por aí...", "And there's more to come...")}</span>
          <span className="mt-2 block max-w-[62ch] text-sm leading-relaxed text-zinc-400">
            {tr(
              "Em 2027, evoluindo de credenciais e badges para certificações oficiais (AWS Certified Cloud Practitioner e Elastic) + Pós-Graduação em IA.",
              "In 2027, moving from credentials and badges to official certifications (AWS Certified Cloud Practitioner and Elastic) + a Postgraduate Degree in AI.",
            )}
          </span>
        </span>
      </span>
      <span className="relative inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-gold-soft">
        {tr("Ver metas de 2027", "See the 2027 goals")}
        <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </button>
  );
}

export function CertificationsTabsSection() {
  const { CERTIFICATIONS, PROFILE } = useContent();
  const tr = useT();
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState(1);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [open, setOpen] = useState<CertificationItem | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const leadRef = useRef<HTMLSpanElement | null>(null);
  const tailRef = useRef<HTMLSpanElement | null>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [panelsH, setPanelsH] = useState<number | null>(null);

  const place = useCallback((i: number, instant = false) => {
    const tab = tabRefs.current[i];
    if (!tab) return;
    const x = tab.offsetLeft - 6;
    const w = tab.offsetWidth;
    [leadRef.current, tailRef.current].forEach((b) => {
      if (!b) return;
      if (instant) b.style.transition = "none";
      b.style.left = `${x}px`;
      b.style.width = `${w}px`;
      if (instant) {
        void b.offsetWidth;
        b.style.transition = "";
      }
    });
  }, []);

  useLayoutEffect(() => {
    place(current, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => place(current, true));
    ro.observe(list);
    document.fonts?.ready.then(() => place(current, true));
    return () => ro.disconnect();
  }, [current, place]);

  // A área acompanha a altura da aba ativa (as inativas saem do fluxo), com transição suave de altura
  useLayoutEffect(() => {
    const panel = panelRefs.current[current];
    if (!panel) return;
    const measure = () => setPanelsH(panel.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    return () => ro.disconnect();
  }, [current]);

  const select = (i: number, focus = false) => {
    if (i === current) {
      if (focus) tabRefs.current[i]?.focus();
      return;
    }
    setDir(i > current ? 1 : -1);
    setLeaving(current);
    window.setTimeout(() => setLeaving((l) => (l === current ? null : l)), 700);
    setCurrent(i);
    place(i);
    if (focus) tabRefs.current[i]?.focus();
    const list = listRef.current;
    const tab = tabRefs.current[i];
    if (list && tab && list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: tab.offsetLeft - 40, behavior: "smooth" });
    }
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = TABS.length;
    const map: Record<string, number> = {
      ArrowRight: (current + 1) % n,
      ArrowLeft: (current - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true);
  };

  const gold = TABS[current]?.key === "roadmap-2027";
  // mesma regra das contagens das abas: tudo que está como "conquistada"
  const earned = CERTIFICATIONS.filter((c) => c.status === "conquistada").length;

  return (
    <section id="certificacoes" className="relative border-b border-white/5 bg-graphite/40 py-24 sm:py-32">
      {/* filtro gooey */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="ltabs-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </svg>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <header className="mx-auto mb-10 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">Certificações & badges</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white">
            {tr(`${earned} credenciais conquistadas. E vem mais em 2027.`, `${earned} credentials earned. More coming in 2027.`)}
          </h2>
          <p className="mx-auto mt-5 max-w-[56ch] text-base leading-relaxed text-zinc-400 sm:text-lg">
            {tr(
              "Em 2027, o foco é evoluir de badges e credenciais técnicas para certificações oficiais em Cloud e Observabilidade — junto com a Pós em IA.",
              "In 2027 the focus is moving from technical badges and credentials to official Cloud and Observability certifications — alongside the AI postgraduate degree.",
            )}
          </p>
          <a
            href={PROFILE.credlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-electric hover:underline"
          >
            {tr("Ver todos os badges no Credly", "See all badges on Credly")} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </header>

        <div
          ref={listRef}
          role="tablist"
          aria-label={tr("Categorias de certificação", "Certification categories")}
          className="relative mx-auto mb-6 flex w-max max-w-full overflow-x-auto rounded-full border border-white/10 bg-black/50 p-1.5 [scrollbar-width:none]"
        >
          <span className="pointer-events-none absolute inset-1.5" style={{ filter: "url(#ltabs-goo)" }} aria-hidden="true">
            <span
              ref={leadRef}
              className="ltabs__blob is-lead"
              style={{ ["--ltabs-blob" as string]: gold ? "#F59E0B" : "#38BDF8" }}
            />
            <span
              ref={tailRef}
              className="ltabs__blob is-tail"
              style={{ ["--ltabs-blob" as string]: gold ? "#F59E0B" : "#38BDF8" }}
            />
          </span>
          {TABS.map((t, i) => {
            const count = CERTIFICATIONS.filter((c) => c.category === t.key).length;
            const selected = i === current;
            return (
              <button
                key={t.key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`cert-tab-${t.key}`}
                aria-selected={selected}
                aria-controls={`cert-panel-${t.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={onKey}
                className={`relative z-10 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300 sm:px-5 ${
                  selected ? "text-obsidian delay-100" : t.key === "roadmap-2027" ? "text-gold-soft/80 hover:text-gold-soft" : "text-zinc-300 hover:text-white"
                }`}
              >
                {t.en ? tr(t.label, t.en) : t.label}
                <span className={`font-mono text-[10px] ${selected ? "text-obsidian/70" : "text-zinc-500"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div
          className={`relative overflow-hidden rounded-[28px] border p-4 transition-colors duration-700 sm:p-6 ${
            gold ? "border-gold/25 bg-gold/[0.04]" : "border-white/10 bg-white/[0.02]"
          }`}
        >
          <div
            className="ltabs__panels relative grid grid-cols-[minmax(0,1fr)] items-start motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.7,.2,1)]"
            style={{ height: panelsH ?? undefined }}
          >
          {TABS.map((t, i) => {
            const items = CERTIFICATIONS.filter((c) => c.category === t.key);
            const on = i === current;
            return (
              <div
                key={t.key}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                id={`cert-panel-${t.key}`}
                role="tabpanel"
                aria-labelledby={`cert-tab-${t.key}`}
                aria-hidden={!on}
                inert={!on}
                tabIndex={on ? 0 : -1}
                className={`ltabs__panel ${on ? "is-on" : ""} ${leaving === i ? "is-out" : ""}`}
                style={{ ["--ltabs-dir" as string]: dir }}
              >
                {t.key === "roadmap-2027" && (
                  <p className="mb-4 rounded-2xl border border-gold/25 bg-black/30 px-5 py-4 text-sm leading-relaxed text-amber-100/80">
                    {tr(
                      "Plano de 2027: unir a base em back-end distribuído e observabilidade com Inteligência Artificial aplicada — Pós-Graduação de janeiro a dezembro e duas certificações oficiais.",
                      "2027 plan: combine the distributed back-end and observability foundation with applied Artificial Intelligence — a postgraduate degree from January to December and two official certifications.",
                    )}
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((c) => (
                    <CertCard key={c.id} c={c} onOpen={setOpen} />
                  ))}
                  {t.key !== "roadmap-2027" && (
                    // fecha a linha de 3 colunas quando cabe (AWS: 5 + 1); senão vira faixa de largura total
                    <NextStepCard wide={(items.length + 1) % 3 !== 0} onGo={() => select(ROADMAP_INDEX)} />
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
      <BadgeDialog c={open} onClose={() => setOpen(null)} />
    </section>
  );
}
