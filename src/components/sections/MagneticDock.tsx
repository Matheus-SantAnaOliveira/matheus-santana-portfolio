"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Award, Check, Copy, FileDown, Github, Linkedin, Mail, MessageCircle, Phone, X } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useT } from "@/i18n/LocaleProvider";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * VAULT: components-vault/02-dock-magnetico
 * Dock de vidro flutuante: os ícones crescem quando o cursor se aproxima e empurram os vizinhos (como no macOS),
 * com o nome aparecendo em cima. Clique: o ícone quica; "Contato rápido" abre uma janela que sai de dentro dele
 * (fecha no botão vermelho, no Esc ou clicando fora). Aparece depois do hero, some na seção de contato
 * e fica oculto no celular (lá a Ilha Dinâmica já cobre a navegação).
 */

interface DockApp {
  id: string;
  label: string;
  en: string;
  icon: ReactNode;
  href?: string;
  external?: boolean;
  download?: boolean;
  window?: boolean;
}

const APPS: DockApp[] = [
  { id: "topo", label: "Voltar ao topo", en: "Back to top", icon: <ArrowUp size={20} />, href: "#topo" },
  { id: "linkedin", label: "LinkedIn", en: "LinkedIn", icon: <Linkedin size={20} />, href: PROFILE.linkedinUrl, external: true },
  { id: "github", label: "GitHub", en: "GitHub", icon: <Github size={20} />, href: PROFILE.githubUrl, external: true },
  { id: "credly", label: "Badges no Credly", en: "Badges on Credly", icon: <Award size={20} />, href: PROFILE.credlyUrl, external: true },
  { id: "cv", label: "Baixar CV (PDF)", en: "Download CV (PDF, PT)", icon: <FileDown size={20} />, href: PROFILE.cvPath, download: true },
  { id: "contato", label: "Contato rápido", en: "Quick contact", icon: <MessageCircle size={20} />, window: true },
];

const BASE = 44;
const MAX_SCALE = 1.55;
const RANGE = 130;

export function MagneticDock() {
  const t = useT();
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bouncing, setBouncing] = useState<string | null>(null);

  const dockRef = useRef<HTMLDivElement | null>(null);
  const iconRefs = useRef<(HTMLElement | null)[]>([]);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const contactBtnRef = useRef<HTMLButtonElement | null>(null);
  const raf = useRef(0);

  // Aparece depois do hero e some quando a seção de contato está visível
  useEffect(() => {
    let contactVisible = false;
    const evaluate = () => setVisible(window.scrollY > window.innerHeight * 0.75 && !contactVisible);
    const contact = document.getElementById("contato");
    const io = new IntersectionObserver(([entry]) => {
      contactVisible = Boolean(entry?.isIntersecting);
      evaluate();
    });
    if (contact) io.observe(contact);
    evaluate();
    window.addEventListener("scroll", evaluate, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", evaluate);
    };
  }, []);

  useEffect(() => {
    if (!visible) setOpen(false);
  }, [visible]);

  // Esc e clique fora fecham a janela
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        contactBtnRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!windowRef.current?.contains(target) && !contactBtnRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    windowRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const applySizes = (pointerX: number | null) => {
    iconRefs.current.forEach((el) => {
      if (!el) return;
      let size = BASE;
      if (pointerX !== null) {
        const r = el.getBoundingClientRect();
        const center = r.left + r.width / 2;
        const d = Math.abs(pointerX - center);
        const t = Math.max(0, 1 - d / RANGE);
        size = BASE * (1 + (MAX_SCALE - 1) * Math.sin((t * Math.PI) / 2));
      }
      el.style.width = `${size.toFixed(1)}px`;
      el.style.height = `${size.toFixed(1)}px`;
    });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const x = e.clientX;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => applySizes(x));
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(raf.current);
    applySizes(null);
  };

  const bounce = (id: string) => {
    if (reduced) return;
    setBouncing(id);
    window.setTimeout(() => setBouncing((b) => (b === id ? null : b)), 700);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const iconClass =
    "relative grid place-items-center rounded-[14px] border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:text-electric focus-visible:text-electric";

  return (
    <div
      className={`fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 transition-[opacity,transform] duration-500 md:block ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
      inert={!visible}
      aria-hidden={!visible}
    >
      {/* Janela de contato que sai do ícone */}
      <div
        ref={windowRef}
        role="dialog"
        aria-modal="false"
        aria-label={t("Contato rápido", "Quick contact")}
        className={`absolute bottom-full right-0 mb-4 w-[320px] origin-bottom-right rounded-2xl border border-white/10 bg-graphite/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-[opacity,transform] duration-300 ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"
        }`}
        style={{ transitionTimingFunction: "cubic-bezier(.3,1.4,.5,1)" }}
        inert={!open}
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#ff5f57]"
            aria-label={t("Fechar janela de contato", "Close contact window")}
          >
            <X size={9} className="text-black/70 opacity-0 group-hover:opacity-100" aria-hidden="true" />
          </button>
          <span className="h-3.5 w-3.5 rounded-full bg-white/15" aria-hidden="true" />
          <span className="h-3.5 w-3.5 rounded-full bg-white/15" aria-hidden="true" />
          <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">contato.sh</span>
        </div>
        <div className="space-y-2 p-3">
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2 pl-3">
            <Mail size={16} className="shrink-0 text-electric" aria-hidden="true" />
            <a href={`mailto:${PROFILE.email}`} className="min-w-0 flex-1 truncate text-sm text-zinc-200 hover:text-white">
              {PROFILE.email}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label={copied ? t("E-mail copiado", "Email copied") : t("Copiar e-mail", "Copy email")}
            >
              {copied ? <Check size={15} className="text-electric" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            </button>
          </div>
          <a
            href={PROFILE.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2.5 text-sm text-zinc-200 hover:bg-white/[0.07]"
          >
            <Phone size={16} className="text-electric" aria-hidden="true" />
            WhatsApp · {PROFILE.phoneDisplay}
          </a>
          <a
            href="#contato"
            onClick={() => setOpen(false)}
            className="block rounded-xl px-3 py-2 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-electric hover:bg-white/[0.04]"
          >
            {t("Ir para a seção de contato", "Go to the contact section")}
          </a>
        </div>
      </div>

      <div
        ref={dockRef}
        role="toolbar"
        aria-label={t("Atalhos rápidos", "Quick shortcuts")}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="flex items-end gap-2 rounded-[22px] border border-white/10 bg-black/60 p-2 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
      >
        {APPS.map((app, i) => {
          const common = {
            className: `${iconClass} group`,
            style: {
              width: BASE,
              height: BASE,
              animation: bouncing === app.id ? "bounce-dock .7s ease-out" : undefined,
            },
          };
          const tooltip = (
            <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-black/90 px-2.5 py-1 text-xs text-zinc-200 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {t(app.label, app.en)}
            </span>
          );
          if (app.window) {
            return (
              <button
                key={app.id}
                ref={(el) => {
                  iconRefs.current[i] = el;
                  contactBtnRef.current = el;
                }}
                type="button"
                aria-label={t(app.label, app.en)}
                aria-expanded={open}
                onClick={() => {
                  bounce(app.id);
                  setOpen((o) => !o);
                }}
                {...common}
              >
                {app.icon}
                {tooltip}
                {open && <span className="absolute -bottom-1.5 h-1 w-1 rounded-full bg-electric" aria-hidden="true" />}
              </button>
            );
          }
          return (
            <a
              key={app.id}
              ref={(el) => {
                iconRefs.current[i] = el;
              }}
              href={app.href}
              aria-label={t(app.label, app.en)}
              onClick={() => bounce(app.id)}
              {...(app.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              {...(app.download ? { download: true } : {})}
              {...common}
            >
              {app.icon}
              {tooltip}
            </a>
          );
        })}
      </div>
    </div>
  );
}
