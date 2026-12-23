import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
export const readJson = (path) => JSON.parse(read(path));

// Carrega um módulo TypeScript do site com as dependências informadas.
export function loadModule(path, modules) {
  const exports = {};
  const { outputText } = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } });
  vm.runInNewContext(outputText, { exports, require: (name) => modules[name] });
  return exports;
}
