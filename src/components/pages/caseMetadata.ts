import type { Metadata } from "next";
import { getContent, type Locale } from "@/data/content";
import { CASE_ORDER } from "@/data/cases";

export const CASE_SLUGS = CASE_ORDER;

/** Metadados (título, descrição, OG, hreflang) de uma página de case, nos dois idiomas. */
export function caseMetadata(slug: string, locale: Locale): Metadata {
  const { ENGINEERING_PROJECTS, LIVE_PRODUCTS } = getContent(locale);
  const eng = ENGINEERING_PROJECTS.find((p) => p.id === slug);
  const prod = LIVE_PRODUCTS.find((p) => p.id === slug);
  const name = eng ? eng.title : (prod?.name ?? slug);
  const desc = eng ? eng.subtitle : `${prod?.tagline ?? ""} ${prod?.description ?? ""}`.trim();
  const description = desc.length > 160 ? `${desc.slice(0, 157).trimEnd()}…` : desc;
  // capas 1200x630 geradas por scripts/generate-case-og.mjs; projetos sem captura usam a capa geral
  const hasOg = Boolean(eng?.image || prod);
  const image = hasOg ? `/assets/projects/og/${slug}.jpg` : "/assets/images/og-cover.png";
  const path = locale === "en" ? `/en/projetos/${slug}` : `/projetos/${slug}`;
  const title = locale === "en" ? `${name} — Case | Matheus Sant Ana` : `${name} — Case | Matheus Sant Ana`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: { "pt-BR": `/projetos/${slug}`, en: `/en/projetos/${slug}`, "x-default": `/projetos/${slug}` },
    },
    openGraph: {
      type: "article",
      locale: locale === "en" ? "en_US" : "pt_BR",
      url: path,
      title,
      description,
      siteName: locale === "en" ? "Matheus Sant Ana — Portfolio" : "Matheus Sant Ana — Portfólio",
      images: [{ url: image, width: 1200, height: 630, alt: name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
