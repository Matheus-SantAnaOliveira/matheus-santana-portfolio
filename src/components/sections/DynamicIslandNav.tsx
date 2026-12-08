"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, FlaskConical, Languages, Menu, Trophy, X } from "lucide-react";
import { useContent, useLocale, useLocalePath, useT } from "@/i18n/LocaleProvider";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";
import { trackEvent } from "@/lib/analytics";

/**
 * VAULT: components-vault/01-menu-ilha-dinamica
 * Pílula preta flutuando no topo, inspirada na "ilha dinâmica". Ao abrir a página vira uma notificação
 * (Destaque Avalia 2025) por alguns segundos; ao rolar, encolhe e mostra só a seção atual; com mouse/foco
 * cresce com efeito de mola. "Projetos" abre um painel dentro da própria pílula. No celular, o botão de
 * menu abre a lista completa. Teclado: Tab, Enter e Esc.
 */

type TopView = "toast" | "compact" | "bar" | "mobile";

const SECTIONS = [
  { id: "topo", label: "Início", en: "Home" },
  { id: "sobre", label: "Sobre", en: "About" },
  { id: "engenharia", label: "Engenharia", en: "Engineering" },
  { id: "produtos", label: "Produtos", en: "Products" },
  { id: "trajetoria", label: "Trajetória", en: "Journey" },
  { id: "certificacoes", label: "Certificações", en: "Certifications" },
  { id: "competencias", label: "Competências", en: "Skills" },
  { id: "contato", label: "Contato", en: "Contact" },
] as const;

const BAR_LINKS = [
  { id: "sobre", label: "Sobre", en: "About" },
  { id: "trajetoria", label: "Trajetória", en: "Journey" },
  { id: "certificacoes", label: "Certificações", en: "Certifications" },
] as const;

const MOBILE_LINKS = SECTIONS.filter((s) => s.id !== "topo");

const SPRING = "cubic-bezier(.3,1.35,.5,1)";

/** Ponto ciano pulsante que destaca o link do Lab. */
function PulseDot() {
  return (
    <span className="relative flex h-2 w-2" aria-hidden="true">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric/70 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-electric shadow-[0_0_8px_#38BDF8]" />
    </span>
  );
}

function Monogram({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-electric to-electric-glow font-display font-bold text-obsidian ${
        small ? "h-7 w-7 text-[11px]" : "h-9 w-9 text-xs"
      }`}
      aria-hidden="true"
    >
      MS
    </span>
  );
}

interface DynamicIslandNavProps {
  /**
   * "lab": rota /lab — as âncoras apontam para a home ("/#sobre") e o Lab aparece como ativo.
   * "page": páginas internas (cases) — âncoras apontam para a home do idioma.
   */
  variant?: "home" | "lab" | "page";
  /** Link para a mesma página no outro idioma (padrão: home do outro idioma). */
  altHref?: string;
}

export function DynamicIslandNav({ variant = "home", altHref }: DynamicIslandNavProps) {
  const { ENGINEERING_PROJECTS, LIVE_PRODUCTS, PROFILE } = useContent();
  const t = useT();
  const locale = useLocale();
  const lp = useLocalePath();
  const en = locale === "en";
  const label = (s: { label: string; en: string }) => (en ? s.en : s.label);
  const onLab = variant === "lab";
  /** Âncora de seção: na home é "#id"; fora dela vira "/#id" (ou "/en#id"). */
  const hrefFor = (id: string) => (variant === "home" ? `#${id}` : `${lp("/")}#${id}`);
  const langHref = altHref ?? (en ? "/" : "/en");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const reduced = usePrefersReducedMotion();

  const [toast, setToast] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>("topo");
  const [size, setSize] = useState<{ w: number; h: number; topH: number } | null>(null);

  const viewRefs = useRef<Record<TopView, HTMLDivElement | null>>({ toast: null, compact: null, bar: null, mobile: null });
  const panelRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const projectsBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const bottomOpen = isMobile ? menuOpen : panelOpen;
  const view: TopView = toast
    ? "toast"
    : isMobile
      ? "mobile"
      : scrolled && !hovered && !panelOpen
        ? "compact"
        : "bar";

  // Notificação de abertura
  useEffect(() => {
    if (onLab || window.scrollY > 120) return;
    setToast(true);
    const t = window.setTimeout(() => setToast(false), 3600);
    return () => window.clearTimeout(t);
  }, [onLab]);

  // Encolhe ao rolar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Seção atual
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mede a vista ativa para animar largura/altura da pílula
  const measure = useCallback(() => {
    const top = viewRefs.current[view];
    if (!top) return;
    const bottom = isMobile ? menuRef.current : panelRef.current;
    const topW = top.offsetWidth;
    const topH = top.offsetHeight;
    const bw = bottomOpen && bottom ? bottom.offsetWidth : 0;
    const bh = bottomOpen && bottom ? bottom.offsetHeight : 0;
    setSize({ w: Math.max(topW, bw), h: topH + bh, topH });
  }, [view, isMobile, bottomOpen]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measure());
    Object.values(viewRefs.current).forEach((el) => el && ro.observe(el));
    if (panelRef.current) ro.observe(panelRef.current);
    if (menuRef.current) ro.observe(menuRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // Esc fecha painel/menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panelOpen) {
        setPanelOpen(false);
        projectsBtnRef.current?.focus();
      }
      if (menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, menuOpen]);

  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
    else setPanelOpen(false);
  }, [isMobile]);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setPanelOpen(false), 220);
  };

  const closeAll = () => {
    setPanelOpen(false);
    setMenuOpen(false);
  };

  const activeSection = SECTIONS.find((s) => s.id === active);
  const activeLabel = onLab
    ? t("Lab Interativo", "Interactive Lab")
    : variant === "page"
      ? t("Projetos", "Projects")
      : activeSection
        ? label(activeSection)
        : t("Início", "Home");
  const transition = reduced
    ? "none"
    : `width .55s ${SPRING}, height .55s ${SPRING}, border-radius .45s ${SPRING}`;
  const radius = bottomOpen ? 26 : 999;

  const viewClass = (v: TopView) =>
    `absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap transition-[opacity,filter,transform] duration-300 ${
      view === v ? "opacity-100 blur-0" : "pointer-events-none opacity-0 blur-sm"
    }`;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <nav
        aria-label={t("Navegação principal", "Main navigation")}
        className="pointer-events-auto relative overflow-hidden border border-white/10 bg-black/85 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
        style={{
          width: size ? `${size.w}px` : undefined,
          height: size ? `${size.h}px` : 52,
          minWidth: size ? undefined : 280,
          borderRadius: radius,
          transition,
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          cancelClose();
          setHovered(true);
          setToast(false);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          setHovered(false);
          scheduleClose();
        }}
        onFocus={() => {
          setHovered(true);
          setToast(false);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setHovered(false);
            setPanelOpen(false);
          }
        }}
      >
        {/* ---------- Notificação de abertura ---------- */}
        <div
          ref={(el) => {
            viewRefs.current.toast = el;
          }}
          className={viewClass("toast")}
          inert={view !== "toast"}
          aria-hidden={view !== "toast"}
        >
          <a href={hrefFor("sobre")} className="flex items-center gap-3 py-2 pl-2 pr-5" onClick={() => setToast(false)}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gold/15 text-gold" aria-hidden="true">
              <Trophy size={15} />
            </span>
            <span className="text-sm text-zinc-200">
              <strong className="font-semibold text-gold-soft">{t("Destaque Avalia 2025", "Avalia 2025 Highlight")}</strong>
              <span className="hidden text-zinc-400 sm:inline"> · {t("Plataformas", "Platforms")} · Ger7</span>
            </span>
            <ArrowUpRight size={14} className="text-zinc-500" aria-hidden="true" />
          </a>
        </div>

        {/* ---------- Compacta (rolando) ---------- */}
        <div
          ref={(el) => {
            viewRefs.current.compact = el;
          }}
          className={viewClass("compact")}
          inert={view !== "compact"}
          aria-hidden={view !== "compact"}
        >
          <a href={hrefFor("topo")} className="flex items-center gap-3 py-1.5 pl-1.5 pr-4">
            <Monogram small />
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-300">{activeLabel}</span>
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
            </span>
          </a>
        </div>

        {/* ---------- Barra completa (desktop) ---------- */}
        <div
          ref={(el) => {
            viewRefs.current.bar = el;
          }}
          className={viewClass("bar")}
          inert={view !== "bar"}
          aria-hidden={view !== "bar"}
        >
          <div className="flex items-center gap-1 p-1.5">
            <a href={hrefFor("topo")} className="mr-1 flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-3">
              <Monogram />
              {/* abaixo de lg o nome some visualmente mas continua sendo o nome acessível do link */}
              <span className="sr-only font-display text-sm font-semibold text-white lg:not-sr-only">{PROFILE.shortName}</span>
            </a>
            <a
              href={hrefFor("sobre")}
              className={`rounded-full px-3.5 py-2 text-sm transition-colors hover:text-white ${
                active === "sobre" ? "text-white" : "text-zinc-400"
              }`}
            >
              {t("Sobre", "About")}
            </a>
            <button
              ref={projectsBtnRef}
              type="button"
              aria-expanded={panelOpen}
              aria-controls="island-projects"
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm transition-colors hover:text-white ${
                panelOpen || active === "engenharia" || active === "produtos" ? "text-white" : "text-zinc-400"
              }`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setPanelOpen(true);
              }}
              onClick={() => setPanelOpen((o) => !o)}
            >
              {t("Projetos", "Projects")}
              <ChevronDown
                size={14}
                className={`transition-transform duration-300 ${panelOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {BAR_LINKS.slice(1).map((l) => (
              <a
                key={l.id}
                href={hrefFor(l.id)}
                className={`rounded-full px-3.5 py-2 text-sm transition-colors hover:text-white ${
                  active === l.id ? "text-white" : "text-zinc-400"
                }`}
              >
                {label(l)}
              </a>
            ))}
            <Link
              href="/lab"
              onClick={() => !onLab && trackEvent("lab_cta_click", { source: "nav_desktop" })}
              aria-current={onLab ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-[7px] text-sm transition-colors ${
                onLab
                  ? "border-electric/50 bg-electric/15 text-white"
                  : "border-electric/25 bg-electric/[0.06] text-sky-100 hover:border-electric/50 hover:text-white"
              }`}
            >
              <PulseDot />
              Lab
            </Link>
            <a
              href={hrefFor("contato")}
              className="ml-1 rounded-full bg-electric px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
            >
              {t("Contato", "Contact")}
            </a>
            <a
              href={langHref}
              hrefLang={en ? "pt-BR" : "en"}
              lang={en ? "pt-BR" : "en"}
              className="ml-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 font-mono text-xs text-zinc-400 transition-colors hover:text-white"
            >
              <Languages size={14} aria-hidden="true" />
              {en ? "PT" : "EN"}
              <span className="sr-only">{en ? " — Ver em português" : " — View in English"}</span>
            </a>
          </div>
        </div>

        {/* ---------- Barra mobile ---------- */}
        <div
          ref={(el) => {
            viewRefs.current.mobile = el;
          }}
          className={viewClass("mobile")}
          inert={view !== "mobile"}
          aria-hidden={view !== "mobile"}
        >
          <div className="flex w-[min(92vw,360px)] items-center justify-between gap-3 p-1.5">
            <a href={hrefFor("topo")} className="flex items-center gap-2.5" onClick={closeAll}>
              <Monogram />
              <span className="flex flex-col leading-tight">
                <span className="font-display text-sm font-semibold text-white">{PROFILE.shortName}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">{activeLabel}</span>
              </span>
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="island-menu"
              aria-label={menuOpen ? t("Fechar menu", "Close menu") : t("Abrir menu", "Open menu")}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* ---------- Painel "Projetos" (desktop) ---------- */}
        <div
          ref={panelRef}
          id="island-projects"
          className={`absolute left-1/2 w-[600px] -translate-x-1/2 transition-[opacity,filter] duration-300 ${
            !isMobile && panelOpen ? "opacity-100 blur-0 delay-100" : "pointer-events-none opacity-0 blur-sm"
          }`}
          style={{ top: size?.topH ?? 52 }}
          inert={isMobile || !panelOpen}
          aria-hidden={isMobile || !panelOpen}
        >
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 p-3">
            <div>
              <p className="px-3 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{t("Engenharia", "Engineering")}</p>
              {ENGINEERING_PROJECTS.map((p) => (
                <Link
                  key={p.id}
                  href={lp(`/projetos/${p.id}`)}
                  onClick={closeAll}
                  className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                >
                  <span className="block truncate text-sm font-medium text-zinc-100">{p.title.split(" — ")[0]}</span>
                  <span className="block font-mono text-[11px] text-electric/80">{p.badge}</span>
                </Link>
              ))}
            </div>
            <div>
              <p className="px-3 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{t("Em produção", "In production")}</p>
              {LIVE_PRODUCTS.map((p) => (
                <Link
                  key={p.id}
                  href={lp(`/projetos/${p.id}`)}
                  onClick={closeAll}
                  className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-zinc-100">{p.name}</span>
                    <span className="block truncate font-mono text-[11px] text-zinc-500">{p.domain}</span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="shrink-0 text-zinc-500 transition-colors group-hover:text-electric"
                    aria-hidden="true"
                  />
                </Link>
              ))}
              <a
                href={hrefFor("produtos")}
                onClick={closeAll}
                className="mt-1 block rounded-xl px-3 py-2 font-mono text-[11px] text-electric hover:bg-white/[0.05]"
              >
                {t("Ver no navegador interativo →", "See in the interactive browser →")}
              </a>
            </div>
          </div>
        </div>

        {/* ---------- Menu mobile ---------- */}
        <div
          ref={menuRef}
          id="island-menu"
          className={`absolute left-1/2 w-[min(92vw,360px)] -translate-x-1/2 transition-[opacity,filter] duration-300 ${
            isMobile && menuOpen ? "opacity-100 blur-0 delay-100" : "pointer-events-none opacity-0 blur-sm"
          }`}
          style={{ top: size?.topH ?? 52 }}
          inert={!isMobile || !menuOpen}
          aria-hidden={!isMobile || !menuOpen}
        >
          <ul className="border-t border-white/10 p-2">
            <li className="mb-1">
              <Link
                href="/lab"
                onClick={() => {
                  closeAll();
                  if (!onLab) trackEvent("lab_cta_click", { source: "nav_mobile" });
                }}
                aria-current={onLab ? "page" : undefined}
                className="flex min-h-11 items-center justify-between rounded-xl border border-electric/25 bg-electric/[0.07] px-3 text-[15px] font-medium text-sky-100"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FlaskConical size={16} className="text-electric" aria-hidden="true" />
                  {t("Lab Interativo", "Interactive Lab")}
                  <span className="rounded-full bg-electric/15 px-1.5 py-px font-mono text-[9px] uppercase tracking-[0.14em] text-electric">
                    {t("novo", "new")}
                  </span>
                </span>
                <PulseDot />
              </Link>
            </li>
            {MOBILE_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={hrefFor(l.id)}
                  onClick={closeAll}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-[15px] ${
                    active === l.id ? "bg-white/[0.06] text-white" : "text-zinc-300"
                  }`}
                >
                  {label(l)}
                  {active === l.id && <span className="h-1.5 w-1.5 rounded-full bg-electric" aria-hidden="true" />}
                </a>
              </li>
            ))}
            <li className="mt-1 border-t border-white/10 pt-2">
              <a
                href={PROFILE.cvPath}
                download
                onClick={closeAll}
                className="flex min-h-11 items-center justify-between rounded-xl px-3 text-[15px] font-medium text-electric"
              >
                {t("Baixar currículo (PDF)", "Download résumé (PDF, PT)")}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={langHref}
                hrefLang={en ? "pt-BR" : "en"}
                lang={en ? "pt-BR" : "en"}
                className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[15px] text-zinc-300"
              >
                <Languages size={16} aria-hidden="true" />
                {en ? "Ver em português" : "View in English"}
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
