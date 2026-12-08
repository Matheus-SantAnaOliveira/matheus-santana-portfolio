/**
 * Mini parser KQL (Kibana Query Language) 100% client-side.
 * Suporta: `campo: valor`, `campo: "valor com espaço"`, curingas (`message: *timeout*`, `campo: *`),
 * comparações numéricas `>=`, `>`, `<=`, `<`, operadores `AND`/`and`, `OR`/`or`, `NOT`/`not`,
 * parênteses e busca livre (termo solto procura em todos os campos).
 * Precedência igual à do Kibana: NOT > AND > OR.
 */

export type LogDoc = Record<string, string | number>;

type Token =
  | { t: "field"; v: string; pos: number }
  | { t: "op"; v: ":" | ">=" | ">" | "<=" | "<"; pos: number }
  | { t: "str"; v: string; quoted: boolean; pos: number }
  | { t: "and" | "or" | "not" | "lp" | "rp"; pos: number };

export class KqlError extends Error {
  constructor(
    message: string,
    public pos: number,
  ) {
    super(message);
  }
}

type Node =
  | { k: "and" | "or"; a: Node; b: Node }
  | { k: "not"; a: Node }
  | { k: "cmp"; field: string; op: ":" | ">=" | ">" | "<=" | "<"; value: string; quoted: boolean }
  | { k: "free"; value: string; quoted: boolean };

const WORD = /[A-Za-z0-9_@.*\-À-ÿ/#?=]/;

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "(") {
      out.push({ t: "lp", pos: i++ });
      continue;
    }
    if (ch === ")") {
      out.push({ t: "rp", pos: i++ });
      continue;
    }
    if (ch === ":") {
      out.push({ t: "op", v: ":", pos: i++ });
      continue;
    }
    if (ch === ">" || ch === "<") {
      const eq = src[i + 1] === "=";
      out.push({ t: "op", v: (eq ? `${ch}=` : ch) as ">=" | ">" | "<=" | "<", pos: i });
      i += eq ? 2 : 1;
      continue;
    }
    if (ch === '"') {
      const start = i;
      let j = i + 1;
      let v = "";
      while (j < src.length && src[j] !== '"') {
        if (src[j] === "\\" && j + 1 < src.length) j++;
        v += src[j];
        j++;
      }
      if (j >= src.length) throw new KqlError("Aspas não fechadas", start);
      out.push({ t: "str", v, quoted: true, pos: start });
      i = j + 1;
      continue;
    }
    if (WORD.test(ch)) {
      const start = i;
      let v = "";
      while (i < src.length && WORD.test(src[i])) v += src[i++];
      const lower = v.toLowerCase();
      if (lower === "and" || lower === "or" || lower === "not") {
        out.push({ t: lower, pos: start });
        continue;
      }
      // palavra seguida de operador = nome de campo
      let k = i;
      while (k < src.length && /\s/.test(src[k])) k++;
      if (src[k] === ":" || src[k] === ">" || src[k] === "<") out.push({ t: "field", v, pos: start });
      else out.push({ t: "str", v, quoted: false, pos: start });
      continue;
    }
    throw new KqlError(`Caractere inesperado "${ch}"`, i);
  }
  return out;
}

function parse(tokens: Token[]): Node | null {
  let p = 0;
  const peek = () => tokens[p];

  const parseOr = (): Node => {
    let left = parseAnd();
    while (peek()?.t === "or") {
      p++;
      left = { k: "or", a: left, b: parseAnd() };
    }
    return left;
  };
  const parseAnd = (): Node => {
    let left = parseNot();
    while (peek()?.t === "and") {
      p++;
      left = { k: "and", a: left, b: parseNot() };
    }
    return left;
  };
  const parseNot = (): Node => {
    if (peek()?.t === "not") {
      p++;
      return { k: "not", a: parseNot() };
    }
    return parsePrimary();
  };
  const parsePrimary = (): Node => {
    const tk = peek();
    if (!tk) throw new KqlError("A consulta terminou cedo demais — falta um valor ou termo", Infinity);
    if (tk.t === "lp") {
      p++;
      const inner = parseOr();
      if (peek()?.t !== "rp") throw new KqlError("Parêntese não fechado", tk.pos);
      p++;
      return inner;
    }
    if (tk.t === "field") {
      p++;
      const op = peek();
      if (!op || op.t !== "op") throw new KqlError(`Esperava ":" ou comparador depois de ${tk.v}`, tk.pos);
      p++;
      const val = peek();
      if (!val || val.t !== "str") throw new KqlError(`Falta o valor para ${tk.v} ${op.v}`, op.pos);
      p++;
      return { k: "cmp", field: tk.v, op: op.v, value: val.v, quoted: val.quoted };
    }
    if (tk.t === "str") {
      p++;
      return { k: "free", value: tk.v, quoted: tk.quoted };
    }
    const label = tk.t === "rp" ? ")" : tk.t === "op" ? tk.v : tk.t.toUpperCase();
    throw new KqlError(`"${label}" fora de lugar`, tk.pos);
  };

  if (tokens.length === 0) return null;
  const node = parseOr();
  if (p < tokens.length) {
    const tk = tokens[p];
    throw new KqlError(
      tk.t === "str" || tk.t === "field"
        ? `Faltou um operador (and / or) antes de "${tk.v}"`
        : "Trecho inesperado no fim da consulta",
      tk.pos,
    );
  }
  return node;
}

function wildcardToRegex(v: string): RegExp {
  const esc = v.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${esc}$`, "i");
}

function matchValue(docValue: string | number | undefined, value: string, quoted: boolean): boolean {
  if (docValue === undefined) return false;
  if (!quoted && value === "*") return true;
  if (typeof docValue === "number") {
    const n = Number(value);
    return !Number.isNaN(n) && docValue === n;
  }
  if (!quoted && value.includes("*")) return wildcardToRegex(value).test(docValue);
  // texto: igualdade sem diferenciar maiúsculas (campos keyword) ou termo contido (campo message)
  const a = docValue.toLowerCase();
  const b = value.toLowerCase();
  return a === b || (docValue.includes(" ") && a.includes(b));
}

function evaluate(node: Node, doc: LogDoc): boolean {
  switch (node.k) {
    case "and":
      return evaluate(node.a, doc) && evaluate(node.b, doc);
    case "or":
      return evaluate(node.a, doc) || evaluate(node.b, doc);
    case "not":
      return !evaluate(node.a, doc);
    case "free":
      return Object.values(doc).some((v) =>
        node.value.includes("*") && !node.quoted ? wildcardToRegex(node.value).test(String(v)) : String(v).toLowerCase().includes(node.value.toLowerCase()),
      );
    case "cmp": {
      const v = doc[node.field];
      if (node.op === ":") return matchValue(v, node.value, node.quoted);
      const n = Number(node.value);
      if (typeof v !== "number" || Number.isNaN(n)) return false;
      if (node.op === ">=") return v >= n;
      if (node.op === ">") return v > n;
      if (node.op === "<=") return v <= n;
      return v < n;
    }
  }
}

export interface KqlResult {
  matches: LogDoc[];
  error: KqlError | null;
  /** Campos citados na consulta que não existem nos documentos (dica para o visitante). */
  unknownFields: string[];
}

export function runKql(query: string, docs: LogDoc[]): KqlResult {
  try {
    const tokens = tokenize(query);
    const ast = parse(tokens);
    if (!ast) return { matches: docs, error: null, unknownFields: [] };
    const known = new Set(docs.flatMap((d) => Object.keys(d)));
    const unknownFields = tokens
      .filter((t): t is Extract<Token, { t: "field" }> => t.t === "field" && !known.has(t.v))
      .map((t) => t.v);
    return { matches: docs.filter((d) => evaluate(ast, d)), error: null, unknownFields };
  } catch (e) {
    if (e instanceof KqlError) return { matches: [], error: e, unknownFields: [] };
    throw e;
  }
}
