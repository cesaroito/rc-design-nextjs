import type { Locale } from "@/lib/i18n/routes";
import snapshot from "@/data/population.json";
import { formatNumber } from "./expenses";
import { states } from "./states";

// Estado escolhido; nulo é o Brasil todo.
export type Scope = number | null;

const ROW_HEIGHT = (snapshot.hexagonWidth * Math.sqrt(3)) / 2;
const CELL_AREA = 100;
const stateCodes = Object.keys(snapshot.states);
const stateIndexes = stateCodes.map((code) => states.findIndex((state) => state.code === code));

const xOf = (column: number, row: number) => (column + (row % 2 === 0 ? 0 : 0.5)) * snapshot.hexagonWidth;

export const censusYear = snapshot.year;
export const hexagonWidth = snapshot.hexagonWidth;

// Posição na mesma escala do mapa dos estados. A densidade é em habitantes por km².
export const hexagons = snapshot.hexagons.map(([column, row, state, people, cells]) => ({
  column,
  row,
  x: xOf(column, row),
  y: row * ROW_HEIGHT,
  state: stateIndexes[state],
  people,
  cells,
  density: people / (cells * CELL_AREA),
}));

const hexagonsByPlace = new Map(hexagons.map((hexagon, index) => [`${hexagon.column},${hexagon.row}`, index]));

// Índice do hexágono que contém um ponto do mapa, ou nada fora do território.
export function hexagonAt(x: number, y: number) {
  const nearestRow = Math.round(y / ROW_HEIGHT);
  let nearest = { distance: Infinity, key: "" };
  for (const row of [nearestRow - 1, nearestRow, nearestRow + 1]) {
    const column = Math.round((x - xOf(0, row)) / hexagonWidth);
    const distance = Math.hypot(x - xOf(column, row), y - row * ROW_HEIGHT);
    if (distance < nearest.distance) nearest = { distance, key: `${column},${row}` };
  }
  return hexagonsByPlace.get(nearest.key);
}

export const capitals = snapshot.capitals.map(([name, column, row], index) => ({
  name: String(name),
  state: stateIndexes[index],
  hexagon: hexagonsByPlace.get(`${column},${row}`) ?? 0,
}));

export interface Profile {
  people: number;
  area: number;
  density: number;
}

const profileOf = (people: number, area: number): Profile => ({ people, area, density: people / area });
const official = Object.values(snapshot.states);

// Totais oficiais do Censo por estado, na ordem de `states`, e do país.
export const stateProfiles = states.map(({ code }) => {
  const [people, area] = official[stateCodes.indexOf(code)];
  return profileOf(people, area);
});
const countryProfile = profileOf(official.reduce((sum, [people]) => sum + people, 0), official.reduce((sum, [, area]) => sum + area, 0));

export const profileFor = (scope: Scope) => (scope === null ? countryProfile : stateProfiles[scope]);

const isInScope = (scope: Scope) => ({ state }: { state: number }) => scope === null || state === scope;

export const highestDensity = (scope: Scope) => Math.max(...hexagons.filter(isInScope(scope)).map(({ density }) => density));

// Do lugar mais denso ao menos denso: a parte da população somada antes de cada hexágono.
// Fora do recorte o valor é 2, acima de qualquer parte possível.
export function populationRanks(scope: Scope) {
  const ordered = hexagons.map((hexagon, index) => ({ ...hexagon, index })).filter(isInScope(scope)).sort((a, b) => b.density - a.density);
  const total = ordered.reduce((sum, { people }) => sum + people, 0);
  const ranks = new Float32Array(hexagons.length).fill(2);
  let accumulated = 0;
  for (const { index, people } of ordered) {
    ranks[index] = accumulated / total;
    accumulated += people;
  }
  return ranks;
}

// Parte do território ocupada pelos lugares mais densos que somam a parte escolhida da população.
export function territoryShare(ranks: Float32Array, share: number) {
  let [occupied, total] = [0, 0];
  hexagons.forEach(({ cells }, index) => {
    if (ranks[index] > 1) return;
    total += cells;
    if (ranks[index] < share) occupied += cells;
  });
  return occupied / total;
}

export const rankByDensity = () => stateProfiles.map(({ density }, state) => ({ state, value: density })).sort((a, b) => b.value - a.value);

const digitsFor = (value: number) => (value < 10 ? 1 : 0);

export const formatDensity = (value: number, locale: Locale) => `${formatNumber(value, locale, digitsFor(value))} ${locale === "en" ? "people/km²" : "hab/km²"}`;

export function formatPercent(share: number, locale: Locale) {
  const percent = share * 100;
  return `${formatNumber(percent, locale, percent < 10 ? 1 : 0)}%`;
}
