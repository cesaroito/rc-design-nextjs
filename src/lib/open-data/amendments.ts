import type { Locale } from "@/lib/i18n/routes";
import snapshot from "@/data/amendments.json";
import register from "@/data/municipalities.json";
import { formatNumber, formatReais } from "./expenses";
import type { Scope } from "./population";
import { states } from "./states";

// Tipos de recebedor, na ordem do arquivo. Nulo soma todos.
export const CITY_HALLS = 0;
export const STATE_GOVERNMENTS = 1;
export const ORGANISATIONS = 2;
const RECIPIENT_COUNT = 3;
const SMALL_CITY = 20_000;

export interface AmendmentFilter {
  metric: "total" | "perPerson";
  recipient: number | null;
  // Nulo soma todos os anos.
  year: number | null;
}

export const amendmentYears = snapshot.years;
export const updatedAt = snapshot.updatedAt;
export const unlocated = snapshot.unlocated.reduce((sum, value) => sum + value * 1000, 0);

const stateIndexes = new Map(states.map(({ code }, index) => [code, index]));

// Posição na mesma escala do mapa dos estados.
export const cities = register.map(([id, name, code, x, y, people]) => ({
  id: Number(id),
  name: String(name),
  code: String(code),
  state: stateIndexes.get(String(code)) ?? 0,
  x: Number(x),
  y: Number(y),
  people: Number(people),
}));

export const statePeople = states.map((_, state) => cities.reduce((sum, city) => sum + (city.state === state ? city.people : 0), 0));

function amountOf(city: number, { recipient, year }: Omit<AmendmentFilter, "metric">) {
  let total = 0;
  snapshot.values[city].forEach((value, index) => {
    const matchesYear = year === null || snapshot.years[Math.floor(index / RECIPIENT_COUNT)] === year;
    if (matchesYear && (recipient === null || index % RECIPIENT_COUNT === recipient)) total += value;
  });
  return total * 1000;
}

export const cityValue = (city: number, { metric, ...filter }: AmendmentFilter) => amountOf(city, filter) / (metric === "perPerson" ? cities[city].people : 1);

export const cityValues = (filter: AmendmentFilter) => cities.map((_, city) => cityValue(city, filter));

export const isInScope = (city: number, scope: Scope) => scope === null || cities[city].state === scope;

export interface RankedCity {
  city: number;
  value: number;
  position: number;
}

// Da cidade que mais recebeu à que menos recebeu, dentro do recorte.
export const rankCities = (values: number[], scope: Scope): RankedCity[] =>
  values
    .map((value, city) => ({ city, value }))
    .filter(({ city }) => isInScope(city, scope))
    .sort((a, b) => b.value - a.value)
    .map((row, index) => ({ ...row, position: index + 1 }));

export function rankAmendmentStates({ metric, ...filter }: AmendmentFilter) {
  const totals = states.map(() => 0);
  cities.forEach(({ state }, city) => { totals[state] += amountOf(city, filter); });
  return totals.map((total, state) => ({ state, value: metric === "perPerson" ? total / statePeople[state] : total })).sort((a, b) => b.value - a.value);
}

export function sumOf(filter: Omit<AmendmentFilter, "metric">, scope: Scope = null) {
  return cities.reduce((sum, _, city) => sum + (isInScope(city, scope) ? amountOf(city, filter) : 0), 0);
}

// Parte da população e do valor das prefeituras que cabe às cidades pequenas.
export function smallCities() {
  const filter = { recipient: CITY_HALLS, year: null };
  const small = cities.map(({ people }, city) => ({ people, city })).filter(({ people }) => people < SMALL_CITY);
  const population = statePeople.reduce((sum, people) => sum + people, 0);
  return {
    people: small.reduce((sum, { people }) => sum + people, 0) / population,
    value: small.reduce((sum, { city }) => sum + amountOf(city, filter), 0) / sumOf(filter),
  };
}

const plainText = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const searchable = cities.map(({ name }) => plainText(name));

export function searchCities(ranking: RankedCity[], text: string) {
  const query = plainText(text.trim());
  return query ? ranking.filter(({ city }) => searchable[city].includes(query)) : ranking;
}

export const formatAmount = (value: number, metric: AmendmentFilter["metric"], locale: Locale) =>
  metric === "perPerson" ? `R$ ${formatNumber(value, locale)}` : formatReais(value, locale);
