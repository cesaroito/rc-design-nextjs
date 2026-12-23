// Agregação das emendas parlamentares por município, ano e tipo de recebedor.
// Nenhum nome de parlamentar, partido, empresa ou pessoa sai deste arquivo.

// Até agosto de 2024, os repasses às cidades eram registrados em Brasília, no banco pagador.
export const FIRST_YEAR = 2025;
export const RECIPIENTS = ["prefeituras", "estados", "outros"];

// Raiz do CNPJ do Banco do Brasil, da Caixa e do BRB: eles repassam o dinheiro, não são o destino.
const PAYING_BANKS = ["00000000", "00360305", "00000208"];

// Nomes que o Portal da Transparência escreve de outra forma. À direita, o nome no IBGE.
const ALIASES = {
  "BA|Muquém de São Francisco": "Muquém do São Francisco",
  "BA|Santa Teresinha": "Santa Terezinha",
  "CE|Itapagé": "Itapajé",
  "MA|Governador Edison Lobão": "Governador Edson Lobão",
  "MG|Barão de Monte Alto": "Barão do Monte Alto",
  "MG|Brasópolis": "Brazópolis",
  "MG|Dona Eusébia": "Dona Euzébia",
  "MG|São Thomé das Letras": "São Tomé das Letras",
  "MT|Poxoréo": "Poxoréu",
  "MT|Santo Antônio do Leverger": "Santo Antônio de Leverger",
  "PA|Eldorado dos Carajás": "Eldorado do Carajás",
  "PA|Santa Isabel do Pará": "Santa Izabel do Pará",
  "PB|Seridó": "São Vicente do Seridó",
  "PE|Iguaraci": "Iguaracy",
  "RJ|Trajano de Morais": "Trajano de Moraes",
  "RN|Açu": "Assú",
  "RN|Arês": "Arez",
  "RN|Augusto Severo": "Campo Grande",
  "RN|Presidente Juscelino": "Serra Caiada",
  "RR|São Luiz": "São Luiz do Anauá",
  "SE|Amparo de São Francisco": "Amparo do São Francisco",
  "SE|Gracho Cardoso": "Graccho Cardoso",
  "SP|Embu": "Embu das Artes",
  "SP|Florínia": "Florínea",
  "SP|São Luís do Paraitinga": "São Luiz do Paraitinga",
  "TO|Fortaleza do Tabocão": "Tabocão",
};

const keyOf = (state, name) => `${state}|${name.normalize("NFD").replace(/[^a-z]/gi, "").toUpperCase()}`;
const aliases = new Map(Object.entries(ALIASES).map(([source, name]) => {
  const [state, original] = source.split("|");
  return [keyOf(state, original), keyOf(state, name)];
}));

export function recipientOf(legalNature) {
  if (legalNature === "Município" || legalNature.includes("Municipal")) return 0;
  return legalNature.includes("Estad") ? 1 : 2;
}

const toNumber = (value) => Number((value || "0").replaceAll(".", "").replace(",", "."));

export function aggregateAmendments(rows, municipalities) {
  const places = new Map(municipalities.map(([, name, state], index) => [keyOf(state, name), index]));
  const totals = new Map();
  const unlocated = new Map();
  let lastMonth = "";

  for (const row of rows) {
    const month = row["Ano/Mês"];
    const year = Number(month.slice(0, 4));
    if (!(year >= FIRST_YEAR)) continue;
    if (month > lastMonth) lastMonth = month;

    const value = toNumber(row["Valor Recebido"]);
    const key = keyOf(row["UF Favorecido"], row["Município Favorecido"]);
    const place = places.get(aliases.get(key) ?? key);
    if (place === undefined || PAYING_BANKS.includes(row["Código do Favorecido"].slice(0, 8))) {
      unlocated.set(year, (unlocated.get(year) ?? 0) + value);
      continue;
    }
    const cell = `${place}|${year}|${recipientOf(row["Natureza Jurídica"])}`;
    totals.set(cell, (totals.get(cell) ?? 0) + value);
  }

  const years = Array.from({ length: Number(lastMonth.slice(0, 4)) - FIRST_YEAR + 1 }, (_, index) => FIRST_YEAR + index);
  return {
    years,
    lastMonth,
    // Milhares de reais sem município conhecido, por ano.
    unlocated: years.map((year) => Math.round((unlocated.get(year) ?? 0) / 1000)),
    // Milhares de reais por município, na ordem do cadastro: para cada ano, os três tipos de recebedor.
    values: municipalities.map((_, place) =>
      years.flatMap((year) => RECIPIENTS.map((_, recipient) => Math.round((totals.get(`${place}|${year}|${recipient}`) ?? 0) / 1000)))),
  };
}

const sum = (values) => values.reduce((total, value) => total + value, 0);
export const locatedTotal = ({ values }) => sum(values.map(sum));

// Um arquivo incompleto na fonte não pode chegar ao site.
export function assertUsable(current, next) {
  const located = locatedTotal(next);
  const reached = next.values.filter((row) => sum(row) > 0).length;
  if (!next.values.flat().every(Number.isFinite)) throw new Error("Há valores inválidos.");
  if (reached < next.values.length * 0.95) throw new Error(`Só ${reached} municípios têm valores.`);
  if (sum(next.unlocated) > located * 0.03) throw new Error("Há valores demais sem município. Confira os nomes e os bancos.");
  if (current && located < locatedTotal(current) * 0.9) throw new Error("O total caiu mais de 10%. Confira a fonte antes de publicar.");
}
