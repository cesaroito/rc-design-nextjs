// Uso: node infra/open-data/build-municipalities.mjs
// Nome, estado, posição da sede e população de cada município. Só precisa rodar de novo se o IBGE revisar os cadastros.
import { writeFile } from "node:fs/promises";
import { project } from "./projection.mjs";

const API = "https://servicodados.ibge.gov.br/api";
const SEATS = "https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/cadastro_de_localidades_selecionadas_2010/Shapefile_SHP/BR_Localidades_2010_v1.dbf";
const OUTPUT = new URL("../../src/data/municipalities.json", import.meta.url);

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`O IBGE respondeu ${response.status}.`);
  return response;
}
const downloadJson = async (url) => (await download(url)).json();

// Tabela dBase com as localidades do país: a sede do município tem a categoria CIDADE.
function readSeats(table) {
  const [count, headerSize, recordSize] = [table.readUInt32LE(4), table.readUInt16LE(8), table.readUInt16LE(10)];
  const fields = {};
  let start = 1;
  for (let field = 32; table[field] !== 0x0d; field += 32) {
    const [name] = table.toString("latin1", field, field + 11).split("\0");
    fields[name] = [start, start + table[field + 16]];
    start += table[field + 16];
  }
  const seats = new Map();
  for (let row = 0; row < count; row++) {
    const offset = headerSize + row * recordSize;
    const read = (name) => table.toString("latin1", offset + fields[name][0], offset + fields[name][1]).trim();
    if (read("NM_CATEGOR") === "CIDADE") seats.set(read("CD_GEOCODM"), [Number(read("LONG")), Number(read("LAT"))]);
  }
  return seats;
}

// Municípios criados depois de 2010 não estão no cadastro de sedes: usa o centro do território.
async function centerOf(id) {
  const [{ centroide }] = await downloadJson(`${API}/v3/malhas/municipios/${id}/metadados`);
  return [centroide.longitude, centroide.latitude];
}

const [list, [population], table] = await Promise.all([
  downloadJson(`${API}/v1/localidades/municipios?view=nivelado`),
  downloadJson(`${API}/v3/agregados/4714/periodos/2022/variaveis/93?localidades=N6[all]`),
  download(SEATS).then(async (response) => Buffer.from(await response.arrayBuffer())),
]);
const seats = readSeats(table);
const people = new Map(population.resultados[0].series.map(({ localidade, serie }) => [localidade.id, Number(serie["2022"])]));

// Município instalado depois do Censo 2022 ainda não tem população nem mapa publicados e fica de fora.
const counted = list.filter((municipality) => people.has(String(municipality["municipio-id"])));
const municipalities = await Promise.all(counted.map(async (municipality) => {
  const id = String(municipality["municipio-id"]);
  const [x, y] = project(seats.get(id) ?? (await centerOf(id)));
  return [Number(id), municipality["municipio-nome"], municipality["UF-sigla"], Number(x.toFixed(1)), Number(y.toFixed(1)), people.get(id)];
}));
if (municipalities.length < 5570 || !municipalities.every(([, , , x, y]) => Number.isFinite(x) && Number.isFinite(y))) throw new Error("O cadastro de municípios está incompleto.");

await writeFile(OUTPUT, `${JSON.stringify(municipalities.sort(([a], [b]) => a - b))}\n`);
console.log(`${municipalities.length} municípios, ${municipalities.reduce((sum, row) => sum + row[5], 0).toLocaleString("pt-BR")} pessoas`);
