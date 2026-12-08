import type { Metadata } from "next";
import { DynamicIslandNav } from "@/components/sections/DynamicIslandNav";
import { LabClient } from "@/components/lab/LabClient";

export const metadata: Metadata = {
  title: "Lab Interativo de Engenharia | Matheus Sant Ana",
  description:
    "7 desafios rápidos no navegador: C#/.NET, Python e TypeScript, um mini-Kibana com consultas KQL ao vivo, SQL, caça a gargalo num trace do OpenTelemetry e um simulador de filas com Retry e DLQ.",
  alternates: { canonical: "/lab" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/lab",
    title: "Lab Interativo de Engenharia — Matheus Sant Ana",
    description: "Desafios de código, mini-Kibana com KQL, SQL, traces do OpenTelemetry e simulador de mensageria com Retry e DLQ.",
    siteName: "Matheus Sant Ana — Portfólio",
    images: [{ url: "/assets/images/og-lab.png", width: 1200, height: 630, alt: "Lab Interativo de Engenharia — 7 desafios no navegador" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lab Interativo de Engenharia — Matheus Sant Ana",
    description: "Código, KQL, SQL, traces e filas com Retry/DLQ — 7 desafios rápidos no navegador.",
    images: ["/assets/images/og-lab.png"],
  },
};

export default function LabPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-obsidian text-zinc-100">
      <DynamicIslandNav variant="lab" />
      <LabClient />
    </div>
  );
}
