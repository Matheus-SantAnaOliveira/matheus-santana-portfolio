/**
 * English overlay for the portfolio content. Only TEXT lives here: ids, URLs, images, dates and numbers come from
 * `portfolio.ts` (single source of truth). `getContent("en")` in `content.ts` merges these overlays by id.
 * When you add an item in portfolio.ts, add its translation here too (TypeScript flags missing ids).
 */
import {
  BACHARELADO_CONCLUIDO,
  type CertificationItem,
  type EngineeringProject,
  type LiveProduct,
  type MetricItem,
  type SkillPillar,
  type TimelineMilestone,
} from "./portfolio";

type Over<T> = Partial<T>;

export const PROFILE_EN = {
  headline: "Back-end, Cloud & Observability Engineer — and Web Product Builder",
  roleBadge: "Systems Analyst I @ Ger7 Soluções · São Paulo, Brazil",
  subheadline:
    "I build high-scale C#/.NET systems that process tens of thousands of events a day, run large Elasticsearch clusters in production and take SaaS products from zero to launch.",
  location: "São Paulo, SP — Brazil",
  whatsappUrl: "https://wa.me/5511979916379?text=Hi%20Matheus%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20talk!",
};

export const METRICS_EN: Pick<MetricItem, "label" | "sublabel">[] = [
  { label: "Documents Indexed", sublabel: "Elasticsearch cluster run in production" },
  { label: "Data Monitored", sublabel: "End-to-end observability with ELK + Grafana" },
  { label: "Migrated to AWS", sublabel: "On-premise to cloud transition with validation" },
  { label: "Network Traffic", sublabel: "Critical update service under my responsibility" },
  { label: "Credentials Earned", sublabel: "AWS, Elastic, Cisco and .NET Observability" },
];

export const ENGINEERING_EN: Record<string, Over<EngineeringProject>> = {
  "f1-telemetry": {
    title: "F1 Telemetry & Race Analysis (v1 → v2)",
    subtitle: "From UDP + Kibana + voice commands to RaceCtrl: Pit Wall, replay and career mode on SQLite",
    period: "Jan/2026 (v1) → Aug/2026 (v2)",
    summary:
      "A two-generation telemetry system I built on top of EA's official UDP specification. v1 (F1 25) had a .NET 8 worker that parsed the UDP packets and indexed them into Elasticsearch, Kibana dashboards for the second screen and an offline voice worker (Vosk) to switch panels without Alt+Tab. v2 (F1 26) became RaceCtrl: a .NET 8 API with SQLite in WAL mode, the 17 official packets of the 2026 Season Pack validated by size and a React + TypeScript front end designed to stay open for the whole race.",
    highlights: [
      "Pit Wall with priority instructions, virtual pit (loss calibrated between 18 and 32 s, adjusted for SC/VSC) and automatic detection of battles within 3 s",
      "H2H comparison of laps synced by distance, mini-sectors and an analysis cursor shared across all charts",
      "Decoupled UDP intake: queue + batched writes to SQLite (WAL) so capture is never blocked",
      "Replay, 2025/2026 career mode and cold archiving to .jsonl.gz with automatic restore",
    ],
    links: [
      { label: "Video Part 1 — F1 25 (Jan 5, 2026)", url: "https://www.linkedin.com/feed/update/urn:li:activity:7414116567405481984/" },
      { label: "Video Part 2 — F1 26 (Aug 21, 2026)", url: "https://www.linkedin.com/feed/update/urn:li:activity:7496689653979250688/" },
    ],
    imageAlt: "RaceCtrl H2H screen comparing overlaid laps at Interlagos, with per-section dominance",
  },
  "mecatron-app": {
    title: "MecatronApp — Hex Comparator & Editor (.bin)",
    subtitle: "Byte-by-byte conflict resolution for embedded-system binary files",
    summary:
      "A desktop tool in C# / .NET 8 (WinForms + Krypton Toolkit) that compares several reference .bin files against faulty ones across every row and column of the hex dump. A bank of known-good files and a per-byte consensus analysis turn dozens of manual comparisons into seconds of diagnosis.",
    highlights: [
      "Automatic conflict classification: Different (confirmed error) vs. Ambiguous (good files disagree)",
      "Automatic fix with type filter, preview of offset/current value/correct value and 1-click export",
      "Manual fix in a built-in hex editor with offset highlighting and visual tracking (pending, edited, applied)",
      "Reference file bank, direct comparison, direct replacement and byte monitor",
    ],
    links: [{ label: "Talk about the project", url: "#contato" }],
  },
  "chatbot-elasticsearch": {
    title: "NLQ Chatbot for Querying Elasticsearch",
    subtitle: "Conversational access to large operational datasets without knowing the DSL or Kibana",
    badge: "Applied AI & Observability",
    summary:
      "A solution that interprets natural-language questions, automatically identifies the relevant Elasticsearch indices and fields and returns clear, human answers — cutting friction and response time for business and operations teams.",
    highlights: [
      "Translates natural-language questions into structured Elasticsearch queries",
      "Automatically identifies the relevant fields in the indexed data",
      "Human-friendly answers for users without a technical background",
      "Directly speeds up operational analysis of distributed data",
    ],
    links: [{ label: "Try KQL queries in the Lab", url: "/lab#kql" }],
  },
};

export const PRODUCTS_EN: Record<string, Over<LiveProduct>> = {
  "convite-facil": {
    tagline: "One link. The whole party inside it.",
    description:
      "A complete SaaS for creating interactive invitations in 2 minutes, with no subscription. It combines 6 original themes (Princesses, Sweet 15, Kids, Wedding, Baby Shower and Barbecue) with a Special Edition of 6 Playable Invitations where guests play a game to unlock the invite.",
    features: [
      "Online RSVP, map, playlist/Jukebox, QR Code at the door and a gift list paid via Pix straight to the host's account",
      "6 illustrated themes with their own typography, animations and colors + a real phone preview",
      "6 playable mini-games: Penalty Shootout, 8-Bit Platformer, Photo Memory, Balloons, Retro Race and Gender Reveal",
    ],
    payment: {
      label: "Integrated Payment Gateway",
      detail: "One-time Pix payment with automated checkout — no monthly fee, no subscription",
    },
  },
  delalume: {
    tagline: "The detail that transforms the whole table.",
    description:
      "A handcrafted, made-to-order showcase and catalog of napkin rings in exclusive weaves and finishes, with clear editorial art direction and a buying journey built for consultative conversion.",
    features: [
      "Interactive 'Build your kit' flow and a catalog organized by table setting",
      "Approval before finishing, with real photos of the produced pieces",
      "Shipping quote by ZIP code and assisted confirmation straight on WhatsApp",
    ],
    stack: ["React / Web", "Tailwind CSS", "Firebase Hosting", "Editorial UX"],
  },
  moldevo3d: {
    tagline: "Ideas that leave the screen.",
    description:
      "An online 3D printing and made-to-order modeling studio in São Paulo, shipping all over Brazil. Customers describe the idea and choose to receive the 3D file, the printed part or both — or send their own STL, 3MF, OBJ or STEP file to be printed in PLA, PETG, ABS or resin.",
    features: [
      "Three order types: art + product, product only (customer's file) or 3D art only",
      "4-step guided brief with a draft auto-saved on the device and submission via WhatsApp",
      "Catalog of real projects, quick materials guide (PLA, PETG, resin, painting) and approval before finishing",
    ],
    stack: ["Web App", "Firebase Hosting", "Multi-step Brief", "Performance & SEO"],
    payment: {
      label: "Integrated Payment Gateway",
      detail: "Secure Pix or card payment link generated after the quote is approved",
    },
  },
  "mecatron-ea": {
    tagline: "Diagnosis and repair of automotive modules — plus a complete Work Order and Inventory system.",
    description:
      "A complete platform in production for automotive electronics (ECU, ABS, BSI/BCM, Airbag and instrument clusters). It combines a high-conversion institutional website with a Work Order and Inventory management system, before/after-repair photo records on each order, online approval by the customer and documented warranty.",
    features: [
      "Complete Work Order (OS) Control and Inventory Management system",
      "Customers track their order online with before/after bench-repair photos",
      "Digital quote approval, documented warranty and direct WhatsApp integration",
    ],
    stack: ["Next.js / Web", "Work Orders & Inventory", "Firebase Hosting", "Real-time Database"],
  },
};

export const TIMELINE_EN: Record<string, Over<TimelineMilestone>> = {
  "sao-sabas": {
    period: "Jan/2020 – Dec/2022",
    title: "Foundation in Business Administration and Marketing",
    organization: "Colégio São Sabas — Vocational High School",
    tag: "High School · Technical Course",
    description:
      "Business and marketing training that today supports my product mindset when building my own SaaS and aligning engineering with real company goals.",
  },
  "usjt-ads": {
    period: "Jan/2023 – Aug/2025",
    title: "Associate Degree in Systems Analysis and Development",
    organization: "Universidade São Judas Tadeu (USJT) — Completed",
    description: "Solid grounding in software engineering, data structures, databases and back-end development.",
  },
  "ger7-estagio": {
    period: "Mar/2024 – Apr/2025",
    title: "IT Intern — First Observability PoCs",
    organization: "Ger7 Soluções · São Paulo, Brazil",
    description: "Entry into the corporate data and delivery-automation ecosystem.",
    bullets: [
      "Message-monitoring PoCs and a SQL Server → Elasticsearch pipeline with validation dashboards.",
      "Standardized installers with Inno Setup and build/packaging automation in Jenkins.",
    ],
  },
  "ger7-assistente": {
    period: "Apr/2025 – Nov/2025",
    title: "Software Development Assistant",
    organization: "Ger7 Soluções · São Paulo, Brazil",
    description: "The jump to cloud, Linux containers and critical observability operations.",
    bullets: [
      "Migrated the on-premise Elasticsearch cluster to AWS, transferring and validating 400+ GB of data.",
      "Deployed .NET services, Elasticsearch and Grafana in Docker containers on Linux in AWS, reducing costs.",
      "RBAC (roles and permissions) in the Elastic Stack and observability for field devices.",
    ],
  },
  "usjt-cc": {
    period: "Aug/2025 – Dec/2026",
    title: "Bachelor's in Computer Science",
    organization: `Universidade São Judas Tadeu (USJT) — ${BACHARELADO_CONCLUIDO ? "Completed" : "Finishing"}`,
    description:
      "Deeper theory and practice in systems architecture, theory of computation, compilers and distributed computing.",
  },
  "ger7-analista-avalia": {
    period: "Nov/2025 – Present",
    title: "Systems Analyst I + Avalia 2025 Highlight Award",
    organization: "Ger7 Soluções · Platforms Award",
    description:
      "Promoted to Systems Analyst I and recognized with the Avalia 2025 Highlight trophy in the Platforms area after two and a half years of accelerated growth.",
    bullets: [
      "C#/.NET + RabbitMQ systems processing tens of thousands of messages a day into Elasticsearch.",
      "Running a large Elasticsearch cluster and a critical high-traffic service.",
      "Adopted Elastic Agent, Fleet Server, Logstash pipelines and automated Grafana alerts via webhooks.",
    ],
  },
  "f1-v1": {
    period: "Jan 5, 2026",
    title: "F1 Telemetry v1 (F1 25) — Real Time & Voice",
    organization: "Personal Engineering Project · Video Part 1",
    description:
      "The first version of the F1 telemetry system: a UDP worker in C#/.NET 8 following EA's official spec, indexing into Elasticsearch, Kibana dashboards for the second screen and offline voice commands with Vosk — no Alt+Tab during the race.",
    link: { label: "Watch Part 1 on LinkedIn", url: "https://www.linkedin.com/feed/update/urn:li:activity:7414116567405481984/" },
  },
  "elastic-2026": {
    title: "Elastic Credentials: Technical Support & Kibana",
    description: "Official validation of my daily work with the Elastic Stack in production.",
    bullets: [
      "Jun 4, 2026: Elastic Enabled Technical Support Contact badge.",
      "Data Analysis with Kibana, Index Lifecycle Management (ILM) and Enriching Data.",
    ],
  },
  "f1-v2": {
    period: "Aug 21, 2026",
    title: "F1 Telemetry v2 (F1 26) — RaceCtrl",
    organization: "Personal Engineering Project · Video Part 2",
    description:
      "Seven months later the architecture was rebuilt: a .NET 8 API + SQLite (WAL) instead of Elasticsearch, the 17 UDP packets of the 2026 Season Pack and a React + TypeScript front end with Pit Wall, distance-synced lap comparison, replay and pit-stop projection.",
    link: { label: "Watch Part 2 on LinkedIn", url: "https://www.linkedin.com/feed/update/urn:li:activity:7496689653979250688/" },
  },
  "cloud-sprint-2026": {
    period: "Aug/2026 – Oct/2026",
    title: "Cloud, Data & .NET Observability Sprint",
    organization: "AWS · Cisco · Udemy · Personal Projects",
    description: "An acceleration semester combining cloud and data credentials with the evolution of my personal projects.",
    bullets: [
      "Aug/2026: Microservices Observability, Resilience & Monitoring on .NET (Serilog, Elastic Stack, OpenTelemetry, Zipkin).",
      "Sep/2026: AWS Cloud Quest (Cloud Practitioner, Solutions Architect, Serverless Developer) + Cisco Data Analytics Essentials.",
      "Oct/2026: AWS Knowledge: Serverless and AWS Serverless Demonstrated (Microcredential).",
      "In parallel: MecatronApp, a byte-by-byte hex comparator and editor for .bin files in C#/WinForms.",
    ],
  },
  "usjt-cc-conclusao": {
    period: "Dec/2026",
    title: BACHARELADO_CONCLUIDO ? "Bachelor's in Computer Science — Completed" : "Finish line — Bachelor's in Computer Science",
    description: BACHARELADO_CONCLUIDO
      ? "Second technology degree completed, closing the formal foundation in compilers, software architecture and distributed systems (after the Systems Analysis degree in 2025)."
      : "The home stretch of my second technology degree, closing the formal foundation in compilers, software architecture and distributed systems (after the Systems Analysis degree in 2025).",
    progress: BACHARELADO_CONCLUIDO
      ? { value: 100, caption: "BACHELOR'S COMPLETED · 100%" }
      : { value: 99, caption: "BACHELOR'S PROGRESS · 99% (ALMOST THERE)" },
  },
  "roadmap-2027": {
    period: "Jan/2027 – Dec/2027",
    title: "2027 Roadmap — AI Postgraduate & Official Certifications",
    organization: "Next Chapter",
    description:
      "A structured plan to combine my distributed back-end and observability foundation with applied Artificial Intelligence and globally recognized certifications.",
    bullets: [
      "Jan/2027 → Dec/2027: Take and complete a Postgraduate Degree in Artificial Intelligence.",
      "Official AWS Certified Cloud Practitioner certification.",
      "Official Elastic certification.",
    ],
  },
};

export const CERTIFICATIONS_EN: Record<string, Over<CertificationItem>> = {
  "aws-serverless-demo": { date: "Oct/2026 (Exp: Oct/2027)", details: "Hands-on validation of Serverless architecture and development on AWS." },
  "aws-knowledge-serverless": { date: "Oct 2, 2026" },
  "aws-quest-serverless": { date: "Sep 23, 2026" },
  "aws-quest-sa": { date: "Sep 13, 2026" },
  "aws-quest-cp": { date: "Sep/2026" },
  "elastic-support-contact": { date: "Jun 4, 2026", details: "Verified technical contact qualified to work with Elastic Stack best practices." },
  "elastic-kibana": { date: "Jun/2026" },
  "elastic-ilm-enrich": {},
  "cisco-data": { date: "Sep 21, 2026" },
  "udemy-dotnet-obs": { date: "Aug/2026" },
  "dotnet-ef-compilers": { title: ".NET Entity Framework Core & Theory of Computation and Compilers", issuer: "Technical & Academic Training" },
  "meta-2027-pos-ia": {
    title: "Postgraduate Degree in Artificial Intelligence",
    issuer: "2027 Roadmap · Starts Jan/2027 – Ends Dec/2027",
    details: "Formal deep dive into applied AI, language models and intelligent systems.",
  },
  "meta-2027-aws-cp": { issuer: "Amazon Web Services — Official Certification", date: "2027 Goal" },
  "meta-2027-elastic": { title: "Official Elastic Certification", issuer: "Elastic — Official Certification Track", date: "2027 Goal" },
};

export const SKILLS_EN: Record<string, Over<SkillPillar> & { itemLabels?: Record<string, string> }> = {
  "backend-messaging": {
    focus: "Daily production",
    title: "Back-end & Messaging",
    subtitle: "Resilient APIs, critical services and asynchronous processing",
    itemLabels: { "APIs REST": "REST APIs" },
    proof: "→ .NET + RabbitMQ workers · tens of thousands of msgs/day",
  },
  "observability-data": {
    focus: "Scale & Operations",
    title: "Observability & Data",
    subtitle: "Billion-document clusters and incident response",
    itemLabels: { "Alertas & Webhooks": "Alerts & Webhooks" },
    proof: "→ 5B+ doc cluster · ~1.5 TB under ILM hot→warm→cold",
  },
  "cloud-devops": {
    focus: "Infra & Deploy",
    title: "Cloud, Containers & Automation",
    subtitle: "Lean infrastructure, Linux containers and reliable CI/CD",
    proof: "→ Elasticsearch on-premise → AWS on Docker/Linux containers",
  },
  "product-ai": {
    focus: "Products & AI",
    title: "Web Products, Low-Level & AI",
    subtitle: "From byte-level engineering to launching interactive SaaS",
    itemLabels: {
      "Gateways de Pagamento (Pix)": "Payment Gateways (Pix)",
      "Sistemas de OS & Estoque": "Work Order & Inventory Systems",
      "Chatbot NLQ sobre Elasticsearch": "NLQ Chatbot over Elasticsearch",
      "Vosk (Reconhecimento de Voz)": "Vosk (Speech Recognition)",
    },
    proof: "→ 4 web products live · Pix, Work Orders & Inventory, mini-games",
  },
};
