"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, Lock, Maximize2, X } from "lucide-react";
import type { CertificationItem } from "@/data/portfolio";
import { useT } from "@/i18n/LocaleProvider";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * Selos de certificação: imagem oficial da badge (public/assets/badges, via scripts/download-badges.mjs)
 * sobre um palco escuro com brilho radial na cor do emissor. Sem imagem, desenha um emblema vetorial
 * próprio de cada emissor (nunca o mesmo ícone genérico). Metas 2027 viram "conquista a desbloquear".
 */

type Provider = CertificationItem["provider"];

/** Cor do brilho por emissor, em "r g b" para usar com rgb(var(--c) / a). */
const GLOW: Record<Provider, string> = {
  aws: "251 146 60", // âmbar/laranja suave
  elastic: "45 212 191", // ciano/teal
  cisco: "96 165 250", // azul
  dotnet: "129 140 248", // roxo/índigo
  academic: "148 163 184", // ardósia
  roadmap: "245 158 11", // dourado (exclusivo Roadmap 2027)
};

const MONOGRAM: Record<Provider, string> = {
  aws: "AWS",
  elastic: "ELK",
  cisco: "CISCO",
  dotnet: ".NET",
  academic: "CC",
  roadmap: "2027",
};

export function glowStyle(provider: Provider): CSSProperties {
  return { ["--c" as string]: GLOW[provider] };
}

/** Forma do emblema por emissor. Tudo em viewBox 0 0 120 120. */
function EmblemShape({ provider, fill }: { provider: Provider; fill: string }): ReactNode {
  const rgb = GLOW[provider];
  const stroke = `rgb(${rgb} / 0.9)`;
  const soft = `rgb(${rgb} / 0.18)`;
  switch (provider) {
    case "aws": // hexágono com anel interno
      return (
        <>
          <path d="M60 6l46.8 27v54L60 114 13.2 87V33z" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M60 20l34.6 20v40L60 100 25.4 80V40z" fill="none" stroke={soft} strokeWidth="2" />
          <path d="M38 86c14 8 30 8 44 0" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "elastic": // medalha com anéis concêntricos
      return (
        <>
          <circle cx="60" cy="60" r="52" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <circle cx="60" cy="60" r="40" fill="none" stroke={soft} strokeWidth="2" strokeDasharray="4 5" />
          <circle cx="60" cy="60" r="30" fill="none" stroke={soft} strokeWidth="1.5" />
        </>
      );
    case "cisco": // escudo
      return (
        <>
          <path d="M60 8l44 14v34c0 28-19 48-44 58C35 104 16 84 16 56V22z" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M60 22l30 10v24c0 19-13 33-30 40-17-7-30-21-30-40V32z" fill="none" stroke={soft} strokeWidth="2" />
        </>
      );
    case "dotnet": // losango arredondado
      return (
        <>
          <rect x="22" y="22" width="76" height="76" rx="14" transform="rotate(45 60 60)" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <rect x="34" y="34" width="52" height="52" rx="9" transform="rotate(45 60 60)" fill="none" stroke={soft} strokeWidth="2" />
        </>
      );
    case "academic": // selo com louros
      return (
        <>
          <circle cx="60" cy="56" r="44" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M36 98l-6 16 14-6 6 12 8-20M84 98l6 16-14-6-6 12-8-20" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <ellipse cx={30 + i * 3} cy={70 - i * 9} rx="5" ry="2.4" transform={`rotate(${-50 + i * 12} ${30 + i * 3} ${70 - i * 9})`} fill={soft} />
              <ellipse cx={90 - i * 3} cy={70 - i * 9} rx="5" ry="2.4" transform={`rotate(${50 - i * 12} ${90 - i * 3} ${70 - i * 9})`} fill={soft} />
            </g>
          ))}
        </>
      );
    case "roadmap": // estrela de 8 pontas tracejada (a desbloquear)
      return (
        <path
          d="M60 6l11 22 24-7-7 24 22 15-22 15 7 24-24-7-11 22-11-22-24 7 7-24-22-15 22-15-7-24 24 7z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeDasharray="5 4"
          strokeLinejoin="round"
        />
      );
  }
}

export function BadgeEmblem({ c, size = 104 }: { c: CertificationItem; size?: number }) {
  const t = useT();
  const goal = c.status === "meta-2027";
  const mono = MONOGRAM[c.provider];
  const rgb = GLOW[c.provider];
  const gid = `emb-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${t("Emblema", "Emblem")} ${c.issuer}`} className="drop-shadow-[0_8px_24px_rgb(var(--c)/0.35)]">
      <defs>
        <radialGradient id={gid} cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor={`rgb(${rgb})`} stopOpacity="0.32" />
          <stop offset="1" stopColor="#0b0f16" />
        </radialGradient>
      </defs>
      <EmblemShape provider={c.provider} fill={`url(#${gid})`} />
      {goal ? (
        <g transform="translate(48 46)" fill="none" stroke={`rgb(${rgb})`} strokeWidth="2.4" strokeLinecap="round">
          <rect x="0" y="11" width="24" height="18" rx="4" />
          <path d="M5 11V7a7 7 0 0 1 14 0v4" />
        </g>
      ) : (
        <text
          x="60"
          y={c.provider === "academic" ? 62 : 66}
          textAnchor="middle"
          fill={`rgb(${rgb})`}
          fontFamily="var(--font-jetbrains-mono), monospace"
          fontWeight="700"
          fontSize={mono.length > 4 ? 14 : 18}
          letterSpacing="1"
        >
          {mono}
        </text>
      )}
    </svg>
  );
}

/** Palco escuro com brilho radial + imagem oficial (ou emblema). */
export function BadgeStage({ c, size, className = "" }: { c: CertificationItem; size: number; className?: string }) {
  const t = useT();
  const goal = c.status === "meta-2027";
  return (
    <div
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{
        ...glowStyle(c.provider),
        background: "radial-gradient(60% 70% at 50% 45%, rgb(var(--c) / 0.22), transparent 70%), #07090d",
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-50 [background:repeating-linear-gradient(90deg,rgba(255,255,255,0.018)_0_1px,transparent_1px_4px)]"
        aria-hidden="true"
      />
      <div className={`relative transition-transform duration-500 ease-out group-hover/badge:-translate-y-1 ${goal ? "opacity-80" : ""}`}>
        {c.badgeImage ? (
          <SmartImage
            src={c.badgeImage}
            alt={`${t("Selo oficial", "Official badge")}: ${c.title}`}
            width={size}
            height={size}
            className="object-contain drop-shadow-[0_10px_28px_rgb(var(--c)/0.4)]"
            fallback={<BadgeEmblem c={c} size={size} />}
          />
        ) : (
          <BadgeEmblem c={c} size={size} />
        )}
      </div>
    </div>
  );
}

export function CertCard({ c, onOpen }: { c: CertificationItem; onOpen: (c: CertificationItem) => void }) {
  const t = useT();
  const goal = c.status === "meta-2027";
  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl transition-transform duration-300 hover:-translate-y-0.5 ${
        goal ? "border border-dashed border-gold/55 bg-gold/[0.035]" : "glass-panel"
      }`}
      style={glowStyle(c.provider)}
    >
      <button
        type="button"
        onClick={() => onOpen(c)}
        className="group/badge relative block w-full text-left"
        aria-label={`${t("Ampliar selo", "Enlarge badge")}: ${c.title}`}
      >
        <BadgeStage c={c} size={104} className="h-[148px] border-b border-white/[0.06]" />
        <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-black/50 text-zinc-400 opacity-0 transition-opacity group-hover/badge:opacity-100 group-focus-visible/badge:opacity-100">
          <Maximize2 size={12} aria-hidden="true" />
        </span>
        {goal && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/60 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-gold-soft">
            <Lock size={10} aria-hidden="true" /> {t("Em planejamento · 2027", "Planned · 2027")}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "rgb(var(--c))" }}>
            {c.issuer.split(" (")[0]}
          </p>
          {!goal && <span className="shrink-0 font-mono text-[10px] text-zinc-500">{c.date}</span>}
        </div>
        <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-white">{c.title}</h3>
        {goal && <p className="mt-1 text-xs text-gold-soft/80">{t("Conquista a desbloquear", "Achievement to unlock")}</p>}
        {c.details && <p className="mt-2 text-sm leading-relaxed text-zinc-400">{c.details}</p>}
        {c.credentialUrl && (
          <a
            href={c.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-1.5 pt-4 font-mono text-xs text-electric hover:underline"
          >
            {t("Verificar credencial", "Verify credential")} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

/** Modal leve (dialog nativo): Esc fecha, clique fora fecha, foco preso pelo navegador. */
export function BadgeDialog({ c, onClose }: { c: CertificationItem | null; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (c && !d.open) d.showModal();
    if (!c && d.open) d.close();
  }, [c]);

  const goal = c?.status === "meta-2027";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="badge-dialog-title"
      className="badge-dialog w-[min(92vw,440px)] overflow-hidden rounded-3xl border border-white/10 bg-graphite p-0 text-left text-zinc-200 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {c && (
        <div style={glowStyle(c.provider)}>
          <div className="relative">
            <BadgeStage c={c} size={220} className="h-[280px]" />
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-black/60 text-zinc-300 hover:text-white"
              aria-label={t("Fechar", "Close")}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: "rgb(var(--c))" }}>
              {goal ? t("Em planejamento · 2027", "Planned · 2027") : c.date}
            </p>
            <h3 id="badge-dialog-title" className="mt-2 font-display text-xl font-semibold leading-snug text-white">
              {c.title}
            </h3>
            <p className="mt-1 text-sm text-zinc-400">{c.issuer}</p>
            {c.details && <p className="mt-3 text-sm leading-relaxed text-zinc-300">{c.details}</p>}
            {c.credentialUrl ? (
              <a
                href={c.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
              >
                {t("Verificar credencial oficial", "Verify official credential")} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <p className="mt-6 font-mono text-[11px] text-zinc-500">
                {goal ? t("Meta do Roadmap 2027 — o selo será liberado quando a certificação for concluída.", "2027 Roadmap goal — the badge unlocks once the certification is completed.") : t("Credencial sem página pública de verificação.", "Credential without a public verification page.")}
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
