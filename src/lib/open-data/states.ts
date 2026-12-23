import outlines from "@/data/brazil-states.json";
import { expenseGroups, expenses, MONTH_COUNT, type GroupFilter } from "./expenses";

export type Metric = "total" | "perSeat";

export interface MapFilter {
  metric: Metric;
  group: GroupFilter;
  // Nulo mostra o ano todo.
  month: number | null;
}

const details: Record<string, [name: string, seats: number]> = {
  AC: ["Acre", 8], AL: ["Alagoas", 9], AM: ["Amazonas", 8], AP: ["Amapá", 8], BA: ["Bahia", 39], CE: ["Ceará", 22], DF: ["Distrito Federal", 8],
  ES: ["Espírito Santo", 10], GO: ["Goiás", 17], MA: ["Maranhão", 18], MG: ["Minas Gerais", 53], MS: ["Mato Grosso do Sul", 8], MT: ["Mato Grosso", 8],
  PA: ["Pará", 17], PB: ["Paraíba", 12], PE: ["Pernambuco", 25], PI: ["Piauí", 10], PR: ["Paraná", 30], RJ: ["Rio de Janeiro", 46],
  RN: ["Rio Grande do Norte", 8], RO: ["Rondônia", 8], RR: ["Roraima", 8], RS: ["Rio Grande do Sul", 31], SC: ["Santa Catarina", 16],
  SE: ["Sergipe", 8], SP: ["São Paulo", 70], TO: ["Tocantins", 8],
};

// Cada polígono é uma lista de anéis; cada anel, uma sequência x, y, x, y. O mapa vai de -500 a 500.
type Polygon = number[][];

export interface BrazilState {
  code: string;
  name: string;
  seats: number;
  polygons: Polygon[];
}

// Na mesma ordem do arquivo de despesas: a posição identifica o estado em toda a página.
export const states: BrazilState[] = expenses.states.map((code) => {
  const [name, seats] = details[code];
  return { code, name, seats, polygons: (outlines as Record<string, Polygon[]>)[code] };
});

const slot = (state: number, month: number, group: number) => (state * MONTH_COUNT + month) * expenseGroups.length + group;
const cube = new Float64Array(states.length * MONTH_COUNT * expenseGroups.length);
for (const { state, month, group, value } of expenses.cells) cube[slot(state, month, group)] = value;

export function stateValue(state: number, { metric, group, month }: MapFilter) {
  let total = 0;
  for (let m = 0; m < MONTH_COUNT; m++) {
    if (month !== null && month !== m) continue;
    for (let g = 0; g < expenseGroups.length; g++) {
      if (group === null || group === g) total += cube[slot(state, m, g)];
    }
  }
  return metric === "perSeat" ? total / states[state].seats : total;
}

export const monthlyValues = (state: number, filter: Omit<MapFilter, "month">) =>
  Array.from({ length: MONTH_COUNT }, (_, month) => stateValue(state, { ...filter, month }));

// Fração do valor do ano acumulada até o fim de cada mês. Em um mês isolado não há divisão.
export function monthSteps(state: number, filter: MapFilter) {
  if (filter.month !== null) return new Array<number>(MONTH_COUNT).fill(1);
  const values = monthlyValues(state, filter).map((value) => Math.max(value, 0));
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  let accumulated = 0;
  return values.map((value) => (accumulated += value) / total);
}

// Ao navegar pelos meses, a escala é a do maior mês do ano. Assim as alturas podem ser comparadas entre eles.
export function scaleMaximum({ month, ...filter }: MapFilter) {
  const values = states.flatMap((_, state) => (month === null ? stateValue(state, { ...filter, month }) : monthlyValues(state, filter)));
  return Math.max(...values, 1);
}

export function rankStates(filter: MapFilter) {
  return states.map((_, state) => ({ state, value: stateValue(state, filter) })).sort((a, b) => b.value - a.value);
}
