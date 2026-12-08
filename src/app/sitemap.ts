import type { MetadataRoute } from "next";
import { CASE_ORDER } from "@/data/cases";

export const dynamic = "force-static";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://matheussantanadev-imvsx.web.app";
/** Data da última atualização de conteúdo — troque ao publicar mudanças relevantes. */
const LASTMOD = "2026-12-08";

/** Gerado no build a partir dos dados: home, /en, /lab e as páginas de case nos dois idiomas (com hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pair = (pt: string, en: string, priority: number): MetadataRoute.Sitemap => {
    const languages = { "pt-BR": `${SITE}${pt}`, en: `${SITE}${en}` };
    return [
      { url: `${SITE}${pt}`, lastModified: LASTMOD, changeFrequency: "monthly", priority, alternates: { languages } },
      { url: `${SITE}${en}`, lastModified: LASTMOD, changeFrequency: "monthly", priority: priority - 0.1, alternates: { languages } },
    ];
  };
  return [
    ...pair("/", "/en", 1),
    { url: `${SITE}/lab`, lastModified: LASTMOD, changeFrequency: "monthly", priority: 0.8 },
    ...CASE_ORDER.flatMap((slug) => pair(`/projetos/${slug}`, `/en/projetos/${slug}`, 0.7)),
  ];
}
