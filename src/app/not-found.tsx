import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FlaskConical } from "lucide-react";

export const metadata: Metadata = {
  title: "Página não encontrada | Matheus Sant Ana",
  robots: { index: false, follow: true },
};

/** 404 no tema Dark Tech Editorial — o Firebase serve out/404.html para qualquer rota inexistente. */
export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center overflow-x-clip bg-obsidian px-4 py-20 text-zinc-100 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div className="relative mx-auto w-full max-w-2xl">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e14] shadow-[0_30px_80px_-40px_rgba(56,189,248,0.4)]">
          <div className="flex items-center gap-2 border-b border-white/[0.07] bg-black/40 px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
            </span>
            <span className="ml-2 font-mono text-[11px] text-zinc-500">kibana · discover · logs-portfolio-*</span>
          </div>
          <div className="space-y-1.5 p-5 font-mono text-[12.5px] leading-relaxed sm:p-6">
            <p className="text-zinc-500">
              <span className="text-[#00BFB3]">http.status</span>: <span className="text-zinc-300">404</span> and{" "}
              <span className="text-[#00BFB3]">url.path</span>: <span className="text-zinc-300">*</span>
            </p>
            <p>
              <span className="text-zinc-500">10:42:03.540</span>{" "}
              <span className="rounded border border-rose-400/35 bg-rose-400/10 px-1.5 text-rose-300">404</span>{" "}
              <span className="text-sky-200">GET</span> <span className="text-zinc-400">rota não encontrada</span>
            </p>
            <p className="text-emerald-300/80">→ sugestão: voltar para uma rota conhecida</p>
          </div>
        </div>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.22em] text-electric">Erro 404</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">Essa página não existe.</h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-400">
          O link pode ter mudado ou ter sido digitado errado. Nenhum alerta disparou — é só voltar para o portfólio ou testar
          os desafios do Lab.
        </p>
        <p className="mt-1 text-sm text-zinc-500" lang="en">
          Page not found. Head back to the portfolio or try the Lab.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-sky-300"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar ao portfólio
          </Link>
          <Link
            href="/lab"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
          >
            <FlaskConical size={16} aria-hidden="true" />
            Abrir o Lab
          </Link>
        </div>
      </div>
    </main>
  );
}
