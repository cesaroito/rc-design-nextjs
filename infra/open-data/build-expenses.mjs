// Uso: node infra/open-data/build-expenses.mjs 2026
import { execFileSync } from "node:child_process";
import { mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { aggregate, parseCsv } from "./aggregate.mjs";

const MIN_STATES = 27;
const year = Number(process.argv[2]);
if (!Number.isInteger(year) || year < 2009) throw new Error("Informe o ano. Exemplo: 2026");

const source = `https://www.camara.leg.br/cotas/Ano-${year}.csv.zip`;
const output = new URL(`../../src/data/expenses-${year}.json`, import.meta.url);
const workdir = await mkdtemp(join(tmpdir(), "rino-expenses-"));

try {
  const response = await fetch(source);
  if (!response.ok) throw new Error(`A Câmara respondeu ${response.status}.`);

  const archive = join(workdir, "expenses.zip");
  await writeFile(archive, Buffer.from(await response.arrayBuffer()));
  const csv = execFileSync("unzip", ["-p", archive], { maxBuffer: 512 * 1024 * 1024 }).toString("utf8");

  const result = aggregate(parseCsv(csv));
  if (result.states.length !== MIN_STATES) {
    throw new Error(`Esperava ${MIN_STATES} unidades da federação, recebi ${result.states.length}.`);
  }

  // Grava ao lado e troca no fim: uma falha nunca apaga o último arquivo válido.
  const modified = new Date(response.headers.get("last-modified") ?? Date.now());
  const temporary = new URL(`${output.href}.tmp`);
  const data = { year, source, updatedAt: modified.toISOString().slice(0, 10), ...result };
  await writeFile(temporary, `${JSON.stringify(data)}\n`);
  await rename(temporary, output);

  const total = result.cells.reduce((sum, cell) => sum + cell[3], 0);
  console.log(`${result.cells.length} agregados, R$ ${total.toLocaleString("pt-BR")}`);
} finally {
  await rm(workdir, { recursive: true, force: true });
}
