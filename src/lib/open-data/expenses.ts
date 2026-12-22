import snapshot from "@/data/expenses-2026.json";

export const REAIS_PER_POINT = 20_000;

export const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

// A ordem é a dos grupos no arquivo. As cores são variáveis de globals.css, uma por tema.
export const expenseGroups = [
  { label: "Divulgação", color: "--data-outreach" },
  { label: "Transporte", color: "--data-transport" },
  { label: "Escritório e serviços", color: "--data-office" },
  { label: "Outros", color: "--data-other" },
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
  const columns = expenses.states.flatMap((_, state) => months.map((_, month) => ({ state, month, value: 0 })));
  for (const { state, month, value } of expenses.cells.filter(matches(filter))) {
    columns[state * months.length + month].value += value;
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

const millions = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const thousands = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

export function formatReais(value: number) {
  return Math.abs(value) >= 1_000_000
    ? `R$ ${millions.format(value / 1_000_000)} mi`
    : `R$ ${thousands.format(value / 1_000)} mil`;
}
