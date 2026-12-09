import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/data/portfolio";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { CleanHashScroll } from "@/components/ui/CleanHashScroll";

// GA4: só ativa com um ID válido (G-XXXX) em NEXT_PUBLIC_GA_ID
const gaId = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID ?? "") ? process.env.NEXT_PUBLIC_GA_ID : undefined;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://matheussantanadev-imvsx.web.app";

export const viewport: Viewport = {
  themeColor: "#09090B",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Google Search Console (propriedade com prefixo de URL, método "Tag HTML")
  verification: { google: "2oRPzgAp1KmfZ5JYIiFd1LsIM5fhk7GOUdocbMzCSRU" },
  alternates: { canonical: "/" },
  title: "Matheus Sant Ana | Back-end C#/.NET, AWS, ELK Stack & SaaS Builder",
  description:
    "Portfólio interativo de Matheus Sant Ana Oliveira — Analista de Sistemas I na Ger7 Soluções, especialista em C#/.NET, RabbitMQ, Elasticsearch, AWS e criador de produtos SaaS.",
  keywords: [
    "Matheus Sant Ana",
    "Desenvolvedor Back-end",
    "C#",
    ".NET",
    "Elasticsearch",
    "ELK Stack",
    "Observabilidade",
    "RabbitMQ",
    "AWS",
    "Grafana",
    "SaaS",
    "São Paulo",
  ],
  authors: [{ name: PROFILE.fullName, url: PROFILE.linkedinUrl }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    title: "Matheus Sant Ana | Engenheiro Back-end, Cloud & Observabilidade",
    description:
      "Back-end C#/.NET, observabilidade com Elastic Stack, migração para AWS, projetos em tempo real (F1 Telemetry, MecatronApp) e produtos SaaS em produção.",
    siteName: "Matheus Sant Ana — Portfólio",
    images: [
      {
        url: "/assets/images/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Matheus Sant Ana — Portfólio Interativo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Matheus Sant Ana | Back-end C#/.NET, AWS & Observabilidade",
    description:
      "Engenharia Back-end em escala, observabilidade ELK/Grafana, projetos autorais e Roadmap 2027 em IA.",
    images: ["/assets/images/og-cover.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: PROFILE.fullName,
        alternateName: PROFILE.shortName,
        jobTitle: "Analista de Sistemas I | Desenvolvedor Back-end C#/.NET",
        url: siteUrl,
        email: `mailto:${PROFILE.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "São Paulo",
          addressRegion: "SP",
          addressCountry: "BR",
        },
        worksFor: {
          "@type": "Organization",
          name: "Ger7 Soluções",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Universidade São Judas Tadeu",
        },
        sameAs: [PROFILE.linkedinUrl, PROFILE.githubUrl, PROFILE.credlyUrl],
        knowsAbout: [
          "C#",
          ".NET",
          "ASP.NET Core",
          "Elasticsearch",
          "ELK Stack",
          "RabbitMQ",
          "AWS",
          "Docker",
          "Grafana",
          "Observabilidade",
          "Next.js",
        ],
      },
      {
        "@type": "WebSite",
        name: "Matheus Sant Ana — Portfólio",
        url: siteUrl,
        inLanguage: "pt-BR",
      },
    ],
  };

  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="font-sans bg-obsidian text-zinc-100 selection:bg-electric/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <CleanHashScroll />
        {gaId && <CookieConsent gaId={gaId} />}
      </body>
    </html>
  );
}
