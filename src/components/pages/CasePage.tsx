"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CreditCard, FlaskConical, MessageCircle, Play } from "lucide-react";
import type { EngineeringProject, LiveProduct } from "@/data/portfolio";
import { CASE_EXTRAS, CASE_ORDER } from "@/data/cases";
import { useContent, useLocale, useLocalePath, useT } from "@/i18n/LocaleProvider";
import { DynamicIslandNav } from "@/components/sections/DynamicIslandNav";
import { ProjectArt } from "@/components/sections/StackedEngineeringCases";
import { SmartImage } from "@/components/ui/SmartImage";
import { trackEvent } from "@/lib/analytics";

type Item = { kind: "eng"; p: EngineeringProject } | { kind: "prod"; p: LiveProduct };

function useCase(slug: string): { item: Item | null; title: (it: Item) => string } {
  const { ENGINEERING_PROJECTS, LIVE_PRODUCTS } = useContent();
  const eng = ENGINEERING_PROJECTS.find((p) => p.id === slug);
  const prod = LIVE_PRODUCTS.find((p) => p.id === slug);
  const item: Item | null = eng ? { kind: "eng", p: eng } : prod ? { kind: "prod", p: prod } : null;
  return { item, title: (it) => (it.kind === "eng" ? it.p.title : it.p.name) };
}

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-electric">{children}</p>;
}

/** Janela de navegador com a captura (desktop + celular) de um produto. */
function ProductShots({ p }: { p: LiveProduct }) {
  const t = useT();
  return (
    <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.32fr)]">
      <figure className="overflow-hidden rounded-2xl border border-white/10 bg-graphite shadow-[0_40px_120px_-40px_rgba(56,189,248,0.3)]">
        <div className="flex items-center gap-2 border-b border-white/[0.07] bg-black/40 px-3 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </span>
          <span className="ml-2 min-w-0 truncate rounded-full bg-black/40 px-3 py-1 font-mono text-[11px] text-zinc-400">{p.domain}</span>
        </div>
        <SmartImage
          src={p.desktopScreenshot}
          alt={`${t("Página inicial de", "Home page of")} ${p.name} (${p.domain})`}
          width={1440}
          height={900}
          priority
          className="block h-auto w-full"
          fallback={<div className="grid aspect-[16/10] place-items-center font-mono text-sm text-zinc-500">{p.domain}</div>}
        />
      </figure>
      <figure className="mx-auto hidden w-full max-w-[220px] overflow-hidden rounded-[28px] border-[6px] border-zinc-800 bg-black shadow-2xl sm:block">
        <SmartImage
          src={p.mobileScreenshot}
          alt={`${p.name} ${t("no celular", "on mobile")}`}
          width={390}
          height={844}
          className="block h-auto w-full"
          fallback={<div className="grid aspect-[390/844] place-items-center text-xs text-zinc-500">{p.name}</div>}
        />
      </figure>
    </div>
  );
}

export function CasePage({ slug }: { slug: string }) {
  const t = useT();
  const en = useLocale() === "en";
  const lp = useLocalePath();
  const { item, title } = useCase(slug);
  const { ENGINEERING_PROJECTS, LIVE_PRODUCTS } = useContent();
  if (!item) return null;

  const extra = CASE_EXTRAS[slug];
  const L = (pair: [string, string]) => (en ? pair[1] : pair[0]);
  const idx = CASE_ORDER.indexOf(slug);
  const nextId = CASE_ORDER[(idx + 1) % CASE_ORDER.length];
  const nextItem =
    ENGINEERING_PROJECTS.find((p) => p.id === nextId) ?? LIVE_PRODUCTS.find((p) => p.id === nextId) ?? null;
  const nextTitle = nextItem ? ("title" in nextItem ? nextItem.title : nextItem.name) : "";
  const isEng = item.kind === "eng";
  const p = item.p;
  const heading = title(item);
  const kicker = isEng ? (item.p as EngineeringProject).badge : t("Produto em produção", "Product in production");
  const lead = isEng ? (item.p as EngineeringProject).subtitle : (item.p as LiveProduct).tagline;
  const body = isEng ? (item.p as EngineeringProject).summary : (item.p as LiveProduct).description;
  const points = isEng ? (item.p as EngineeringProject).highlights : (item.p as LiveProduct).features;
  const altHref = en ? `/projetos/${slug}` : `/en/projetos/${slug}`;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-obsidian text-zinc-100" lang={en ? "en" : undefined}>
      <DynamicIslandNav variant="page" altHref={altHref} />

      <main className="relative z-10">
        {/* Cabeçalho */}
        <header className="relative border-b border-white/5 pb-14 pt-28 sm:pb-20 sm:pt-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_15%_0%,rgba(56,189,248,0.14),transparent_60%)]"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <nav aria-label={t("Trilha de navegação", "Breadcrumb")} className="font-mono text-[11px] text-zinc-500">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href={lp("/")} className="hover:text-white">
                    {t("Portfólio", "Portfolio")}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`${lp("/")}#${isEng ? "engenharia" : "produtos"}`} className="hover:text-white">
                    {isEng ? t("Engenharia", "Engineering") : t("Produtos", "Products")}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-zinc-300">
                  {isEng ? heading.split(" — ")[0] : heading}
                </li>
              </ol>
            </nav>

            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
              <div className="min-w-0">
                <Kicker>{kicker}</Kicker>
                <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white">
                  {heading}
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-electric/90">{lead}</p>
                <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs">
                  {isEng && (
                    <div>
                      <dt className="uppercase tracking-[0.16em] text-zinc-500">{t("Período", "Period")}</dt>
                      <dd className="mt-1 text-zinc-200">{(item.p as EngineeringProject).period}</dd>
                    </div>
                  )}
                  {!isEng && (
                    <div>
                      <dt className="uppercase tracking-[0.16em] text-zinc-500">{t("Domínio", "Domain")}</dt>
                      <dd className="mt-1 text-zinc-200">{(item.p as LiveProduct).domain}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="uppercase tracking-[0.16em] text-zinc-500">{t("Tipo", "Type")}</dt>
                    <dd className="mt-1 text-zinc-200">{isEng ? t("Projeto autoral", "Personal project") : t("Produto web no ar", "Live web product")}</dd>
                  </div>
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  {!isEng && (
                    <a
                      href={(item.p as LiveProduct).url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
                    >
                      {t("Visitar", "Visit")} {(item.p as LiveProduct).domain}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  {isEng &&
                    (item.p as EngineeringProject).links.map((l) => {
                      const external = /^https?:/.test(l.url);
                      const href = l.url.startsWith("#") ? `${lp("/")}${l.url}` : l.url;
                      return (
                        <a
                          key={l.url + l.label}
                          href={href}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          onClick={l.url.startsWith("/lab") ? () => trackEvent("lab_cta_click", { source: "engineering_case" }) : undefined}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-electric/30 bg-electric/[0.08] px-4 text-sm text-sky-100 transition-colors hover:border-electric/60"
                        >
                          {/v[íi]deo/i.test(l.label) && <Play size={13} fill="currentColor" className="text-electric" aria-hidden="true" />}
                          {l.label}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      );
                    })}
                </div>
              </div>
              <div className="min-w-0">
                {isEng ? <ProjectArt project={item.p as EngineeringProject} /> : <ProductShots p={item.p as LiveProduct} />}
              </div>
            </div>
          </div>
        </header>

        {/* Contexto + destaques */}
        <section className="border-b border-white/5 py-16 sm:py-20" aria-labelledby="case-contexto">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
            <div>
              <Kicker>{t("Contexto", "Context")}</Kicker>
              <h2 id="case-contexto" className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                {isEng ? t("O que é e por que existe", "What it is and why it exists") : t("O produto", "The product")}
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-zinc-300 sm:text-base">{body}</p>
              {!isEng && (item.p as LiveProduct).payment && (
                <p className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.05] p-4 text-sm leading-relaxed text-emerald-100">
                  <CreditCard size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold">{(item.p as LiveProduct).payment!.label}.</strong> {(item.p as LiveProduct).payment!.detail}
                  </span>
                </p>
              )}
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-full bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] text-zinc-300">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Kicker>{isEng ? t("Destaques técnicos", "Technical highlights") : t("Funcionalidades", "Features")}</Kicker>
              <ul className="mt-5 space-y-3">
                {points.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-zinc-300">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-electric" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Fluxo */}
        {extra && (
          <section className="border-b border-white/5 bg-graphite/40 py-16 sm:py-20" aria-labelledby="case-fluxo">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <Kicker>{L(extra.flowTitle)}</Kicker>
              <h2 id="case-fluxo" className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                {isEng ? t("Do dado de entrada ao resultado", "From input data to result") : t("A jornada de ponta a ponta", "The end-to-end journey")}
              </h2>
              <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
                {extra.flow.map((s, i) => (
                  <li key={s.title[0]} className="relative rounded-2xl border border-white/10 bg-obsidian/70 p-5">
                    <span className="font-mono text-[11px] text-electric">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 font-display text-base font-semibold text-white">{L(s.title)}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">{L(s.detail)}</p>
                    {i < extra.flow.length - 1 && (
                      <ArrowRight
                        size={16}
                        className="absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-obsidian text-electric lg:block"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                ))}
              </ol>
              {extra.note && <p className="mt-6 max-w-[75ch] text-sm leading-relaxed text-zinc-500">{L(extra.note)}</p>}
            </div>
          </section>
        )}

        {/* Página inteira do produto */}
        {!isEng && (
          <section className="border-b border-white/5 py-16 sm:py-20" aria-labelledby="case-pagina">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <Kicker>{t("Página completa", "Full page")}</Kicker>
              <h2 id="case-pagina" className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                {t("Role dentro da janela", "Scroll inside the window")}
              </h2>
              <div
                className="thin-scroll mt-8 max-h-[640px] overflow-y-auto rounded-2xl border border-white/10 bg-graphite"
                tabIndex={0}
                aria-label={`${t("Captura da página inteira de", "Full-page capture of")} ${(item.p as LiveProduct).name}`}
              >
                <SmartImage
                  src={(item.p as LiveProduct).fullScreenshot}
                  alt={`${t("Página inteira de", "Full page of")} ${(item.p as LiveProduct).name}`}
                  width={1440}
                  height={6000}
                  className="block h-auto w-full"
                  fallback={<div className="grid aspect-[16/10] place-items-center font-mono text-sm text-zinc-500">{(item.p as LiveProduct).domain}</div>}
                />
              </div>
            </div>
          </section>
        )}

        {/* Fechamento */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-2">
            <div className="rounded-3xl border border-electric/25 bg-[linear-gradient(120deg,rgba(56,189,248,0.10),rgba(13,17,23,0.9)_55%)] p-7">
              <p className="font-display text-xl font-semibold text-white">{t("Quer conversar sobre este projeto?", "Want to talk about this project?")}</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {t("Posso detalhar decisões, trade-offs e o que faria diferente.", "I can walk you through the decisions, trade-offs and what I'd do differently.")}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`${lp("/")}#contato`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  {t("Falar comigo", "Get in touch")}
                </Link>
                <Link
                  href="/lab"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-zinc-200 transition-colors hover:border-white/30"
                >
                  <FlaskConical size={15} aria-hidden="true" />
                  {t("Abrir o Lab", "Open the Lab")}
                </Link>
              </div>
            </div>
            {nextItem && (
              <Link
                href={lp(`/projetos/${nextId}`)}
                className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.02] p-7 transition-colors hover:border-white/25"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">{t("Próximo case", "Next case")}</span>
                <span className="mt-3 flex items-end justify-between gap-4">
                  <span className="font-display text-xl font-semibold text-white">{nextTitle}</span>
                  <ArrowRight size={20} className="shrink-0 text-electric transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            )}
          </div>
          <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
            <Link href={lp("/")} className="inline-flex items-center gap-2 font-mono text-xs text-zinc-500 hover:text-white">
              <ArrowLeft size={14} aria-hidden="true" />
              {t("Voltar ao portfólio", "Back to the portfolio")}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
