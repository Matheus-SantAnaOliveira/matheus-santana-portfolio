"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { getContent, type Content, type Locale } from "@/data/content";

const LocaleContext = createContext<Locale>("pt");

/**
 * Envolve uma página inteira com o idioma dela. O root layout é único (lang="pt-BR"), então nas páginas em inglês
 * o provider também ajusta `<html lang>` no cliente — e a página já marca o conteúdo com lang="en" no HTML estático.
 */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = locale === "en" ? "en" : "pt-BR";
    return () => {
      document.documentElement.lang = prev;
    };
  }, [locale]);
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** `const t = useT(); t("Ver projetos", "View projects")` — o texto fica junto do componente, nos dois idiomas. */
export function useT(): (pt: string, en: string) => string {
  const locale = useLocale();
  return useCallback((pt: string, en: string) => (locale === "en" ? en : pt), [locale]);
}

export function useContent(): Content {
  return getContent(useLocale());
}

/** Prefixo de rota do idioma: "" para pt, "/en" para en. */
export function useLocalePath(): (path: string) => string {
  const locale = useLocale();
  return useCallback(
    (path: string) => {
      if (locale === "pt" || /^(https?:|mailto:|tel:)/.test(path)) return path;
      if (path.startsWith("#")) return path;
      if (path === "/") return "/en";
      // o Lab só existe em português por enquanto
      if (path.startsWith("/lab")) return path;
      return `/en${path}`;
    },
    [locale],
  );
}
