import type { Locale } from "@/lib/i18n/routes";
import snapshot from "@/data/expenses.json";

export const REAIS_PER_POINT = 20_000;

export const months: Record<Locale, string[]> = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
export const MONTH_COUNT = 12;

// A ordem é a dos grupos no arquivo. As cores são variáveis de globals.css, uma por tema.
export const expenseGroups = [
  { label: { pt: "Divulgação", en: "Outreach" }, color: "--data-outreach" },
  { label: { pt: "Transporte", en: "Transport" }, color: "--data-transport" },
  { label: { pt: "Escritório e serviços", en: "Office and services" }, color: "--data-office" },
  { label: { pt: "Outros", en: "Other" }, color: "--data-other" },
] as const;

export type GroupFilter = number | null;

export interface ExpenseCell {
  state: number;
  month: number;
  group: number;
  value: number;
}

export const expenses = {
  year: snapshot.year,
  updatedAt: snapshot.updatedAt,
  states: snapshot.states,
  cells: snapshot.cells.map(([state, month, group, value]): ExpenseCell => ({ state, month, group, value })),
};

const matches = (filter: GroupFilter) => (cell: ExpenseCell) => filter === null || cell.group === filter;

export function totalOf(filter: GroupFilter) {
  return expenses.cells.filter(matches(filter)).reduce((sum, cell) => sum + cell.value, 0);
}

// Uma coluna por estado e mês, inclusive as que ficaram sem despesa.
export function columnTotals(filter: GroupFilter) {
  const columns = expenses.states.flatMap((_, state) => Array.from({ length: MONTH_COUNT }, (_, month) => ({ state, month, value: 0 })));
  for (const { state, month, value } of expenses.cells.filter(matches(filter))) {
    columns[state * MONTH_COUNT + month].value += value;
  }
  return columns;
}

// Valor de cada grupo por estado, na ordem do arquivo (maior total primeiro).
export function totalsByState() {
  const totals = expenses.states.map((state) => ({ state, groups: expenseGroups.map(() => 0), total: 0 }));
  for (const { state, group, value } of expenses.cells) {
    totals[state].groups[group] += value;
    totals[state].total += value;
  }
  return totals;
}

const numberFormats = {
  pt: { language: "pt-BR", billion: " bi", million: " mi", thousand: " mil" },
  en: { language: "en-US", billion: "B", million: "M", thousand: "K" },
};

const formatters = new Map<string, Intl.NumberFormat>();

// Criar um formatador é caro; cada combinação de idioma e casas decimais é criada uma única vez.
function formatterFor(language: string, digits: number) {
  const key = `${language}-${digits}`;
  const formatter = formatters.get(key) ?? new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  formatters.set(key, formatter);
  return formatter;
}

export const formatNumber = (value: number, locale: Locale, digits = 0) => formatterFor(numberFormats[locale].language, digits).format(value);

export function formatReais(value: number, locale: Locale = "pt") {
  const { language, billion, million, thousand } = numberFormats[locale];
  const size = Math.abs(value);
  const [unit, digits, suffix] = size >= 1e9 ? [1e9, 1, billion] as const : size >= 1e6 ? [1e6, 1, million] as const : [1e3, 0, thousand] as const;
  return `R$ ${formatterFor(language, digits).format(value / unit)}${suffix}`;
}
