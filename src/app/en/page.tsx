import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";

const title = "Matheus Sant Ana | Back-end C#/.NET, Cloud & Observability Engineer";
const description =
  "Interactive portfolio of Matheus Sant Ana Oliveira — Systems Analyst I at Ger7 Soluções (São Paulo, Brazil), working with C#/.NET, RabbitMQ, Elasticsearch, AWS and building SaaS products.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/en", languages: { "pt-BR": "/", en: "/en", "x-default": "/" } },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["pt_BR"],
    url: "/en",
    title: "Matheus Sant Ana | Back-end, Cloud & Observability Engineer",
    description:
      "C#/.NET back end, observability with the Elastic Stack, AWS migration, real-time projects (F1 Telemetry, MecatronApp) and SaaS products in production.",
    siteName: "Matheus Sant Ana — Portfolio",
    images: [{ url: "/assets/images/og-cover.png", width: 1200, height: 630, alt: "Matheus Sant Ana — Interactive Portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: "Back-end engineering at scale, ELK/Grafana observability, personal projects and a 2027 AI roadmap.",
    images: ["/assets/images/og-cover.png"],
  },
};

export default function Page() {
  return <HomePage locale="en" />;
}
