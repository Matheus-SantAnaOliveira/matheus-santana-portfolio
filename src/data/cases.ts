/**
 * Conteúdo extra das páginas de case (/projetos/[slug] e /en/projetos/[slug]).
 * Os fluxos descrevem SÓ o que já está nos textos de portfolio.ts (resumo, destaques e funcionalidades) —
 * nada de números ou etapas inventadas. Ao criar um projeto novo, acrescente o fluxo dele aqui.
 */
export interface FlowStep {
  title: [pt: string, en: string];
  detail: [pt: string, en: string];
}

export interface CaseExtra {
  flowTitle: [pt: string, en: string];
  flow: FlowStep[];
  note?: [pt: string, en: string];
}

const ARQ: [string, string] = ["Arquitetura", "Architecture"];
const HOW: [string, string] = ["Como funciona", "How it works"];

export const CASE_EXTRAS: Record<string, CaseExtra> = {
  "f1-telemetry": {
    flowTitle: ARQ,
    flow: [
      { title: ["Jogo F1 26", "F1 26 game"], detail: ["Telemetria UDP pela especificação oficial da EA (17 pacotes do Season Pack 2026).", "UDP telemetry following EA's official spec (17 packets of the 2026 Season Pack)."] },
      { title: ["Recepção UDP · .NET 8", "UDP intake · .NET 8"], detail: ["Valida cada pacote pelo tamanho e enfileira sem bloquear a captura.", "Validates every packet by size and queues it without blocking capture."] },
      { title: ["Fila + gravação em lotes", "Queue + batched writes"], detail: ["SQLite em modo WAL; arquivamento frio em .jsonl.gz com restauração automática.", "SQLite in WAL mode; cold archiving to .jsonl.gz with automatic restore."] },
      { title: ["API ASP.NET Core", "ASP.NET Core API"], detail: ["Serve sessões, voltas, replay e o modo carreira 2025/2026.", "Serves sessions, laps, replay and the 2025/2026 career mode."] },
      { title: ["React + TypeScript", "React + TypeScript"], detail: ["Pit Wall, comparação H2H por distância, microssetores e replay.", "Pit Wall, distance-synced H2H comparison, mini-sectors and replay."] },
    ],
    note: [
      "A v1 (F1 25) usava um worker .NET 8 indexando no Elasticsearch, dashboards Kibana e comandos de voz offline com Vosk. A v2 trocou o Elasticsearch por SQLite (WAL) e ganhou um front-end próprio.",
      "v1 (F1 25) used a .NET 8 worker indexing into Elasticsearch, Kibana dashboards and offline voice commands with Vosk. v2 replaced Elasticsearch with SQLite (WAL) and got its own front end.",
    ],
  },
  "mecatron-app": {
    flowTitle: ARQ,
    flow: [
      { title: ["Banco de referência", "Reference bank"], detail: ["Arquivos .bin bons cadastrados como base de comparação.", "Known-good .bin files registered as the comparison baseline."] },
      { title: ["Consenso por byte", "Per-byte consensus"], detail: ["Compara todas as linhas e colunas do hexadecimal contra os arquivos bons.", "Compares every row and column of the hex dump against the good files."] },
      { title: ["Classificação", "Classification"], detail: ["Diferente (erro confirmado) ou Ambíguo (divergência entre arquivos bons).", "Different (confirmed error) or Ambiguous (good files disagree)."] },
      { title: ["Correção", "Fix"], detail: ["Automática, com prévia de offset e valores, ou manual no editor hexadecimal integrado.", "Automatic, with offset and value preview, or manual in the built-in hex editor."] },
      { title: ["Exportação", "Export"], detail: ["Arquivo corrigido exportado em 1 clique, com rastreio do que foi aplicado.", "Fixed file exported in 1 click, tracking what was applied."] },
    ],
  },
  "chatbot-elasticsearch": {
    flowTitle: ARQ,
    flow: [
      { title: ["Pergunta", "Question"], detail: ["Em linguagem natural — sem precisar de DSL nem de Kibana.", "In natural language — no DSL or Kibana required."] },
      { title: ["Mapeamento", "Mapping"], detail: ["Identifica os índices e campos relevantes na base indexada.", "Identifies the relevant indices and fields in the indexed data."] },
      { title: ["Consulta", "Query"], detail: ["Traduz a pergunta em uma consulta estruturada no Elasticsearch.", "Translates the question into a structured Elasticsearch query."] },
      { title: ["Resposta", "Answer"], detail: ["Devolve uma resposta clara e humanizada para quem não é técnico.", "Returns a clear, human answer for non-technical users."] },
    ],
  },
  "convite-facil": {
    flowTitle: HOW,
    flow: [
      { title: ["Criação", "Creation"], detail: ["O anfitrião monta o convite em cerca de 2 minutos, escolhendo um dos temas ou um convite jogável.", "The host builds the invite in about 2 minutes, picking a theme or a playable invite."] },
      { title: ["Pagamento único", "One-time payment"], detail: ["Checkout automatizado via Pix — sem mensalidade.", "Automated Pix checkout — no subscription."] },
      { title: ["Um link", "One link"], detail: ["O convidado recebe o link e, nos jogáveis, joga para desbloquear o convite.", "Guests get the link and, in playable invites, play to unlock it."] },
      { title: ["Dia da festa", "Party day"], detail: ["RSVP online, mapa, playlist, lista de presentes via Pix e QR Code na portaria.", "Online RSVP, map, playlist, Pix gift list and a QR Code at the door."] },
    ],
  },
  delalume: {
    flowTitle: HOW,
    flow: [
      { title: ["Monte seu kit", "Build your kit"], detail: ["Fluxo interativo e catálogo organizado por composição de mesa.", "Interactive flow and a catalog organized by table setting."] },
      { title: ["Frete", "Shipping"], detail: ["Cálculo de frete pelo CEP.", "Shipping quote by ZIP code."] },
      { title: ["Confirmação", "Confirmation"], detail: ["Pedido confirmado de forma assistida no WhatsApp.", "Order confirmed with assistance on WhatsApp."] },
      { title: ["Aprovação", "Approval"], detail: ["Foto real das peças produzidas antes de finalizar.", "Real photos of the produced pieces before finishing."] },
    ],
  },
  moldevo3d: {
    flowTitle: HOW,
    flow: [
      { title: ["Formato do pedido", "Order type"], detail: ["Arte + produto, só o produto (arquivo do cliente) ou só a arte 3D.", "Art + product, product only (customer's file) or 3D art only."] },
      { title: ["Briefing guiado", "Guided brief"], detail: ["4 etapas, com rascunho salvo no dispositivo e envio pelo WhatsApp.", "4 steps, with a draft saved on the device and submission via WhatsApp."] },
      { title: ["Orçamento", "Quote"], detail: ["Após a aprovação, um link seguro de pagamento via Pix ou cartão.", "Once approved, a secure Pix or card payment link."] },
      { title: ["Produção", "Production"], detail: ["Impressão em PLA, PETG, ABS ou resina, com aprovação antes de finalizar.", "Printing in PLA, PETG, ABS or resin, with approval before finishing."] },
    ],
  },
  "mecatron-ea": {
    flowTitle: HOW,
    flow: [
      { title: ["Ordem de Serviço", "Work order"], detail: ["Cada módulo (ECU, ABS, BSI/BCM, Airbag, painel) entra com uma OS no sistema.", "Each module (ECU, ABS, BSI/BCM, Airbag, cluster) enters the system with a work order."] },
      { title: ["Registro pré-reparo", "Pre-repair record"], detail: ["Fotos de bancada anexadas à OS.", "Bench photos attached to the work order."] },
      { title: ["Aprovação online", "Online approval"], detail: ["O cliente acompanha a OS e aprova o orçamento digitalmente.", "The customer tracks the order and approves the quote digitally."] },
      { title: ["Reparo & garantia", "Repair & warranty"], detail: ["Fotos pós-reparo na OS e garantia documentada.", "After-repair photos on the order and documented warranty."] },
    ],
  },
};

export const CASE_ORDER = ["f1-telemetry", "mecatron-app", "chatbot-elasticsearch", "convite-facil", "mecatron-ea", "moldevo3d", "delalume"];
