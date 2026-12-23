// Uso: node infra/open-data/build-population.mjs
// Resume a grade estatística do Censo 2022 em hexágonos. Só precisa rodar de novo se o IBGE revisar a grade.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { centerOf, groupCells, HEXAGON_WIDTH } from "./hexagons.mjs";
import { project } from "./projection.mjs";

const GRID = "https://geoftp.ibge.gov.br/recortes_para_fins_estatisticos/grade_estatistica/censo_2022/grade_10km/BR10KM_20251002.zip";
const STATES = "https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93|6318?localidades=N3[all]";
const OUTLINES = new URL("../../src/data/brazil-states.json", import.meta.url);
const OUTPUT = new URL("../../src/data/population.json", import.meta.url);
const STATE_CODES = [
  "RO", "AC", "AM", "RR", "PA", "AP", "TO", "MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA", "MG", "ES", "RJ", "SP", "PR", "SC", "RS", "MS", "MT", "GO", "DF",
];

// Código do IBGE da capital de cada estado, na mesma ordem.
const CAPITALS = [
  1100205, 1200401, 1302603, 1400100, 1501402, 1600303, 1721000, 2111300, 2211001, 2304400, 2408102, 2507507, 2611606, 2704302,
  2800308, 2927408, 3106200, 3205309, 3304557, 3550308, 4106902, 4205407, 4314902, 5002704, 5103403, 5208707, 5300108,
];
// O centro do município pode ficar longe da cidade: a etiqueta vai para o hexágono mais populoso em volta.
const CAPITAL_RADIUS = 24;

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`O IBGE respondeu ${response.status}.`);
  return response;
}

// Tabela dBase: a coluna TOTAL traz a população de cada célula.
function readPeople(table) {
  const [count, headerSize, recordSize] = [table.readUInt32LE(4), table.readUInt16LE(8), table.readUInt16LE(10)];
  let start = 1;
  for (let field = 32; table[field] !== 0x0d; field += 32) {
    const [name] = table.toString("latin1", field, field + 11).split("\0");
    const size = table[field + 16];
    if (name === "TOTAL") {
      return Array.from({ length: count }, (_, row) => Number(table.toString("latin1", headerSize + row * recordSize + start, headerSize + row * recordSize + start + size)));
    }
    start += size;
  }
  throw new Error("A grade não tem a coluna TOTAL.");
}

// Formas (shapefile): o centro da célula é o centro do seu retângulo envolvente.
function readCenters(shapes) {
  const centers = [];
  for (let record = 100; record < shapes.length; record += 8 + shapes.readInt32BE(record + 4) * 2) {
    const [west, south, east, north] = [12, 20, 28, 36].map((offset) => shapes.readDoubleLE(record + offset));
    centers.push([(west + east) / 2, (south + north) / 2]);
  }
  return centers;
}

const workdir = await mkdtemp(join(tmpdir(), "rino-population-"));
try {
  const archive = join(workdir, "grid.zip");
  await writeFile(archive, Buffer.from(await (await download(GRID)).arrayBuffer()));
  const extract = (pattern) => execFileSync("unzip", ["-p", archive, pattern], { maxBuffer: 256 * 1024 * 1024 });
  const people = readPeople(extract("*.dbf"));
  const centers = readCenters(extract("*.shp"));
  if (people.length !== centers.length) throw new Error("A tabela e as formas da grade não combinam.");

  const outlines = JSON.parse(await readFile(OUTLINES, "utf8"));
  const hexagons = groupCells(centers.map((center, cell) => ({ point: project(center), people: people[cell] })), outlines);

  const [population, area] = await (await download(STATES)).json();
  const valuesOf = ({ resultados }) => resultados[0].series.map(({ serie }) => Number(serie["2022"]));
  const [residents, areas] = [valuesOf(population), valuesOf(area)];

  const capitals = await Promise.all(CAPITALS.map(async (id, index) => {
    const base = "https://servicodados.ibge.gov.br/api";
    const [{ nome }, [{ centroide }]] = await Promise.all([
      download(`${base}/v1/localidades/municipios/${id}`).then((response) => response.json()),
      download(`${base}/v3/malhas/municipios/${id}/metadados`).then((response) => response.json()),
    ]);
    const [x, y] = project([centroide.longitude, centroide.latitude]);
    const nearby = hexagons.filter(({ state, column, row }) => {
      const [hexagonX, hexagonY] = centerOf(column, row);
      return state === STATE_CODES[index] && Math.hypot(hexagonX - x, hexagonY - y) < CAPITAL_RADIUS;
    });
    const { column, row } = nearby.reduce((best, hexagon) => (hexagon.people > best.people ? hexagon : best));
    return [nome, column, row];
  }));

  const total = hexagons.reduce((sum, hexagon) => sum + hexagon.people, 0);
  const official = residents.reduce((sum, value) => sum + value, 0);
  if (Math.abs(total / official - 1) > 0.005) throw new Error(`A grade soma ${total} pessoas; o Censo, ${official}.`);

  const sorted = hexagons.sort((a, b) => a.row - b.row || a.column - b.column);
  await writeFile(OUTPUT, `${JSON.stringify({
    year: 2022,
    hexagonWidth: HEXAGON_WIDTH,
    states: Object.fromEntries(STATE_CODES.map((code, index) => [code, [residents[index], Math.round(areas[index])]])),
    // Nome, coluna e linha, na ordem dos estados.
    capitals,
    // Coluna, linha, estado, pessoas e células de 100 km².
    hexagons: sorted.map(({ column, row, state, people: count, cells }) => [column, row, STATE_CODES.indexOf(state), count, cells]),
  })}\n`);
  console.log(`${hexagons.length} hexágonos, ${total.toLocaleString("pt-BR")} pessoas (Censo: ${official.toLocaleString("pt-BR")})`);
} finally {
  await rm(workdir, { recursive: true, force: true });
}
