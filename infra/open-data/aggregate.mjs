// Agregação das despesas da cota parlamentar por estado, mês e grupo.
// Nenhum nome de parlamentar, partido ou fornecedor sai deste arquivo.

export const GROUPS = ["divulgacao", "transporte", "escritorio", "outros"];

const GROUP_KEYWORDS = [
  ["divulgacao", ["DIVULGAÇÃO"]],
  ["transporte", ["PASSAGEM", "PASSAGENS", "LOCAÇÃO OU FRETAMENTO", "COMBUSTÍVEIS", "TÁXI"]],
  ["escritorio", ["ESCRITÓRIO", "TELEFONIA", "POSTAIS", "ASSINATURA", "SEGURANÇA", "CONSULTORIAS", "TOKENS"]],
];

export function groupOf(description) {
  const text = description.toUpperCase();
  return GROUP_KEYWORDS.find(([, keywords]) => keywords.some((keyword) => text.includes(keyword)))?.[0] ?? "outros";
}

const toNumber = (value) => Number((value || "0").replace(",", "."));

// Na fonte, o sinal de vlrLiquido varia por tipo de despesa. O sinal confiável é o de
// vlrDocumento, negativo apenas em estornos, como o de uma passagem cancelada.
export function netValue({ vlrDocumento, vlrLiquido }) {
  const amount = Math.abs(toNumber(vlrLiquido));
  return toNumber(vlrDocumento) < 0 ? -amount : amount;
}

// Leitor de CSV com ponto e vírgula, campos entre aspas e aspas duplicadas.
export function* parseCsv(text) {
  let header;
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i <= text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === undefined) throw new Error("CSV truncado: aspas sem fechamento.");
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (char === '"') {
      quoted = true;
    } else if (char === ";") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === undefined) {
      row.push(field);
      field = "";
      if (row.length > 1) {
        if (header) yield Object.fromEntries(header.map((name, index) => [name, row[index] ?? ""]));
        else header = row;
      }
      row = [];
    } else if (char !== "\r") {
      field += char;
    }
  }
}

export function aggregate(rows) {
  const totals = new Map();
  const byState = new Map();
  let excluded = 0;

  for (const row of rows) {
    const value = netValue(row);
    // "NA" reúne lideranças partidárias, que não pertencem a um estado.
    if (!/^[A-Z]{2}$/.test(row.sgUF) || row.sgUF === "NA") {
      excluded += value;
      continue;
    }
    const key = `${row.sgUF}|${row.numMes}|${groupOf(row.txtDescricao)}`;
    totals.set(key, (totals.get(key) ?? 0) + value);
    byState.set(row.sgUF, (byState.get(row.sgUF) ?? 0) + value);
  }

  const states = [...byState].sort((a, b) => b[1] - a[1]).map(([state]) => state);
  const cells = [...totals]
    .map(([key, value]) => {
      const [state, month, group] = key.split("|");
      return [states.indexOf(state), Number(month) - 1, GROUPS.indexOf(group), Math.round(value)];
    })
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

  return { states, groups: GROUPS, cells, excluded: Math.round(excluded) };
}
