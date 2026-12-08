/**
 * Definição dos 3 desafios de código do /lab. O visitante completa o trecho em branco ("lacuna"),
 * a expressão é validada (só identificadores esperados, sem chamadas arbitrárias) e convertida para JS,
 * e então roda contra testes unitários simulados no próprio navegador.
 */

export type Lang = "csharp" | "python" | "typescript";
export type ChallengeId = "csharp" | "python" | "typescript";

export interface CodeLine {
  /** Texto da linha. `{{0}}`, `{{1}}` marcam as lacunas. */
  text: string;
}

export interface Blank {
  placeholder: string;
  solution: string;
  /** Tamanho mínimo do campo em caracteres. */
  width: number;
}

export interface TestCase {
  name: string;
  input: unknown[];
  expected: unknown;
}

export interface CodeChallenge {
  id: ChallengeId;
  lang: Lang;
  label: string;
  file: string;
  title: string;
  goal: string;
  hint: string;
  lines: string[];
  blanks: Blank[];
  /** Converte as respostas em uma função executável sobre a entrada do teste. */
  build: (answers: string[]) => (input: unknown[]) => unknown;
  tests: TestCase[];
}

/* ----------------------------- validação & tradução ----------------------------- */

const FORBIDDEN = /\b(constructor|__proto__|prototype|globalThis|window|document|Function|eval|import|fetch|this|new)\b/;

export class AnswerError extends Error {}

function stripStrings(src: string): string {
  return src.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
}

/** Garante que a resposta é só uma expressão simples com os identificadores esperados. */
function check(expr: string, allowed: string[]): void {
  const e = expr.trim();
  if (!e) throw new AnswerError("Preencha a lacuna antes de executar.");
  if (e.length > 120) throw new AnswerError("Resposta longa demais — a lacuna pede só uma expressão curta.");
  if (/[;{}`\\]/.test(e)) throw new AnswerError("Use apenas uma expressão (sem ;, chaves ou template strings).");
  const bare = stripStrings(e);
  if (FORBIDDEN.test(e)) throw new AnswerError("Essa expressão usa algo fora do escopo do desafio.");
  const ids = bare.matchAll(/(\.?)\s*([A-Za-z_]\w*)/g);
  for (const m of ids) {
    const [, dot, name] = m;
    if (dot) continue; // acesso a propriedade: obj.Campo
    if (!allowed.includes(name)) throw new AnswerError(`Identificador desconhecido: "${name}".`);
  }
}

function compileExpr(params: string[], body: string): (...args: unknown[]) => unknown {
  try {
    // Expressão já validada por check(): só identificadores permitidos, sem chamadas a globais.
    return new Function(...params, `"use strict"; return (${body});`) as (...args: unknown[]) => unknown;
  } catch {
    throw new AnswerError("Erro de sintaxe na expressão.");
  }
}

/** Remove um "x =>" que o visitante tenha digitado por hábito. */
const dropArrow = (s: string) => s.replace(/^\s*\(?\s*\w+\s*(?::\s*\w+)?\)?\s*=>\s*/, "");

function pythonToJs(expr: string): string {
  // traduz fora das strings: and/or/not/True/False/None
  return expr.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(and|or|not|True|False|None)\b/g, (m, str: string | undefined, kw: string | undefined) => {
    if (str) return str;
    return { and: "&&", or: "||", not: "!", True: "true", False: "false", None: "null" }[kw as "and"] ?? m;
  });
}

/* ----------------------------------- dados ----------------------------------- */

const eventos = (pairs: [string, number][]) => pairs.map(([Id, Status]) => ({ Id, Status }));

export const CODE_CHALLENGES: CodeChallenge[] = [
  {
    id: "csharp",
    lang: "csharp",
    label: "C# / .NET",
    file: "FiltroDeErros.cs",
    title: "LINQ: só os eventos com erro de servidor",
    goal: "Complete o .Where(...) para manter apenas os eventos com Status >= 500.",
    hint: "Dentro do lambda, acesse a propriedade do evento: e.Status, e compare com 500.",
    lines: [
      "public record Evento(string Id, int Status);",
      "",
      "public static List<Evento> SomenteErros(List<Evento> eventos)",
      "{",
      "    // mantém só os erros 5xx para mandar à fila de alerta",
      "    return eventos",
      "        .Where(e => {{0}})",
      "        .ToList();",
      "}",
    ],
    blanks: [{ placeholder: "condição", solution: "e.Status >= 500", width: 16 }],
    build: ([cond]) => {
      const body = dropArrow(cond ?? "");
      check(body, ["e", "true", "false", "null"]);
      const fn = compileExpr(["e"], body);
      return ([list]) => (list as { Id: string; Status: number }[]).filter((e) => Boolean(fn(e))).map((e) => e.Id);
    },
    tests: [
      {
        name: "mistura de 2xx, 4xx e 5xx",
        input: [eventos([["a", 200], ["b", 503], ["c", 404], ["d", 500]])],
        expected: ["b", "d"],
      },
      { name: "limite exato: 499 fica de fora, 500 entra", input: [eventos([["x", 499], ["y", 500]])], expected: ["y"] },
      { name: "lista sem erros devolve vazio", input: [eventos([["ok", 201], ["ok2", 204]])], expected: [] },
    ],
  },
  {
    id: "python",
    lang: "python",
    label: "Python",
    file: "estoque_baixo.py",
    title: "List comprehension: itens com estoque baixo",
    goal: 'Complete o if para listar os itens cuja quantidade (qtd) está abaixo do mínimo ("minimo").',
    hint: 'Cada item é um dict: compare i["qtd"] com i["minimo"] usando <.',
    lines: [
      "def estoque_baixo(estoque: list[dict]) -> list[str]:",
      '    """Itens que precisam de reposição antes da próxima OS."""',
      "    return [",
      '        i["nome"]',
      "        for i in estoque",
      "        if {{0}}",
      "    ]",
    ],
    blanks: [{ placeholder: "condição", solution: 'i["qtd"] < i["minimo"]', width: 20 }],
    build: ([cond]) => {
      const body = cond ?? "";
      check(body, ["i", "and", "or", "not", "True", "False", "None"]);
      const fn = compileExpr(["i"], pythonToJs(body));
      return ([list]) => (list as { nome: string; qtd: number; minimo: number }[]).filter((i) => Boolean(fn(i))).map((i) => i.nome);
    },
    tests: [
      {
        name: "dois itens abaixo do mínimo",
        input: [
          [
            { nome: "Fusível 10A", qtd: 3, minimo: 10 },
            { nome: "Solda 0.8mm", qtd: 12, minimo: 5 },
            { nome: "CI EEPROM 95320", qtd: 1, minimo: 4 },
          ],
        ],
        expected: ["Fusível 10A", "CI EEPROM 95320"],
      },
      { name: "qtd igual ao mínimo não é baixo", input: [[{ nome: "Fluxo", qtd: 5, minimo: 5 }]], expected: [] },
      { name: "estoque vazio", input: [[]], expected: [] },
    ],
  },
  {
    id: "typescript",
    lang: "typescript",
    label: "TypeScript",
    file: "ordens-prontas.ts",
    title: "Tipos + filter/map: OS prontas para retirada",
    goal: 'Filtre as Ordens de Serviço com status "pronta" e extraia apenas os códigos.',
    hint: 'No filter, compare os.status === "pronta". No map, devolva os.codigo.',
    lines: [
      'type StatusOS = "aberta" | "em-bancada" | "pronta" | "entregue";',
      "interface OrdemServico { codigo: string; modulo: string; status: StatusOS }",
      "",
      "export function codigosProntos(ordens: OrdemServico[]): string[] {",
      "  return ordens",
      "    .filter((os) => {{0}})",
      "    .map((os) => {{1}});",
      "}",
    ],
    blanks: [
      { placeholder: "condição", solution: 'os.status === "pronta"', width: 20 },
      { placeholder: "projeção", solution: "os.codigo", width: 10 },
    ],
    build: ([cond, proj]) => {
      const c = dropArrow(cond ?? "");
      const m = dropArrow(proj ?? "");
      check(c, ["os", "true", "false", "null", "undefined"]);
      check(m, ["os"]);
      const f = compileExpr(["os"], c);
      const g = compileExpr(["os"], m);
      return ([list]) => (list as object[]).filter((os) => Boolean(f(os))).map((os) => g(os));
    },
    tests: [
      {
        name: "mistura de status",
        input: [
          [
            { codigo: "OS-1042", modulo: "ECU", status: "pronta" },
            { codigo: "OS-1043", modulo: "ABS", status: "em-bancada" },
            { codigo: "OS-1044", modulo: "BSI", status: "pronta" },
            { codigo: "OS-1045", modulo: "Airbag", status: "entregue" },
          ],
        ],
        expected: ["OS-1042", "OS-1044"],
      },
      { name: "nenhuma pronta", input: [[{ codigo: "OS-1", modulo: "Painel", status: "aberta" }]], expected: [] },
      { name: "devolve só string (código), não o objeto", input: [[{ codigo: "OS-9", modulo: "ECU", status: "pronta" }]], expected: ["OS-9"] },
    ],
  },
];

export interface TestOutcome {
  name: string;
  pass: boolean;
  got: string;
  expected: string;
}

export function runChallenge(ch: CodeChallenge, answers: string[]): { error: string | null; results: TestOutcome[] } {
  let fn: (input: unknown[]) => unknown;
  try {
    fn = ch.build(answers);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao compilar.", results: [] };
  }
  const results = ch.tests.map((t) => {
    let got: string;
    try {
      got = JSON.stringify(fn(structuredClone(t.input)));
    } catch (e) {
      got = `Erro: ${e instanceof Error ? e.message : String(e)}`;
    }
    const expected = JSON.stringify(t.expected);
    return { name: t.name, pass: got === expected, got, expected };
  });
  return { error: null, results };
}

/* ------------------------------ syntax highlight ------------------------------ */

export type TokKind = "kw" | "type" | "str" | "num" | "com" | "fn" | "plain";

const KEYWORDS: Record<Lang, string[]> = {
  csharp: ["public", "static", "return", "record", "var", "new", "string", "int", "class", "using"],
  python: ["def", "return", "for", "in", "if", "and", "or", "not", "True", "False", "None"],
  typescript: ["type", "interface", "export", "function", "return", "const", "let", "string", "number"],
};

export function highlight(line: string, lang: Lang): { k: TokKind; v: string }[] {
  const out: { k: TokKind; v: string }[] = [];
  const re = /(\/\/.*$|#.*$)|("""[\s\S]*?"""|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|[^\w\s])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const [all, com, str, num, word] = m;
    if (com && (lang === "python" ? com.startsWith("#") : com.startsWith("//"))) out.push({ k: "com", v: com });
    else if (com) out.push({ k: "plain", v: com });
    else if (str) out.push({ k: "str", v: str });
    else if (num) out.push({ k: "num", v: num });
    else if (word) {
      const next = line.slice(re.lastIndex).trimStart()[0];
      if (KEYWORDS[lang].includes(word)) out.push({ k: "kw", v: word });
      else if (/^[A-Z]/.test(word)) out.push({ k: "type", v: word });
      else if (next === "(") out.push({ k: "fn", v: word });
      else out.push({ k: "plain", v: word });
    } else out.push({ k: "plain", v: all });
  }
  return out;
}
