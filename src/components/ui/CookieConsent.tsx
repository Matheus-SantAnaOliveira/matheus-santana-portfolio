"use client";

import { usePathname } from "next/navigation";

import { useEffect, useState } from "react";

/**
 * Banner de consentimento (LGPD) para o Google Analytics 4.
 * O gtag.js só é carregado depois que o visitante clica em "Aceitar".
 * A escolha fica no localStorage; o link "Preferências de cookies" do rodapé reabre o banner.
 */
const STORAGE_KEY = "ms-cookie-consent";
export const OPEN_CONSENT_EVENT = "ms:open-cookie-consent";

type Choice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readChoice(): Choice | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function saveChoice(choice: Choice) {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    /* modo privado / armazenamento bloqueado: vale só para esta visita */
  }
}

function loadAnalytics(gaId: string) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag exige o objeto `arguments`, não um array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", gaId, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(s);
}

export function CookieConsent({ gaId }: { gaId: string }) {
  // fica no root layout, fora do LocaleProvider: o idioma vem da rota
  const en = (usePathname() ?? "").startsWith("/en");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice === "granted") loadAnalytics(gaId);
    else if (choice === null) setOpen(true);

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, [gaId]);

  const decide = (choice: Choice) => {
    const previous = readChoice();
    saveChoice(choice);
    setOpen(false);
    if (choice === "granted") loadAnalytics(gaId);
    // Revogar depois de aceitar: recarrega para descarregar o GA
    else if (previous === "granted") window.location.reload();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={en ? "Cookie consent" : "Consentimento de cookies"}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-white/10 bg-graphite/95 py-2.5 pl-4 pr-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:left-6 sm:right-auto sm:mx-0 sm:block sm:p-5 md:bottom-28"
    >
      {/* celular: uma linha curta para não cobrir a tela; sm+: card com o texto completo */}
      <p className="min-w-0 flex-1 text-[12.5px] leading-snug text-zinc-300 sm:hidden">
        {en ? "Anonymous analytics, only if you accept." : "Analytics anônimo, só se você aceitar."}
      </p>
      <p className="hidden text-sm leading-relaxed text-zinc-300 sm:block">
        {en
          ? "I use Google Analytics to understand how many people visit the portfolio. The data is anonymous and only collected if you accept."
          : "Uso o Google Analytics para entender quantas pessoas visitam o portfólio. Os dados são anônimos e só são coletados se você aceitar."}
      </p>
      <div className="flex shrink-0 gap-1.5 sm:mt-4 sm:gap-2">
        <button
          type="button"
          onClick={() => decide("granted")}
          className="min-h-10 rounded-full bg-electric px-3.5 text-sm font-semibold text-obsidian transition-colors hover:bg-electric-glow sm:px-4"
        >
          {en ? "Accept" : "Aceitar"}
        </button>
        <button
          type="button"
          onClick={() => decide("denied")}
          className="min-h-10 rounded-full border border-white/15 px-3.5 text-sm text-zinc-300 transition-colors hover:border-white/30 hover:text-white sm:px-4"
        >
          {en ? "Decline" : "Recusar"}
        </button>
      </div>
    </div>
  );
}

export function CookiePreferencesLink({ className }: { className?: string }) {
  const en = (usePathname() ?? "").startsWith("/en");
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={className}>
      {en ? "Cookie preferences" : "Preferências de cookies"}
    </button>
  );
}
