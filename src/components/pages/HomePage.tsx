import type { Locale } from "@/data/content";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { DynamicIslandNav } from "@/components/sections/DynamicIslandNav";
import { MagneticDock } from "@/components/sections/MagneticDock";
import { HeroFanSection } from "@/components/sections/HeroFanSection";
import { ScaleMetricsMarquee } from "@/components/sections/ScaleMetricsMarquee";
import { AboutBentoSection } from "@/components/sections/AboutBentoSection";
import { StackedEngineeringCases } from "@/components/sections/StackedEngineeringCases";
import { LiveProductsBrowser } from "@/components/sections/LiveProductsBrowser";
import { DrawingTimelineSection } from "@/components/sections/DrawingTimelineSection";
import { CertificationsTabsSection } from "@/components/sections/CertificationsTabsSection";
import { SpotlightSkillsContact } from "@/components/sections/SpotlightSkillsContact";

/** Home completa, usada por "/" (pt) e "/en" (en). */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
      <div className="relative min-h-screen overflow-x-clip bg-obsidian text-zinc-100" lang={locale === "en" ? "en" : undefined}>
        {/* 0. Navegação Global (Menu Ilha Dinâmica) */}
        <DynamicIslandNav />

        <main className="relative z-10">
          {/* 1. Hero (Hero Leque 3D de Telas + Quantum Grid + Botão Borda Orbital) */}
          <HeroFanSection />

          {/* 2. Prova de Escala & Ecossistema (Estatísticas com Odômetro + Faixa de Logos Infinita) */}
          <ScaleMetricsMarquee />

          {/* 3. Sobre Mim & Credencial (Bento Grid Vivo + Cartão Holográfico 3D + Troféu Avalia 2025) */}
          <AboutBentoSection />

          {/* 4. Engenharia & Projetos Técnicos (Cards Empilhados no Scroll) */}
          <StackedEngineeringCases />

          {/* 5. Produtos & Sites em Produção (Navegador com Abas de Projetos) */}
          <LiveProductsBrowser />

          {/* 6A. Trajetória, Evolução & Plano 2027 (Linha do Tempo que se Desenha — OBRIGATÓRIO) */}
          <DrawingTimelineSection />

          {/* 6B. Certificações & Badges (Abas com Indicador Líquido) */}
          <CertificationsTabsSection />

          {/* 7. Competências & Contato (Cards com Holofote + Fechamento) */}
          <SpotlightSkillsContact />
        </main>

        {/* Dock Magnético Flutuante */}
        <MagneticDock />
      </div>
    </LocaleProvider>
  );
}
