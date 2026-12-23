// Uso: node infra/open-data/build-amendments.mjs
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { aggregateAmendments, assertUsable, locatedTotal } from "./amendments.mjs";
import { parseCsv } from "./aggregate.mjs";

const SOURCE = "https://portaldatransparencia.gov.br/download-de-dados/emendas-parlamentares/UNICO";
const TABLE = "EmendasParlamentares_PorFavorecido.csv";
const MUNICIPALITIES = new URL("../../src/data/municipalities.json", import.meta.url);
const OUTPUT = new URL("../../src/data/amendments.json", import.meta.url);

const readJson = async (url) => JSON.parse(await readFile(url, "utf8"));
const municipalities = await readJson(MUNICIPALITIES);
const current = await readJson(OUTPUT).catch((error) => {
  if (error.code === "ENOENT") return null;
  throw error;
});
const workdir = await mkdtemp(join(tmpdir(), "rino-amendments-"));

try {
  const response = await fetch(SOURCE, { headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(240_000) });
  if (!response.ok) throw new Error(`O Portal da Transparência respondeu ${response.status}.`);
  const archive = join(workdir, "amendments.zip");
  await writeFile(archive, Buffer.from(await response.arrayBuffer()));

  const csv = execFileSync("unzip", ["-p", archive, TABLE], { maxBuffer: 512 * 1024 * 1024 }).toString("latin1");

  // As linhas são somadas durante a leitura: guardar todas passaria do limite de memória.
  const next = aggregateAmendments(parseCsv(csv), municipalities);
  assertUsable(current, next);
  if (JSON.stringify(next) === JSON.stringify({ ...current, updatedAt: undefined })) {
    console.log("Os dados não mudaram.");
  } else {
    const modified = new Date(response.headers.get("last-modified") ?? Date.now());
    // Grava ao lado e troca no fim: uma falha nunca apaga o último arquivo válido.
    const temporary = new URL(`${OUTPUT.href}.tmp`);
    await writeFile(temporary, `${JSON.stringify({ ...next, updatedAt: modified.toISOString().slice(0, 10) })}\n`);
    await rename(temporary, OUTPUT);
    console.log(`Emendas até ${next.lastMonth}: R$ ${locatedTotal(next).toLocaleString("pt-BR")} mil em municípios, R$ ${next.unlocated} mil sem localização`);
  }
} finally {
  await rm(workdir, { recursive: true, force: true });
}
