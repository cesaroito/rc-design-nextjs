import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
function load(path, modules) {
  const exports = {};
  const { outputText } = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } });
  vm.runInNewContext(outputText, { exports, require: (name) => modules[name] });
  return exports;
}

const snapshot = JSON.parse(read('../src/data/expenses.json'));
const expenses = load('../src/lib/open-data/expenses.ts', { '@/data/expenses.json': snapshot });
const { states, stateValue, monthSteps, rankStates, scaleMaximum } = load('../src/lib/open-data/states.ts', {
  '@/data/brazil-states.json': JSON.parse(read('../src/data/brazil-states.json')),
  './expenses': expenses,
});
const year = { metric: 'total', group: null, month: null };

test('every state has a name, an outline and seats that add up to 513', () => {
  assert.equal(states.length, 27);
  assert.ok(states.every(({ name, polygons }) => name && polygons.length > 0));
  assert.equal(states.reduce((sum, { seats }) => sum + seats, 0), 513);
});

test('the map adds up to the same total as the home chart', () => {
  const total = states.reduce((sum, _, state) => sum + stateValue(state, year), 0);
  assert.equal(Math.round(total), expenses.totalOf(null));
});

test('month bands end at the top of the tower and never go down', () => {
  states.forEach((_, state) => {
    const steps = monthSteps(state, year);
    assert.ok(Math.abs(steps.at(-1) - 1) < 1e-9);
    assert.ok(steps.every((step, index) => index === 0 || step >= steps[index - 1]));
  });
});

test('the ranking is ordered and no month exceeds the shared scale', () => {
  const ranking = rankStates({ ...year, metric: 'perSeat' });
  assert.ok(ranking.every(({ value }, index) => index === 0 || value <= ranking[index - 1].value));
  const largest = Math.max(...Array.from({ length: 12 }, (_, month) => rankStates({ ...year, month })[0].value));
  assert.equal(scaleMaximum({ ...year, month: 0 }), largest);
});
