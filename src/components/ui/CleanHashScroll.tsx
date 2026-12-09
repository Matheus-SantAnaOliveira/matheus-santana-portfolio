"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Navegação por âncoras sem "#secao" na barra de endereço.
 *
 * - Clique em link para uma seção da MESMA página ("#contato", "/#contato" estando na home):
 *   rola até a seção (suave, respeitando prefers-reduced-motion) e não altera a URL.
 * - Chegada vinda de outra página ("/#contato" a partir do /lab, ou um link antigo compartilhado):
 *   posiciona na seção e limpa o "#..." da URL com history.replaceState.
 *
 * Os links continuam sendo <a href="#id"> de verdade — funcionam sem JavaScript, com Ctrl+clique e no leitor de tela.
 */
const samePath = (a: string, b: string) => a.replace(/(\.html|\/)$/, "") === b.replace(/(\.html|\/)$/, "");

function scrollToId(id: string, smooth: boolean) {
  const el = id ? document.getElementById(id) : null;
  const behavior: ScrollBehavior = smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto";
  if (!el) {
    if (id === "topo" || id === "") window.scrollTo({ top: 0, behavior });
    return;
  }
  el.scrollIntoView({ behavior, block: "start" });
  // leva o foco junto (teclado/leitor de tela), sem um segundo salto de rolagem
  if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
    el.setAttribute("tabindex", "-1");
    el.setAttribute("data-anchor-target", "");
  }
  el.focus({ preventScroll: true });
}

function cleanUrl() {
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", pathname + search);
}

export function CleanHashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (!url.hash || url.origin !== window.location.origin || !samePath(url.pathname, window.location.pathname)) return;
      e.preventDefault();
      scrollToId(decodeURIComponent(url.hash.slice(1)), true);
      if (window.location.hash) cleanUrl();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // chegou com "#secao" (de outra página ou link externo): posiciona e limpa a URL
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = window.setTimeout(() => {
      scrollToId(id, false);
      cleanUrl();
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}
