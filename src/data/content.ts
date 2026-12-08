import * as pt from "./portfolio";
import * as en from "./portfolio.en";

export type Locale = "pt" | "en";

/** Junta a sobreposição em inglês (por id) com os dados originais; o que não estiver traduzido cai no português. */
function overlay<T extends { id: string }>(base: T[], over: Record<string, Partial<T>>): T[] {
  return base.map((item) => ({ ...item, ...(over[item.id] ?? {}) }));
}

function build(locale: Locale) {
  if (locale === "pt") {
    return {
      PROFILE: pt.PROFILE,
      METRICS: pt.METRICS,
      TECH_LOGOS: pt.TECH_LOGOS,
      ENGINEERING_PROJECTS: pt.ENGINEERING_PROJECTS,
      LIVE_PRODUCTS: pt.LIVE_PRODUCTS,
      TIMELINE_MILESTONES: pt.TIMELINE_MILESTONES,
      CERTIFICATIONS: pt.CERTIFICATIONS,
      SKILL_PILLARS: pt.SKILL_PILLARS,
    };
  }
  return {
    PROFILE: { ...pt.PROFILE, ...en.PROFILE_EN },
    METRICS: pt.METRICS.map((m, i) => ({ ...m, ...(en.METRICS_EN[i] ?? {}) })),
    TECH_LOGOS: pt.TECH_LOGOS,
    ENGINEERING_PROJECTS: overlay(pt.ENGINEERING_PROJECTS, en.ENGINEERING_EN),
    LIVE_PRODUCTS: overlay(pt.LIVE_PRODUCTS, en.PRODUCTS_EN),
    TIMELINE_MILESTONES: overlay(pt.TIMELINE_MILESTONES, en.TIMELINE_EN),
    CERTIFICATIONS: overlay(pt.CERTIFICATIONS, en.CERTIFICATIONS_EN),
    SKILL_PILLARS: pt.SKILL_PILLARS.map((p) => {
      const { itemLabels, ...rest } = en.SKILLS_EN[p.id] ?? {};
      return { ...p, ...rest, items: p.items.map((it) => ({ ...it, label: itemLabels?.[it.label] ?? it.label })) };
    }),
  };
}

export type Content = ReturnType<typeof build>;

const CACHE: Partial<Record<Locale, Content>> = {};
export function getContent(locale: Locale): Content {
  return (CACHE[locale] ??= build(locale));
}
