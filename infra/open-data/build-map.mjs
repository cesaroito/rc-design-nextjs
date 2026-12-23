// Uso: node infra/open-data/build-map.mjs
// Converte a malha de estados do IBGE em um arquivo compacto. Só precisa rodar de novo se a malha mudar.
import { writeFile } from "node:fs/promises";

const SOURCE = "https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF";
const STATE_CODES = {
  11: "RO", 12: "AC", 13: "AM", 14: "RR", 15: "PA", 16: "AP", 17: "TO", 21: "MA", 22: "PI", 23: "CE", 24: "RN", 25: "PB", 26: "PE", 27: "AL",
  28: "SE", 29: "BA", 31: "MG", 32: "ES", 33: "RJ", 35: "SP", 41: "PR", 42: "SC", 43: "RS", 50: "MS", 51: "MT", 52: "GO", 53: "DF",
};
// O mapa cabe em um quadrado de 1000 unidades, centrado na origem.
const SIZE = 1000;
const MIN_ISLAND_AREA = 25;

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`O IBGE respondeu ${response.status}.`);
const { features } = await response.json();

const polygonsOf = ({ type, coordinates }) => (type === "MultiPolygon" ? coordinates : [coordinates]);
const area = (ring) => Math.abs(ring.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = ring[(index + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0)) / 2;

// Projeção equirretangular ajustada à latitude média do país.
const west = -74, east = -34.7, south = -33.8, north = 5.3;
const shrink = Math.cos((((south + north) / 2) * Math.PI) / 180);
const scale = SIZE / Math.max((east - west) * shrink, north - south);
const project = ([longitude, latitude]) => [
  Math.round((longitude - (west + east) / 2) * shrink * scale),
  Math.round((latitude - (south + north) / 2) * scale),
];

function compactRing(ring) {
  const points = ring.map(project).filter(([x, y], index, all) => index === 0 || x !== all[index - 1][0] || y !== all[index - 1][1]);
  const [first, last] = [points[0], points.at(-1)];
  return first[0] === last[0] && first[1] === last[1] ? points.slice(0, -1) : points;
}

const states = Object.fromEntries(features.map(({ properties, geometry }) => {
  const polygons = polygonsOf(geometry).map((rings) => rings.map(compactRing).filter((ring) => ring.length > 2));
  // Ilhas oceânicas ficam de fora: são pequenas demais para esta escala.
  const visible = polygons.filter(([outline]) => outline && area(outline) >= MIN_ISLAND_AREA);
  return [STATE_CODES[properties.codarea], visible.map((rings) => rings.map((ring) => ring.flat()))];
}));

if (Object.keys(states).length !== 27) throw new Error("A malha não trouxe os 27 estados.");
await writeFile(new URL("../../src/data/brazil-states.json", import.meta.url), `${JSON.stringify(states)}\n`);
console.log(Object.entries(states).map(([state, polygons]) => `${state}:${polygons.length}/${polygons.reduce((sum, rings) => sum + rings.length, 0)}`).join(" "));
