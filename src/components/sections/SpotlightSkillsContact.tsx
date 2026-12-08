"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Activity, ArrowRight, ArrowUpRight, Check, Cloud, Copy, FileDown, FlaskConical, Github, Linkedin, MessageCircle, Server, Sparkles } from "lucide-react";
import Link from "next/link";
import { useContent, useT } from "@/i18n/LocaleProvider";
import { CookiePreferencesLink } from "@/components/ui/CookieConsent";
import { OrbitActionButton } from "@/components/ui/OrbitButton";
import { BRAND_COLORS, TechIcon } from "@/components/ui/TechIcons";
import { trackEvent } from "@/lib/analytics";

/**
 * VAULT: components-vault/14-cards-com-holofote
 * Uma luz azul segue o mouse por todos os cards ao mesmo tempo (a borda do vizinho também acende).
 * Parada, a luz passeia sozinha — só enquanto a seção está na tela e sem prefers-reduced-motion.
 * Fecha com a seção de contato (Botão Borda Orbital no CTA principal).
 */

const ICONS: Record<string, ReactNode> = {
  "backend-messaging": <Server size={20} />,
  "observability-data": <Activity size={20} />,
  "cloud-devops": <Cloud size={20} />,
  "product-ai": <Sparkles size={20} />,
};

export function SpotlightSkillsContact() {
  const { PROFILE, SKILL_PILLARS } = useContent();
  const t = useT();
  const groupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const cards = Array.from(group.querySelectorAll<HTMLElement>(".spot-card"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    let raf = 0;
    let visible = false;
    const t0 = performance.now();

    const light = (x: number, y: number) => {
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${x - r.left}px`);
        card.style.setProperty("--spot-y", `${y - r.top}px`);
      });
    };
    const onMove = (e: PointerEvent) => {
      last = performance.now();
      light(e.clientX, e.clientY);
    };
    const drift = (now: number) => {
      if (now - last > 2500) {
        const r = group.getBoundingClientRect();
        const t = (now - t0) / 1000;
        light(r.left + r.width * (0.5 + Math.sin(t * 0.6) * 0.48), r.top + r.height * (0.5 + Math.sin(t * 1.1) * 0.45));
      }
      if (visible) raf = requestAnimationFrame(drift);
    };

    group.addEventListener("pointermove", onMove, { passive: true });
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      cancelAnimationFrame(raf);
      if (visible && !still) raf = requestAnimationFrame(drift);
    });
    io.observe(group);
    return () => {
      group.removeEventListener("pointermove", onMove);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const year = 2026;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const secondary =
    "inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 text-[15px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white";

  return (
    <>
      <section id="competencias" className="relative border-b border-white/5 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <header className="mb-12 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Competências", "Skills")}</p>
            <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white">
              {t("Quatro frentes, uma mesma disciplina.", "Four fronts, one discipline.")}
            </h2>
          </header>

          <div ref={groupRef} className="grid gap-4 sm:grid-cols-2">
            {SKILL_PILLARS.map((p) => (
              <article
                key={p.id}
                className="spot-card flex flex-col rounded-[22px] border border-white/[0.08] bg-[#0b0f16] p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-electric/25 to-electric-glow/10 text-electric"
                      aria-hidden="true"
                    >
                      {ICONS[p.id] ?? <Sparkles size={20} />}
                    </span>
                    <span className="font-mono text-[13px] font-semibold tracking-[0.12em] text-zinc-500">
                      <span className="text-electric">{p.index}</span> / 04
                    </span>
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                    {p.focus}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{p.subtitle}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {p.items.map((item) =>
                    item.brand ? (
                      <li
                        key={item.label}
                        style={{ ["--brand" as string]: BRAND_COLORS[item.brand] }}
                        className="group/pill inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-3 font-mono text-[11px] text-zinc-200 transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.07]"
                      >
                        <TechIcon
                          brand={item.brand}
                          size={14}
                          className="shrink-0 text-zinc-400 transition-colors duration-200 group-hover/pill:text-[color:var(--brand)]"
                        />
                        {item.label}
                      </li>
                    ) : (
                      <li key={item.label} className="rounded-full bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-400">
                        {item.label}
                      </li>
                    ),
                  )}
                </ul>
                <p className="mt-auto border-t border-dashed border-white/[0.08] pt-4 font-mono text-[11px] leading-relaxed text-zinc-500 [overflow-wrap:anywhere] sm:text-xs">
                  <span className="sr-only">{t("Exemplo de entrega:", "Delivery example:")} </span>
                  <span className="text-electric/80">{p.proof.slice(0, 1)}</span>
                  {p.proof.slice(1)}
                </p>
              </article>
            ))}
          </div>

          {/* Convite para o Lab Interativo */}
          <aside className="relative mt-6 overflow-hidden rounded-[22px] border border-electric/25 bg-[linear-gradient(120deg,rgba(56,189,248,0.10),rgba(13,17,23,0.9)_45%,rgba(245,158,11,0.08))] p-6 sm:p-8">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-electric/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-electric/30 bg-electric/10 text-electric" aria-hidden="true">
                  <FlaskConical size={22} />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                    {t("Quer testar um pouco disso na prática?", "Want to try some of this hands-on?")}
                  </h3>
                  <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                    {t(
                      "Preparei um Lab Interativo com desafios rápidos de código, consultas KQL no estilo Kibana e um simulador vivo de filas + DLQ.",
                      "I built an Interactive Lab with quick code challenges, Kibana-style KQL queries and a live queue + DLQ simulator (in Portuguese).",
                    )}
                  </p>
                </div>
              </div>
              <Link
                href="/lab"
                onClick={() => trackEvent("lab_cta_click", { source: "skills_banner" })}
                className="group inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 self-start rounded-full bg-electric px-6 text-[15px] font-semibold text-obsidian transition-colors hover:bg-sky-300 md:self-auto"
              >
                {t("Abrir Lab Interativo", "Open the Interactive Lab")}
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section id="contato" className="relative overflow-hidden py-24 sm:py-32">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(56,189,248,0.16),transparent_70%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-electric">{t("Contato", "Contact")}</p>
          <h2 className="mx-auto mt-4 max-w-[20ch] font-display text-[clamp(2.1rem,5.6vw,4.2rem)] font-bold leading-[1.03] tracking-[-0.035em] text-white">
            {t("Curtiu o que viu por aqui? Bora trocar uma ideia.", "Liked what you saw? Let's talk.")}
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-base leading-relaxed text-zinc-400 sm:text-lg">
            {t(
              "Se quiser saber mais sobre algum projeto, falar sobre engenharia, cloud e IA, ou conversar sobre oportunidades na área, é só chamar.",
              "If you want to know more about a project, talk engineering, cloud and AI, or discuss opportunities, just reach out.",
            )}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <OrbitActionButton
              onClick={copyEmail}
              icon={copied ? <Check size={15} strokeWidth={2.6} /> : <Copy size={15} strokeWidth={2.4} />}
            >
              {copied ? t("E-mail copiado!", "Email copied!") : t("Copiar e-mail", "Copy email")}
            </OrbitActionButton>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className={secondary}>
              <Linkedin size={17} aria-hidden="true" />
              LinkedIn
            </a>
            <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className={secondary}>
              <Github size={17} aria-hidden="true" />
              GitHub
            </a>
            <a href={PROFILE.cvPath} download className={secondary}>
              <FileDown size={17} aria-hidden="true" />
              {t("Baixar CV (PDF)", "Download CV (PDF, PT)")}
            </a>
          </div>

          <p className="mt-6 text-sm text-zinc-500">
            <span className="sr-only" aria-live="polite">
              {copied ? `${PROFILE.email} ${t("copiado para a área de transferência", "copied to the clipboard")}` : ""}
            </span>
            <span className="font-mono text-xs">{PROFILE.email}</span>
            <span className="mx-2 text-zinc-700" aria-hidden="true">·</span>
            <a
              href={PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 transition-colors hover:text-emerald-300"
            >
              <MessageCircle size={13} aria-hidden="true" />
              WhatsApp
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </p>
        </div>

        <footer className="relative mx-auto mt-24 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/5 px-4 pb-28 pt-8 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <p>
            © {year} {PROFILE.fullName} · {PROFILE.location}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="https://github.com/Matheus-SantAnaOliveira/matheus-santana-portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-electric"
            >
              {t("Código-fonte do site", "Site source code")}
            </a>
            <CookiePreferencesLink className="hover:text-electric" />
            <a href="#topo" className="font-mono uppercase tracking-[0.16em] hover:text-electric">
              {t("Voltar ao topo ↑", "Back to top ↑")}
            </a>
          </div>
        </footer>
      </section>
    </>
  );
}
