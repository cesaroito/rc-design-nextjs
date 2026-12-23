// Uso: node infra/open-data/build-expenses.mjs [ano]
// Sem o ano, usa a regra de snapshot.mjs.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { aggregate, parseCsv } from "./aggregate.mjs";
import { assertUsable, hasSameData, totalOf, yearToShow } from "./snapshot.mjs";

const year = process.argv[2] ? Number(process.argv[2]) : yearToShow();
if (!Number.isInteger(year) || year < 2009) throw new Error("Ano inválido. Exemplo: 2026");

const source = `https://www.camara.leg.br/cotas/Ano-${year}.csv.zip`;
const output = new URL("../../src/data/expenses.json", import.meta.url);
const current = JSON.parse(await readFile(output, "utf8"));
const workdir = await mkdtemp(join(tmpdir(), "rino-expenses-"));

try {
  const response = await fetch(source, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`A Câmara respondeu ${response.status}.`);

  const archive = join(workdir, "expenses.zip");
  await writeFile(archive, Buffer.from(await response.arrayBuffer()));
  const csv = execFileSync("unzip", ["-p", archive], { maxBuffer: 512 * 1024 * 1024 }).toString("utf8");

  const modified = new Date(response.headers.get("last-modified") ?? Date.now());
  const next = { year, source, updatedAt: modified.toISOString().slice(0, 10), ...aggregate(parseCsv(csv)) };
  assertUsable(current, next);

  if (hasSameData(current, next)) {
    console.log("Os dados não mudaram.");
  } else {
    // Grava ao lado e troca no fim: uma falha nunca apaga o último arquivo válido.
    const temporary = new URL(`${output.href}.tmp`);
    await writeFile(temporary, `${JSON.stringify(next)}\n`);
    await rename(temporary, output);
    console.log(`${next.cells.length} agregados de ${year}, R$ ${totalOf(next).toLocaleString("pt-BR")}`);
  }
} finally {
  await rm(workdir, { recursive: true, force: true });
}
