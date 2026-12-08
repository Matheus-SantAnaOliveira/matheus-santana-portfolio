/**
 * Eventos do GA4. Só envia se o visitante aceitou os cookies: o `window.gtag` só existe depois do
 * consentimento (ver src/components/ui/CookieConsent.tsx). Sem consentimento, a chamada não faz nada.
 */
interface EventMap {
  lab_challenge_complete: { challenge_id: string; challenge_number: number };
  lab_all_complete: { total: number };
  lab_mission_complete: { mission: "dlq_redrive" };
  lab_share: { method: "linkedin" | "native" | "copy" };
  lab_cta_click: { source: "skills_banner" | "nav_desktop" | "nav_mobile" | "engineering_case" };
}

export function trackEvent<K extends keyof EventMap>(name: K, params: EventMap[K]): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", name, params);
  } catch {
    /* analytics nunca pode quebrar a página */
  }
}
