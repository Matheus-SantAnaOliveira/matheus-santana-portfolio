export interface MetricItem {
  value: number;
  prefix?: string;
  suffix: string;
  decimals?: number;
  label: string;
  sublabel: string;
}

export interface EngineeringProject {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  period: string;
  summary: string;
  highlights: string[];
  stack: string[];
  localPath?: string;
  links: { label: string; url: string }[];
  /** Print real do projeto. Quando ausente, o componente desenha uma arte técnica genérica (`visual`). */
  image?: string;
  imageAlt?: string;
  visual: "screenshot" | "hex-diff" | "nlq-flow";
  accent: "electric" | "gold";
}

export interface LiveProduct {
  id: string;
  name: string;
  domain: string;
  url: string;
  tagline: string;
  description: string;
  features: string[];
  stack: string[];
  desktopScreenshot: string;
  mobileScreenshot: string;
  /** Print longo (1440px de largura) para rolar dentro do navegador do portfólio. */
  fullScreenshot: string;
  /** Integração real com gateway de pagamento no produto em produção (este portfólio NÃO tem checkout). */
  payment?: { label: string; detail: string };
}

export interface TimelineMilestone {
  id: string;
  period: string;
  yearTag: string;
  title: string;
  organization: string;
  category: "ensino-medio" | "carreira" | "formacao" | "projeto" | "certificacao" | "roadmap-2027";
  /** Etiqueta curta exibida no card (ex.: "Ensino Médio · Curso Técnico"). */
  tag?: string;
  description: string;
  bullets?: string[];
  link?: { label: string; url: string };
  /** Marca o item como um dos vídeos da evolução da F1 (exibe selo de vídeo). */
  video?: boolean;
  /** Barra de progresso animada exibida no card (ex.: conclusão do bacharelado). */
  progress?: { value: number; caption: string };
  highlightGold?: boolean;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  category: "aws" | "elastic" | "dados-dotnet" | "roadmap-2027";
  date: string;
  status: "conquistada" | "meta-2027";
  /** Emissor visual: define a cor do brilho e o emblema vetorial de fallback. */
  provider: "aws" | "elastic" | "cisco" | "dotnet" | "academic" | "roadmap";
  credentialUrl?: string;
  /** Imagem oficial da badge (baixada por scripts/download-badges.mjs). */
  badgeImage?: string;
  details?: string;
}

/** Marca/ícone SVG exibido ao lado de uma competência (ver src/components/ui/TechIcons.tsx). */
export type TechBrand =
  | "dotnet"
  | "rabbitmq"
  | "elastic"
  | "grafana"
  | "aws"
  | "docker"
  | "react"
  | "nextjs"
  | "python"
  | "firebase"
  | "supabase"
  | "typescript"
  | "sql"
  | "opentelemetry";

export interface SkillItem {
  label: string;
  brand?: TechBrand;
}

export interface SkillPillar {
  id: string;
  /** Categoria numérica exibida no cabeçalho do card ("01" a "04"). */
  index: string;
  /** Badge discreto de foco da frente. */
  focus: string;
  title: string;
  subtitle: string;
  items: SkillItem[];
  /** Exemplo curto de entrega real, exibido em monospace no rodapé do card. */
  proof: string;
}

export const PROFILE = {
  fullName: "Matheus Sant Ana Oliveira",
  shortName: "Matheus Sant Ana",
  headline: "Engenheiro Back-end, Cloud & Observabilidade — e Builder de Produtos Web",
  roleBadge: "Analista de Sistemas I @ Ger7 Soluções · São Paulo, SP",
  subheadline:
    "Construo sistemas C#/.NET de alta escala que processam dezenas de milhares de eventos diários, sustento clusters Elasticsearch de grande porte e tiro produtos SaaS do zero até a produção.",
  location: "São Paulo, SP — Brasil",
  email: "matheussantana3105@gmail.com",
  phoneDisplay: "(11) 97991-6379",
  whatsappUrl: "https://wa.me/5511979916379?text=Ol%C3%A1%20Matheus%2C%20vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar!",
  linkedinUrl: "https://www.linkedin.com/in/matheus-sant-ana/",
  githubUrl: "https://github.com/Matheus-SantAnaOliveira",
  credlyUrl: "https://www.credly.com/users/matheus-sant-ana.cb91836a/badges/credly",
  elasticBadgeUrl:
    "https://learn.elastic.co/share/gamification/badges/external/caa52565-fcc5-4eeb-8908-6b98946ca95f?lang=en",
  cvPath: "/assets/cv/Curriculo-Matheus-Sant-Ana.pdf",
  awardImage: "/assets/images/avalia-2025.webp",
  /** Coloque a foto em public/assets/images/avatar-matheus.jpg e troque null pelo caminho "/assets/images/avatar-matheus.jpg". */
  avatarImage: null as string | null,
};

export const METRICS: MetricItem[] = [
  {
    value: 5,
    suffix: "B+",
    label: "Documentos Indexados",
    sublabel: "Cluster Elasticsearch mantido em produção",
  },
  {
    value: 1.5,
    decimals: 1,
    suffix: " TB",
    label: "Dados Monitorados",
    sublabel: "Observabilidade ponta a ponta com ELK + Grafana",
  },
  {
    value: 400,
    prefix: "+",
    suffix: " GB",
    label: "Migrados para AWS",
    sublabel: "Transição on-premise para nuvem com validação",
  },
  {
    value: 1,
    prefix: "~",
    suffix: " TB/mês",
    label: "Tráfego de Rede",
    sublabel: "Serviço crítico de atualização sob responsabilidade",
  },
  {
    value: 10,
    suffix: "",
    label: "Credenciais Conquistadas",
    sublabel: "AWS, Elastic, Cisco e Observabilidade .NET",
  },
];

export const TECH_LOGOS: string[] = [
  "C# / .NET 8",
  "ASP.NET Core",
  "Elasticsearch",
  "Kibana",
  "Logstash",
  "RabbitMQ",
  "AWS Cloud",
  "Amazon SQS & SNS",
  "Docker",
  "Grafana",
  "OpenTelemetry",
  "Next.js & React",
  "TypeScript",
  "Firebase",
  "Supabase",
  "SQL Server",
  "Python",
  "Jenkins",
];

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    id: "f1-telemetry",
    title: "Telemetria & Análise de Corridas F1 (v1 → v2)",
    subtitle: "De UDP + Kibana + comandos de voz para o RaceCtrl: Pit Wall, replay e modo carreira sobre SQLite",
    badge: "Real-Time Engineering",
    period: "Jan/2026 (v1) → Ago/2026 (v2)",
    summary:
      "Sistema autoral de telemetria em duas gerações, construído sobre a especificação UDP oficial da EA. A v1 (F1 25) tinha um worker .NET 8 que interpretava os pacotes UDP e indexava no Elasticsearch, dashboards Kibana para a segunda tela e um worker de voz offline (Vosk) para trocar de painel sem Alt+Tab. A v2 (F1 26) virou o RaceCtrl: API .NET 8 com SQLite em modo WAL, os 17 pacotes oficiais do Season Pack 2026 validados por tamanho e um front-end React + TypeScript feito para ficar aberto a corrida inteira.",
    highlights: [
      "Pit Wall com instrução prioritária, pit virtual (perda calibrada entre 18 e 32 s, ajustada para SC/VSC) e detecção automática de duelos a até 3 s",
      "Comparação H2H de voltas sincronizadas por distância, microssetores e ponto de análise em todos os gráficos",
      "Recepção UDP desacoplada: fila + gravação em lotes no SQLite (WAL) para nunca bloquear a captura",
      "Replay, modo carreira 2025/2026 e arquivamento frio em .jsonl.gz com restauração automática",
    ],
    stack: ["C# / .NET 8", "ASP.NET Core", "UDP Sockets", "SQLite (WAL)", "React", "TypeScript", "Vite", "Elasticsearch", "Kibana", "Vosk"],
    localPath: "E:\\F1 - Programa",
    links: [
      {
        label: "Vídeo Parte 1 — F1 25 (05/01/2026)",
        url: "https://www.linkedin.com/feed/update/urn:li:activity:7414116567405481984/",
      },
      {
        label: "Vídeo Parte 2 — F1 26 (21/08/2026)",
        url: "https://www.linkedin.com/feed/update/urn:li:activity:7496689653979250688/",
      },
    ],
    image: "/assets/projects/f1-telemetry-desktop.webp",
    imageAlt: "Tela H2H do RaceCtrl comparando voltas sobrepostas no Autódromo José Carlos Pace, com domínio por trecho",
    visual: "screenshot",
    accent: "electric",
  },
  {
    id: "mecatron-app",
    title: "MecatronApp — Comparador & Editor Hexadecimal (.bin)",
    subtitle: "Resolução de conflitos byte a byte para arquivos binários de sistemas embarcados",
    badge: "Low-Level & Reverse Engineering",
    period: "2026",
    summary:
      "Ferramenta desktop em C# / .NET 8 (WinForms + Krypton Toolkit) que compara vários arquivos .bin de referência contra arquivos defeituosos em todas as linhas e colunas do hexadecimal. Um banco de arquivos bons e uma análise de consenso por byte transformam dezenas de comparações manuais em segundos de diagnóstico.",
    highlights: [
      "Classificação automática de conflitos: Diferente (erro confirmado) vs. Ambíguo (divergência entre arquivos bons)",
      "Correção Automática com filtro por tipo, prévia de offset/valor atual/valor correto e exportação em 1 clique",
      "Correção Manual em editor hexadecimal integrado com destaque de offsets e rastreio visual (pendente, editado, aplicado)",
      "Banco de arquivos de referência, comparação direta, substituição direta e monitor de bytes",
    ],
    stack: ["C#", ".NET 8", "WinForms", "Krypton Toolkit", "Hex Editor", "Binary Diff (.bin)"],
    localPath: "E:\\Mecatron\\MecatronApp",
    // sem vídeo público ainda: em vez de mandar para o perfil genérico, convida para conversar sobre o projeto
    links: [{ label: "Conversar sobre o projeto", url: "#contato" }],
    visual: "hex-diff",
    accent: "electric",
  },
  {
    id: "chatbot-elasticsearch",
    title: "Chatbot NLQ para Consulta ao Elasticsearch",
    subtitle: "Acesso conversacional a grandes bases operacionais sem exigir conhecimento de DSL ou Kibana",
    badge: "IA Aplicada & Observabilidade",
    period: "2025 – 2026",
    summary:
      "Solução que interpreta perguntas em linguagem natural, identifica automaticamente os índices e campos relevantes no Elasticsearch e devolve respostas claras e humanizadas — reduzindo o atrito e o tempo de resposta para áreas de negócio e operação.",
    highlights: [
      "Tradução de perguntas em linguagem natural para consultas estruturadas no Elasticsearch",
      "Identificação automática de campos relevantes na base indexada",
      "Respostas humanizadas voltadas a usuários sem background técnico",
      "Aceleração direta na análise operacional de dados distribuídos",
    ],
    stack: ["Elasticsearch", "C# / .NET", "Python", "NLP / LLM", "APIs REST"],
    links: [{ label: "Testar consultas KQL no Lab", url: "/lab#kql" }],
    visual: "nlq-flow",
    accent: "electric",
  },
];

export const LIVE_PRODUCTS: LiveProduct[] = [
  {
    id: "convite-facil",
    name: "Convite Fácil",
    domain: "convitefacilapp.com.br",
    url: "https://convitefacilapp.com.br/",
    tagline: "Um link. A festa inteira dentro dele.",
    description:
      "SaaS completo para criação de convites interativos em 2 minutos, sem mensalidade. Combina 6 temas autorais (Princesas, 15 Anos, Infantil, Casamento, Chá de Bebê e Churrasco) com uma Edição Especial de 6 Convites Jogáveis onde o convidado joga para desbloquear o convite.",
    features: [
      "RSVP online, mapa, playlist/Jukebox, QR Code na portaria e lista de presentes via Pix direto na conta",
      "6 temas ilustrados com tipografia, animações e cores próprias + prévia real no celular",
      "6 mini-games jogáveis: Disputa de Pênaltis, Plataforma 8-Bit, Memória com Fotos, Balões, Corrida Retrô e Chá Revelação",
    ],
    stack: ["Next.js / Web", "Supabase", "AWS Lambda", "Firebase", "Canvas / Mini-Games"],
    desktopScreenshot: "/assets/projects/convitefacil-desktop.webp",
    mobileScreenshot: "/assets/projects/convitefacil-mobile.webp",
    fullScreenshot: "/assets/projects/convitefacil-full.webp",
    payment: {
      label: "Gateway de Pagamento Integrado",
      detail: "Pagamento único via Pix com checkout automatizado — sem mensalidade, sem assinatura",
    },
  },
  {
    id: "delalume",
    name: "DelaLume",
    domain: "delalume.web.app",
    url: "https://delalume.web.app/",
    tagline: "O detalhe que transforma toda a mesa.",
    description:
      "Vitrine e catálogo artesanal sob encomenda para porta-guardanapos em tramas e acabamentos exclusivos, com direção de arte editorial clara e jornada de compra focada em conversão consultiva.",
    features: [
      "Fluxo interativo 'Monte seu kit' e catálogo organizado por composição de mesa",
      "Aprovação antes de finalizar com foto real das peças produzidas",
      "Cálculo de frete por CEP e confirmação assistida diretamente no WhatsApp",
    ],
    stack: ["React / Web", "Tailwind CSS", "Firebase Hosting", "UX Editorial"],
    desktopScreenshot: "/assets/projects/delalume-desktop.webp",
    mobileScreenshot: "/assets/projects/delalume-mobile.webp",
    fullScreenshot: "/assets/projects/delalume-full.webp",
  },
  {
    id: "moldevo3d",
    name: "Moldevo 3D",
    domain: "moldevo3d.web.app",
    url: "https://moldevo3d.web.app/",
    tagline: "Ideias que saem da tela.",
    description:
      "Estúdio online de impressão 3D e modelagem sob encomenda em São Paulo, com entrega para todo o Brasil. O cliente conta a ideia e escolhe receber o arquivo 3D, a peça impressa ou os dois — ou envia o próprio arquivo STL, 3MF, OBJ ou STEP para impressão em PLA, PETG, ABS ou resina.",
    features: [
      "Três formatos de pedido: arte + produto, só o produto (arquivo do cliente) ou só a arte 3D",
      "Briefing guiado em 4 etapas com rascunho salvo automaticamente no dispositivo e envio pelo WhatsApp",
      "Catálogo de projetos reais, guia rápido de materiais (PLA, PETG, resina, pintura) e aprovação antes de finalizar",
    ],
    stack: ["Web App", "Firebase Hosting", "Briefing Multi-etapas", "Performance & SEO"],
    desktopScreenshot: "/assets/projects/moldevo3d-desktop.webp",
    mobileScreenshot: "/assets/projects/moldevo3d-mobile.webp",
    fullScreenshot: "/assets/projects/moldevo3d-full.webp",
    payment: {
      label: "Gateway de Pagamento Integrado",
      detail: "Link seguro de pagamento via Pix ou cartão gerado após a aprovação do orçamento",
    },
  },
  {
    id: "mecatron-ea",
    name: "Mecatron EA",
    domain: "mecatronea.web.app",
    url: "https://mecatronea.web.app/",
    tagline: "Diagnóstico, reparo de módulos automotivos e sistema completo de Controle de OS e Estoque.",
    description:
      "Plataforma completa em produção para eletrônica automotiva (ECU, ABS, BSI/BCM, Airbag e painéis). Une site institucional de alta conversão com sistema de gestão de Ordens de Serviço e Controle de Estoque, registro fotográfico pré e pós-reparo na OS, aprovação online pelo cliente e garantia documentada.",
    features: [
      "Sistema completo de Controle de Ordens de Serviço (OS) e Gestão de Estoque",
      "Acompanhamento online da OS pelo cliente com fotos pré e pós-reparo em bancada",
      "Aprovação digital de orçamento, garantia documentada e integração direta com WhatsApp",
    ],
    stack: ["Next.js / Web", "Controle de OS & Estoque", "Firebase Hosting", "Banco em Tempo Real"],
    desktopScreenshot: "/assets/projects/mecatronea-desktop.webp",
    mobileScreenshot: "/assets/projects/mecatronea-mobile.webp",
    fullScreenshot: "/assets/projects/mecatronea-full.webp",
  },
];

/**
 * Troque para `true` quando sair o resultado final do Bacharelado (previsto para jan/2027).
 * Isso atualiza o marco Dez/2026 (barra em 100% + destaque dourado) e o card da graduação.
 * Lembre de atualizar também a linha do Bacharelado em public/llms.txt.
 */
export const BACHARELADO_CONCLUIDO = false;

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: "sao-sabas",
    period: "Jan/2020 – Dez/2022",
    yearTag: "2020",
    title: "Base em Administração, Negócios e Marketing",
    organization: "Colégio São Sabas — Ensino Médio Profissionalizante",
    category: "ensino-medio",
    tag: "Ensino Médio · Curso Técnico",
    description:
      "Formação voltada a negócios e marketing que hoje sustenta minha visão de produto ao construir SaaS próprios e alinhar engenharia técnica a metas reais da empresa.",
  },
  {
    id: "usjt-ads",
    period: "Jan/2023 – Ago/2025",
    yearTag: "2023",
    title: "Graduação em Análise e Desenvolvimento de Sistemas",
    organization: "Universidade São Judas Tadeu (USJT) — Concluído",
    category: "formacao",
    description:
      "Base sólida em engenharia de software, estruturas de dados, banco de dados e desenvolvimento back-end.",
  },
  {
    id: "ger7-estagio",
    period: "Mar/2024 – Abr/2025",
    yearTag: "2024",
    title: "Estagiário de TI — Primeiras PoCs de Observabilidade",
    organization: "Ger7 Soluções · São Paulo/SP",
    category: "carreira",
    description:
      "Entrada no ecossistema corporativo de dados e automação de entregas.",
    bullets: [
      "PoCs de monitoramento de mensagens e pipeline SQL Server → Elasticsearch com dashboards de validação.",
      "Criação de instaladores padronizados com Inno Setup e automação de build/empacotamento no Jenkins.",
    ],
  },
  {
    id: "ger7-assistente",
    period: "Abr/2025 – Nov/2025",
    yearTag: "2025",
    title: "Assistente de Desenvolvimento de Software",
    organization: "Ger7 Soluções · São Paulo/SP",
    category: "carreira",
    description:
      "Salto para cloud, containers em Linux e operação crítica de observabilidade.",
    bullets: [
      "Migração do cluster Elasticsearch on-premise para AWS com transferência e validação de +400 GB de dados.",
      "Deploy de serviços .NET, Elasticsearch e Grafana em containers Docker em Linux na AWS, reduzindo custos.",
      "RBAC (roles e permissões) no Elastic Stack e estruturação da observabilidade de dispositivos em campo.",
    ],
  },
  {
    id: "usjt-cc",
    period: "Ago/2025 – Dez/2026",
    yearTag: "2025",
    title: "Bacharelado em Ciência da Computação",
    organization: `Universidade São Judas Tadeu (USJT) — ${BACHARELADO_CONCLUIDO ? "Concluído" : "Em conclusão"}`,
    category: "formacao",
    description:
      "Aprofundamento teórico e prático em arquitetura de sistemas, teoria da computação, compiladores e computação distribuída.",
  },
  {
    id: "ger7-analista-avalia",
    period: "Nov/2025 – Atual",
    yearTag: "2025",
    title: "Analista de Sistemas I + Destaque Avalia 2025",
    organization: "Ger7 Soluções · Premiação Plataformas",
    category: "carreira",
    highlightGold: true,
    description:
      "Promovido a Analista de Sistemas I e reconhecido com o troféu Destaque do Avalia 2025 na área de Plataformas após 2 anos e meio de trajetória acelerada.",
    bullets: [
      "Sistemas C#/.NET + RabbitMQ processando dezenas de milhares de mensagens diárias para o Elasticsearch.",
      "Sustentação de cluster Elasticsearch de grande porte e de um serviço crítico de alto tráfego.",
      "Adoção de Elastic Agent, Fleet Server, pipelines Logstash e alertas automatizados no Grafana via webhooks.",
    ],
  },
  {
    id: "f1-v1",
    period: "05/01/2026",
    yearTag: "2026",
    title: "F1 Telemetry v1 (F1 25) — Tempo Real & Voz",
    organization: "Projeto Autoral de Engenharia · Vídeo Parte 1",
    category: "projeto",
    video: true,
    description:
      "Primeira versão do sistema de telemetria F1: worker UDP em C#/.NET 8 seguindo a especificação oficial da EA, indexação no Elasticsearch, dashboards Kibana para a segunda tela e comandos de voz offline com Vosk — sem Alt+Tab durante a corrida.",
    link: {
      label: "Assistir à Parte 1 no LinkedIn",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7414116567405481984/",
    },
  },
  {
    id: "elastic-2026",
    period: "Jun/2026",
    yearTag: "2026",
    title: "Credenciais Elastic: Suporte Técnico & Kibana",
    organization: "Elastic",
    category: "certificacao",
    description:
      "Validação oficial do trabalho diário com Elastic Stack em produção.",
    bullets: [
      "04/06/2026: Badge Elastic Enabled Technical Support Contact.",
      "Data Analysis with Kibana, Index Lifecycle Management (ILM) e Enriching Data.",
    ],
  },
  {
    id: "f1-v2",
    period: "21/08/2026",
    yearTag: "2026",
    title: "F1 Telemetry v2 (F1 26) — RaceCtrl",
    organization: "Projeto Autoral de Engenharia · Vídeo Parte 2",
    category: "projeto",
    video: true,
    description:
      "Sete meses depois, a arquitetura foi refeita: API .NET 8 + SQLite (WAL) no lugar do Elasticsearch, os 17 pacotes UDP do Season Pack 2026 e um front-end React + TypeScript com Pit Wall, comparação de voltas por distância, replay e projeção de pit stop.",
    link: {
      label: "Assistir à Parte 2 no LinkedIn",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7496689653979250688/",
    },
  },
  {
    id: "cloud-sprint-2026",
    period: "Ago/2026 – Out/2026",
    yearTag: "2026",
    title: "Sprint Cloud, Dados & Observabilidade .NET",
    organization: "AWS · Cisco · Udemy · Projetos Autorais",
    category: "certificacao",
    description:
      "Semestre de aceleração unindo credenciais de nuvem e dados à evolução dos projetos pessoais.",
    bullets: [
      "Ago/2026: Microservices Observability, Resilience & Monitoring on .NET (Serilog, Elastic Stack, OpenTelemetry, Zipkin).",
      "Set/2026: AWS Cloud Quest (Cloud Practitioner, Solutions Architect, Serverless Developer) + Cisco Data Analytics Essentials.",
      "Out/2026: AWS Knowledge: Serverless e AWS Serverless Demonstrated (Microcredential).",
      "Em paralelo: MecatronApp, comparador e editor hexadecimal byte a byte para arquivos .bin em C#/WinForms.",
    ],
  },
  {
    id: "usjt-cc-conclusao",
    period: "Dez/2026",
    yearTag: "2026",
    title: BACHARELADO_CONCLUIDO
      ? "Bacharelado em Ciência da Computação — Concluído"
      : "Conclusão — Bacharelado em Ciência da Computação",
    organization: "Universidade São Judas Tadeu (USJT)",
    category: "formacao",
    highlightGold: BACHARELADO_CONCLUIDO,
    description: BACHARELADO_CONCLUIDO
      ? "Segunda graduação em tecnologia concluída, fechando a base formal em compiladores, arquitetura de software e sistemas distribuídos (após ADS concluído em 2025)."
      : "Reta final da segunda graduação em tecnologia, fechando a base formal em compiladores, arquitetura de software e sistemas distribuídos (após ADS concluído em 2025).",
    progress: BACHARELADO_CONCLUIDO
      ? { value: 100, caption: "BACHARELADO CONCLUÍDO · 100%" }
      : { value: 99, caption: "PROGRESSO DO BACHARELADO · 99% (FALTA QUASE NADA)" },
  },
  {
    id: "roadmap-2027",
    period: "Jan/2027 – Dez/2027",
    yearTag: "2027",
    title: "Roadmap 2027 — Pós em IA & Certificações Oficiais",
    organization: "Próximo Capítulo de Evolução",
    category: "roadmap-2027",
    highlightGold: true,
    description:
      "Plano estruturado para unir minha base de back-end distribuído e observabilidade com Inteligência Artificial aplicada e certificações globais de mercado.",
    bullets: [
      "Jan/2027 → Dez/2027: Cursar e concluir a Pós-Graduação em Inteligência Artificial.",
      "Certificação Oficial AWS Certified Cloud Practitioner.",
      "Certificação Oficial da Elastic.",
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "aws-serverless-demo",
    title: "AWS Serverless Demonstrated (Microcredential)",
    issuer: "AWS Training and Certification",
    category: "aws",
    date: "Out/2026 (Exp: Out/2027)",
    status: "conquistada",
    provider: "aws",
    badgeImage: "/assets/badges/aws-serverless-demonstrated.webp",
    credentialUrl: "https://www.credly.com/badges/9bd6c1d3-5d03-414f-a5fb-82b834049d82/public_url",
    details: "Validação prática de arquitetura e desenvolvimento Serverless na AWS.",
  },
  {
    id: "aws-knowledge-serverless",
    title: "AWS Knowledge: Serverless — Training Badge",
    issuer: "AWS Training and Certification",
    category: "aws",
    date: "02/10/2026",
    status: "conquistada",
    provider: "aws",
    badgeImage: "/assets/badges/aws-knowledge-serverless.webp",
    credentialUrl: "https://www.credly.com/badges/ff89ab38-4e3c-49c8-9008-11611ea2b2c6/public_url",
  },
  {
    id: "aws-quest-serverless",
    title: "AWS Cloud Quest: Serverless Developer",
    issuer: "AWS Training and Certification",
    category: "aws",
    date: "23/09/2026",
    status: "conquistada",
    provider: "aws",
    badgeImage: "/assets/badges/aws-cloud-quest-serverless-developer.webp",
    credentialUrl: "https://www.credly.com/badges/d30965ed-253f-4a92-91ca-e734f80ffe03/public_url",
  },
  {
    id: "aws-quest-sa",
    title: "AWS Cloud Quest: Solutions Architect",
    issuer: "AWS Training and Certification",
    category: "aws",
    date: "13/09/2026",
    status: "conquistada",
    provider: "aws",
    badgeImage: "/assets/badges/aws-cloud-quest-solutions-architect.webp",
    credentialUrl: "https://www.credly.com/badges/834498b6-74db-4cb8-bd1d-8a744fa66986/public_url",
  },
  {
    id: "aws-quest-cp",
    title: "AWS Cloud Quest: Cloud Practitioner & Cloud Essentials",
    issuer: "AWS Training and Certification",
    category: "aws",
    date: "Set/2026",
    status: "conquistada",
    provider: "aws",
    badgeImage: "/assets/badges/aws-cloud-quest-cloud-practitioner.webp",
    credentialUrl: "https://www.credly.com/badges/333d0dd2-354b-4fa3-82a0-c3926df9a596/public_url",
  },
  {
    id: "elastic-support-contact",
    title: "Elastic Enabled Technical Support Contact",
    issuer: "Elastic (Ecosystem and Technical Essentials)",
    category: "elastic",
    date: "04/06/2026",
    status: "conquistada",
    provider: "elastic",
    badgeImage: "/assets/badges/elastic-enabled-technical-support-contact.webp",
    credentialUrl:
      "https://learn.elastic.co/share/gamification/badges/external/caa52565-fcc5-4eeb-8908-6b98946ca95f?lang=en",
    details: "Contato técnico verificado apto a atuar com melhores práticas da Elastic Stack.",
  },
  {
    id: "elastic-kibana",
    title: "Data Analysis with Kibana",
    issuer: "Elastic",
    category: "elastic",
    date: "Jun/2026",
    status: "conquistada",
    provider: "elastic",
  },
  {
    id: "elastic-ilm-enrich",
    title: "Index Lifecycle Management (ILM) & Enriching Data",
    issuer: "Elastic",
    category: "elastic",
    date: "2026",
    status: "conquistada",
    provider: "elastic",
  },
  {
    id: "cisco-data",
    title: "Data Analytics Essentials",
    issuer: "Cisco",
    category: "dados-dotnet",
    date: "21/09/2026",
    status: "conquistada",
    provider: "cisco",
    badgeImage: "/assets/badges/data-analytics-essentials.webp",
    credentialUrl: "https://www.credly.com/badges/02b50f07-bdac-4dea-82ab-b3f051a697b5/public_url",
  },
  {
    id: "udemy-dotnet-obs",
    title: "Microservices Observability, Resilience & Monitoring on .NET",
    issuer: "Udemy (Serilog, Elastic Stack, OpenTelemetry & Zipkin)",
    category: "dados-dotnet",
    date: "Ago/2026",
    status: "conquistada",
    provider: "dotnet",
  },
  {
    id: "dotnet-ef-compilers",
    title: ".NET Entity Framework Core & Teoria da Computação e Compiladores",
    issuer: "Formação Técnica & Acadêmica",
    category: "dados-dotnet",
    date: "2025 – 2026",
    status: "conquistada",
    provider: "academic",
  },
  {
    id: "meta-2027-pos-ia",
    title: "Pós-Graduação em Inteligência Artificial",
    issuer: "Roadmap 2027 · Início Jan/2027 – Conclusão Dez/2027",
    category: "roadmap-2027",
    date: "2027",
    status: "meta-2027",
    provider: "roadmap",
    details: "Aprofundamento formal em IA aplicada, modelos de linguagem e sistemas inteligentes.",
  },
  {
    id: "meta-2027-aws-cp",
    title: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services — Certificação Oficial",
    category: "roadmap-2027",
    date: "Meta 2027",
    status: "meta-2027",
    provider: "roadmap",
  },
  {
    id: "meta-2027-elastic",
    title: "Certificação Oficial Elastic",
    issuer: "Elastic — Trilha Oficial de Certificação",
    category: "roadmap-2027",
    date: "Meta 2027",
    status: "meta-2027",
    provider: "roadmap",
  },
];

export const SKILL_PILLARS: SkillPillar[] = [
  {
    id: "backend-messaging",
    index: "01",
    focus: "Produção diária",
    title: "Back-end & Mensageria",
    subtitle: "APIs resilientes, serviços críticos e processamento assíncrono",
    items: [
      { label: "C# / .NET 8", brand: "dotnet" },
      { label: "ASP.NET Core", brand: "dotnet" },
      { label: "RabbitMQ", brand: "rabbitmq" },
      { label: "Amazon SQS & SNS", brand: "aws" },
      { label: "Python", brand: "python" },
      { label: "APIs REST" },
      { label: "Windows Services & Workers" },
      { label: "Entity Framework Core" },
    ],
    proof: "→ workers .NET + RabbitMQ · dezenas de milhares de msgs/dia",
  },
  {
    id: "observability-data",
    index: "02",
    focus: "Escala & Operação",
    title: "Observabilidade & Dados",
    subtitle: "Clusters em escala de bilhões de documentos e resposta a incidentes",
    items: [
      { label: "Elasticsearch", brand: "elastic" },
      { label: "Logstash & Kibana", brand: "elastic" },
      { label: "Elastic ILM", brand: "elastic" },
      { label: "Grafana", brand: "grafana" },
      { label: "Alertas & Webhooks", brand: "grafana" },
      { label: "Elastic Agent & Fleet Server" },
      { label: "OpenTelemetry & Serilog" },
      { label: "SQL Server & SQLite" },
    ],
    proof: "→ cluster com 5B+ docs · ~1,5 TB sob ILM hot→warm→cold",
  },
  {
    id: "cloud-devops",
    index: "03",
    focus: "Infra & Deploy",
    title: "Cloud, Containers & Automação",
    subtitle: "Infraestrutura enxuta, containers Linux e CI/CD confiável",
    items: [
      { label: "AWS (Lambda, Parameter Store, EC2)", brand: "aws" },
      { label: "Docker & Linux", brand: "docker" },
      { label: "Firebase Hosting", brand: "firebase" },
      { label: "Supabase", brand: "supabase" },
      { label: "Jenkins Pipelines" },
      { label: "Inno Setup" },
      { label: "Git & GitHub" },
    ],
    proof: "→ Elasticsearch on-premise → AWS em containers Docker/Linux",
  },
  {
    id: "product-ai",
    index: "04",
    focus: "Produtos & IA",
    title: "Produtos Web, Low-Level & IA",
    subtitle: "Da engenharia de bytes ao lançamento de SaaS interativos",
    items: [
      { label: "Next.js (App Router)", brand: "nextjs" },
      { label: "React & TypeScript", brand: "react" },
      { label: "Gateways de Pagamento (Pix)" },
      { label: "Sistemas de OS & Estoque" },
      { label: "Tailwind CSS" },
      { label: "WinForms & Hex Diff (.bin)" },
      { label: "Chatbot NLQ sobre Elasticsearch" },
      { label: "Vosk (Reconhecimento de Voz)" },
    ],
    proof: "→ 4 produtos web no ar · Pix, OS & Estoque, mini-games",
  },
];
