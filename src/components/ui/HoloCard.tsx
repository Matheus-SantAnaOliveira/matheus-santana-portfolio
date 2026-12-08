"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Check, Copy } from "lucide-react";
import { useContent, useT } from "@/i18n/LocaleProvider";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * VAULT: components-vault/09-cartao-holografico-3d
 * Cartão em metal escuro escovado com foil holográfico (tons de azul/ciano da paleta) que muda com a inclinação,
 * brilho seguindo o cursor e faíscas. Inclina em 3D com mola seguindo o mouse/dedo e projeta sombra.
 *
 * Estrutura 3D (três níveis, todos com preserve-3d):
 *   raiz [perspective] → inclinação (JS) → "flipper" (rotateY 0/180°, transition .7s) → 2 faces reais.
 * Cada face tem backface-visibility: hidden; o verso nasce em rotateY(180deg), então ao virar mostra
 * um verso de credencial de verdade (tarja magnética, ficha técnica, barra de ID e botão de copiar e-mail),
 * e não a frente espelhada. O botão do verso usa stopPropagation para não desvirar o cartão.
 * O "flipper" é um div role="button" porque o verso contém outro botão (button dentro de button é inválido).
 */

/** [rótulo pt, valor pt, rótulo en, valor en, cor] */
const FICHA: [string, string, string, string, string][] = [
  ["Atuação", "Back-end & Observabilidade", "Focus", "Back-end & Observability", "text-zinc-200"],
  ["Prêmio", "Destaque Avalia 2025", "Award", "Avalia 2025 Highlight", "text-gold-soft"],
  ["Próximo passo", "Pós em IA (2027)", "Next step", "AI Postgrad (2027)", "text-sky-200"],
];

// Barras do "código" decorativo do verso (larguras fixas: render determinístico no export estático)
const BARS = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 4, 1, 2];

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function AvatarInitials() {
  return (
    <span className="holo-foil-text grid h-full w-full place-items-center font-display text-sm font-bold">
      MS
    </span>
  );
}

export function HoloCard() {
  const { PROFILE } = useContent();
  const t = useT();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    const shadow = shadowRef.current;
    if (!root || !tilt || !shadow) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let raf = 0;
    let visible = false;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let vx = 0;
    let vy = 0;
    let lastMove = -9999;
    const t0 = performance.now();

    const onMove = (e: PointerEvent) => {
      const r = tilt.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      tx = nx;
      ty = ny;
      lastMove = performance.now();
    };
    const onLeave = () => {
      lastMove = performance.now() - 1500;
      tx = 0;
      ty = 0;
    };

    const loop = (now: number) => {
      if (now - lastMove > 2000) {
        const t = (now - t0) / 1000;
        tx = Math.sin(t * 0.7) * 0.35;
        ty = Math.cos(t * 0.55) * 0.25;
      }
      // mola simples
      vx = (vx + (tx - cx) * 0.12) * 0.78;
      vy = (vy + (ty - cy) * 0.12) * 0.78;
      cx += vx;
      cy += vy;
      tilt.style.transform = `rotateY(${(cx * 14).toFixed(2)}deg) rotateX(${(-cy * 10).toFixed(2)}deg)`;
      tilt.style.setProperty("--holo-fx", `${(50 + cx * 40).toFixed(1)}%`);
      tilt.style.setProperty("--holo-fy", `${(50 + cy * 40).toFixed(1)}%`);
      tilt.style.setProperty("--holo-gx", `${((cx + 1) * 50).toFixed(1)}%`);
      tilt.style.setProperty("--holo-gy", `${((cy + 1) * 50).toFixed(1)}%`);
      shadow.style.transform = `translateX(${(cx * 18).toFixed(1)}px) scaleX(${(1 - Math.abs(cy) * 0.08).toFixed(3)})`;
      if (visible) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(root);
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const onCopy = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (await copyText(PROFILE.email)) setCopied(true);
  };

  return (
    <div ref={rootRef} className="relative grid w-full place-items-center px-2 pb-10 pt-4 [perspective:1100px] [touch-action:pan-y]">
      <div
        ref={shadowRef}
        className="pointer-events-none absolute bottom-3 left-[10%] h-8 w-[80%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.75),transparent)] blur-md"
        aria-hidden="true"
      />
      <div ref={tiltRef} className="relative aspect-[1.586] w-full max-w-[400px] [transform-style:preserve-3d]">
        {/* clique/toque em qualquer ponto vira o cartão; no teclado, o botão "virar" abaixo faz o mesmo
            (o cartão não é role=button porque o verso tem outro botão dentro) */}
        <div
          onClick={() => setFlipped((f) => !f)}
          className="holo-flipper absolute inset-0 cursor-pointer rounded-[20px] text-left"
          data-flipped={flipped ? "true" : "false"}
        >
          {/* ---------- Frente ---------- */}
          <div className="holo-face holo-face--front absolute inset-0 overflow-hidden rounded-[20px]" aria-hidden={flipped}>
            <span className="holo-foil pointer-events-none absolute inset-0" />
            <span className="holo-spark pointer-events-none absolute inset-0" />
            <span className="holo-glare pointer-events-none absolute inset-0" />
            <div className="absolute inset-0 flex flex-col justify-between p-[6.5%]">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="relative h-12 w-12 overflow-hidden rounded-full border border-white/15 bg-graphite">
                    {PROFILE.avatarImage ? (
                      <SmartImage
                        src={PROFILE.avatarImage}
                        alt=""
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                        fallback={<AvatarInitials />}
                      />
                    ) : (
                      <AvatarInitials />
                    )}
                  </span>
                  <span className="font-mono text-[10px] uppercase leading-tight tracking-[0.22em] text-zinc-400">
                    Engineering
                    <br />
                    ID · 2026
                  </span>
                </div>
                <span className="holo-seal relative h-11 w-11 rounded-full" aria-hidden="true" />
              </div>

              <svg viewBox="0 0 52 40" className="w-[13%]" aria-hidden="true">
                <rect x="1" y="1" width="50" height="38" rx="7" fill="url(#holo-chip)" stroke="rgba(255,255,255,.35)" />
                <path d="M1 14h16M1 26h16M35 14h16M35 26h16M17 1v38M35 1v38" stroke="rgba(0,0,0,.35)" fill="none" />
                <defs>
                  <linearGradient id="holo-chip" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#e0f2fe" />
                    <stop offset="1" stopColor="#64748b" />
                  </linearGradient>
                </defs>
              </svg>

              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">
                  {t("Analista de Sistemas I · Ger7", "Systems Analyst I · Ger7")}
                </span>
                <span className="holo-foil-text mt-1.5 block font-display text-[clamp(1.25rem,2.4vw,1.6rem)] font-semibold leading-tight">
                  {PROFILE.shortName}
                </span>
                <span className="mt-2 flex items-end justify-between gap-3 font-mono text-[10px] tracking-[0.12em] text-zinc-400">
                  <span>C#/.NET · AWS · ELK</span>
                  <span className="text-right">SÃO PAULO · BR</span>
                </span>
              </div>
            </div>
          </div>

          {/* ---------- Verso ---------- */}
          <div className="holo-face holo-face--back absolute inset-0 overflow-hidden rounded-[20px]" aria-hidden={!flipped}>
            {/* tarja magnética */}
            <span className="holo-stripe absolute inset-x-0 top-[8%] h-[15%]" aria-hidden="true" />
            <span className="holo-glare pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

            <div className="absolute inset-x-0 bottom-0 top-[27%] flex flex-col justify-between px-[6%] pb-[5%]">
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-[3px] font-mono text-[10px] leading-tight">
                {FICHA.map(([k, v, kEn, vEn, color]) => (
                  <div key={k} className="contents">
                    <dt className="whitespace-nowrap text-[9px] uppercase tracking-[0.06em] text-zinc-500">{t(k, kEn)}:</dt>
                    <dd className={`tracking-[-0.01em] ${color}`}>
                      {t(v, vEn)}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="flex h-5 items-stretch gap-[2px] overflow-hidden opacity-80" aria-hidden="true">
                    {BARS.map((w, i) => (
                      <span key={i} className="bg-zinc-300/80" style={{ width: w }} />
                    ))}
                  </span>
                  <span className="mt-1 block whitespace-nowrap font-mono text-[9.5px] tracking-[0.12em] text-zinc-400">ID // MS-SP-2026</span>
                </div>
                <button
                  type="button"
                  tabIndex={flipped ? 0 : -1}
                  onClick={onCopy}
                  onKeyDown={(e) => e.stopPropagation()}
                  className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-mono text-[9.5px] uppercase tracking-[0.06em] transition-colors ${
                    copied
                      ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                      : "border-electric/40 bg-electric/10 text-sky-100 hover:border-electric/70 hover:bg-electric/20"
                  }`}
                  aria-label={copied ? t("E-mail copiado", "Email copied") : `${t("Copiar e-mail", "Copy email")} ${PROFILE.email}`}
                >
                  {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  {copied ? t("Copiado!", "Copied!") : t("Copiar e-mail", "Copy email")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="absolute bottom-0 min-h-8 rounded-full px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 transition-colors hover:text-white"
      >
        {copied ? `${PROFILE.email} ${t("copiado", "copied")}` : flipped ? t("Clique para ver a frente", "Click to see the front") : t("Clique para virar", "Click to flip")}
      </button>
      <p className="sr-only" aria-live="polite">
        {copied ? `${PROFILE.email} ${t("copiado para a área de transferência", "copied to the clipboard")}` : ""}
      </p>
    </div>
  );
}
