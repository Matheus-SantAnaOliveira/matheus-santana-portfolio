/**
 * Mini motor SQL 100% client-side para o /lab (subconjunto do T-SQL/ANSI):
 *   SELECT * | col[, col...] FROM tabela
 *   [WHERE expr] [ORDER BY col [ASC|DESC][, ...]] [LIMIT n | TOP n]
 * expr: =, <>, !=, <, <=, >, >=, LIKE ('%' e '_'), IN (...), IS [NOT] NULL, AND, OR, NOT e parênteses.
 * Comparação de texto sem diferenciar maiúsculas (como a collation padrão do SQL Server).
 */

export type SqlValue = string | number | null;
export type SqlRow = Record<string, SqlValue>;

export interface SqlTable {
  name: string;
  columns: { name: string; type: "INT" | "VARCHAR" | "DECIMAL" }[];
  rows: SqlRow[];
}

export interface SqlResult {
  columns: string[];
  rows: SqlValue[][];
}

export class SqlError extends Error {}

type Tok =
  | { t: "kw"; v: string }
  | { t: "id"; v: string }
  | { t: "num"; v: number }
  | { t: "str"; v: string }
  | { t: "op"; v: string }
  | { t: "punc"; v: "(" | ")" | "," | "*" | ";" };

const KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "ORDER", "BY", "ASC", "DESC", "LIMIT", "TOP", "AND", "OR", "NOT", "LIKE", "IN", "IS", "NULL"]);

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "-" && src[i + 1] === "-") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "'") {
      let j = i + 1;
      let v = "";
      for (;;) {
        if (j >= src.length) throw new SqlError("Texto entre aspas simples não foi fechado.");
        if (src[j] === "'") {
          if (src[j + 1] === "'") {
            v += "'";
            j += 2;
            continue;
          }
          break;
        }
        v += src[j++];
      }
      out.push({ t: "str", v });
      i = j + 1;
      continue;
    }
    if (c === '"') throw new SqlError('Em SQL, texto usa aspas simples: \'aguardando_aprovacao\' (aspas duplas são para nomes de coluna).');
    if (/\d/.test(c)) {
      let j = i;
      while (j < src.length && /[\d.]/.test(src[j])) j++;
      out.push({ t: "num", v: Number(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /\w/.test(src[j])) j++;
      const word = src.slice(i, j);
      const up = word.toUpperCase();
      out.push(KEYWORDS.has(up) ? { t: "kw", v: up } : { t: "id", v: word.toLowerCase() });
      i = j;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (two === "==") throw new SqlError("Em SQL a igualdade é um único =.");
    if (two === "<=" || two === ">=" || two === "<>" || two === "!=") {
      out.push({ t: "op", v: two === "!=" ? "<>" : two });
      i += 2;
      continue;
    }
    if (c === "=" || c === "<" || c === ">") {
      out.push({ t: "op", v: c });
      i++;
      continue;
    }
    if (c === "(" || c === ")" || c === "," || c === "*" || c === ";") {
      out.push({ t: "punc", v: c });
      i++;
      continue;
    }
    throw new SqlError(`Caractere inesperado: "${c}"`);
  }
  return out;
}

type Expr =
  | { k: "and" | "or"; a: Expr; b: Expr }
  | { k: "not"; a: Expr }
  | { k: "cmp"; op: string; l: Operand; r: Operand }
  | { k: "like"; l: Operand; pattern: string; neg: boolean }
  | { k: "in"; l: Operand; list: Operand[]; neg: boolean }
  | { k: "isnull"; l: Operand; neg: boolean };

type Operand = { k: "col"; name: string } | { k: "lit"; v: SqlValue };

interface Query {
  columns: string[] | "*";
  table: string;
  where: Expr | null;
  order: { col: string; desc: boolean }[];
  limit: number | null;
}

function parse(tokens: Tok[]): Query {
  let p = 0;
  const peek = () => tokens[p];
  const isKw = (v: string) => peek()?.t === "kw" && (peek() as { v: string }).v === v;
  const isPunc = (v: string) => peek()?.t === "punc" && (peek() as { v: string }).v === v;
  const expectKw = (v: string, msg: string) => {
    if (!isKw(v)) throw new SqlError(msg);
    p++;
  };
  const ident = (msg: string): string => {
    const t = peek();
    if (t?.t !== "id") throw new SqlError(msg);
    p++;
    return t.v;
  };

  expectKw("SELECT", "A consulta precisa começar com SELECT.");
  let limit: number | null = null;
  if (isKw("TOP")) {
    p++;
    const t = peek();
    if (t?.t !== "num") throw new SqlError("TOP precisa de um número (ex.: SELECT TOP 5 ...).");
    limit = t.v;
    p++;
  }
  let columns: string[] | "*";
  if (isPunc("*")) {
    p++;
    columns = "*";
  } else {
    columns = [ident("Depois do SELECT, liste colunas (ex.: codigo, cliente) ou use *.")];
    while (isPunc(",")) {
      p++;
      columns.push(ident("Faltou o nome da coluna depois da vírgula."));
    }
  }
  expectKw("FROM", "Faltou o FROM (de qual tabela?).");
  const table = ident("Faltou o nome da tabela depois do FROM.");

  const operand = (): Operand => {
    const t = peek();
    if (!t) throw new SqlError("A condição terminou cedo demais.");
    if (t.t === "id") {
      p++;
      return { k: "col", name: t.v };
    }
    if (t.t === "num" || t.t === "str") {
      p++;
      return { k: "lit", v: t.v };
    }
    if (t.t === "kw" && t.v === "NULL") {
      p++;
      return { k: "lit", v: null };
    }
    throw new SqlError("Esperava uma coluna, número ou 'texto' na condição.");
  };

  const primary = (): Expr => {
    if (isPunc("(")) {
      p++;
      const e = orExpr();
      if (!isPunc(")")) throw new SqlError("Parêntese não fechado.");
      p++;
      return e;
    }
    const l = operand();
    let neg = false;
    if (isKw("NOT")) {
      p++;
      neg = true;
    }
    if (isKw("LIKE")) {
      p++;
      const t = peek();
      if (t?.t !== "str") throw new SqlError("LIKE espera um padrão entre aspas simples, ex.: '%ECU%'.");
      p++;
      return { k: "like", l, pattern: t.v, neg };
    }
    if (isKw("IN")) {
      p++;
      if (!isPunc("(")) throw new SqlError("IN espera uma lista entre parênteses.");
      p++;
      const list = [operand()];
      while (isPunc(",")) {
        p++;
        list.push(operand());
      }
      if (!isPunc(")")) throw new SqlError("Lista do IN não foi fechada.");
      p++;
      return { k: "in", l, list, neg };
    }
    if (neg) throw new SqlError("NOT aqui só combina com LIKE ou IN.");
    if (isKw("IS")) {
      p++;
      let n = false;
      if (isKw("NOT")) {
        p++;
        n = true;
      }
      expectKw("NULL", "Depois de IS vem NULL (ou NOT NULL).");
      return { k: "isnull", l, neg: n };
    }
    const op = peek();
    if (op?.t !== "op") throw new SqlError("Faltou um operador de comparação (=, <>, >, <, >=, <=).");
    p++;
    return { k: "cmp", op: op.v, l, r: operand() };
  };
  const notExpr = (): Expr => {
    if (isKw("NOT")) {
      p++;
      return { k: "not", a: notExpr() };
    }
    return primary();
  };
  const andExpr = (): Expr => {
    let l = notExpr();
    while (isKw("AND")) {
      p++;
      l = { k: "and", a: l, b: notExpr() };
    }
    return l;
  };
  const orExpr = (): Expr => {
    let l = andExpr();
    while (isKw("OR")) {
      p++;
      l = { k: "or", a: l, b: andExpr() };
    }
    return l;
  };

  let where: Expr | null = null;
  if (isKw("WHERE")) {
    p++;
    where = orExpr();
  }
  const order: { col: string; desc: boolean }[] = [];
  if (isKw("ORDER")) {
    p++;
    expectKw("BY", "Depois de ORDER vem BY.");
    do {
      if (isPunc(",")) p++;
      const col = ident("Faltou a coluna do ORDER BY.");
      let desc = false;
      if (isKw("ASC")) p++;
      else if (isKw("DESC")) {
        p++;
        desc = true;
      }
      order.push({ col, desc });
    } while (isPunc(","));
  }
  if (isKw("LIMIT")) {
    p++;
    const t = peek();
    if (t?.t !== "num") throw new SqlError("LIMIT precisa de um número.");
    limit = t.v;
    p++;
  }
  if (isPunc(";")) p++;
  if (p < tokens.length) {
    const t = tokens[p];
    const v = "v" in t ? String(t.v) : "";
    throw new SqlError(t.t === "kw" && (v === "AND" || v === "OR") ? `${v} só pode aparecer dentro do WHERE.` : `Trecho inesperado perto de "${v}".`);
  }
  return { columns, table, where, order, limit };
}

const norm = (v: SqlValue) => (typeof v === "string" ? v.toLowerCase() : v);

function likeToRegex(pattern: string): RegExp {
  const esc = pattern.replace(/[.+?^${}()|[\]\\*]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
  return new RegExp(`^${esc}$`, "i");
}

export function runSql(sql: string, tables: SqlTable[]): SqlResult {
  const q = parse(tokenize(sql));
  const table = tables.find((t) => t.name === q.table);
  if (!table) throw new SqlError(`Tabela "${q.table}" não existe. Disponível: ${tables.map((t) => t.name).join(", ")}.`);
  const colNames = table.columns.map((c) => c.name);
  const checkCol = (c: string) => {
    if (!colNames.includes(c)) throw new SqlError(`Coluna "${c}" não existe em ${table.name}.`);
  };

  const val = (o: Operand, row: SqlRow): SqlValue => {
    if (o.k === "lit") return o.v;
    checkCol(o.name);
    return row[o.name] ?? null;
  };
  const evalExpr = (e: Expr, row: SqlRow): boolean => {
    switch (e.k) {
      case "and":
        return evalExpr(e.a, row) && evalExpr(e.b, row);
      case "or":
        return evalExpr(e.a, row) || evalExpr(e.b, row);
      case "not":
        return !evalExpr(e.a, row);
      case "isnull": {
        const v = val(e.l, row);
        return e.neg ? v !== null : v === null;
      }
      case "like": {
        const v = val(e.l, row);
        const ok = v !== null && likeToRegex(e.pattern).test(String(v));
        return e.neg ? !ok : ok;
      }
      case "in": {
        const v = norm(val(e.l, row));
        const ok = e.list.some((o) => norm(val(o, row)) === v);
        return e.neg ? !ok : ok;
      }
      case "cmp": {
        const a = norm(val(e.l, row));
        const b = norm(val(e.r, row));
        if (a === null || b === null) return false;
        if (typeof a !== typeof b) throw new SqlError("Comparação entre texto e número — confira as aspas.");
        switch (e.op) {
          case "=":
            return a === b;
          case "<>":
            return a !== b;
          case "<":
            return a < b;
          case "<=":
            return a <= b;
          case ">":
            return a > b;
          default:
            return a >= b;
        }
      }
    }
  };

  let rows = table.rows.filter((r) => (q.where ? evalExpr(q.where, r) : true));
  q.order.forEach((o) => checkCol(o.col));
  if (q.order.length) {
    rows = [...rows].sort((x, y) => {
      for (const o of q.order) {
        const a = norm(x[o.col] ?? null);
        const b = norm(y[o.col] ?? null);
        if (a === b) continue;
        if (a === null) return 1;
        if (b === null) return -1;
        return (a < b ? -1 : 1) * (o.desc ? -1 : 1);
      }
      return 0;
    });
  }
  if (q.limit !== null) rows = rows.slice(0, q.limit);
  const columns = q.columns === "*" ? colNames : q.columns;
  columns.forEach(checkCol);
  return { columns, rows: rows.map((r) => columns.map((c) => r[c] ?? null)) };
}
