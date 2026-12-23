import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule, readJson } from './load-module.mjs';

const expenses = loadModule('../src/lib/open-data/expenses.ts', { '@/data/expenses.json': readJson('../src/data/expenses.json') });
const { states, stateValue, monthSteps, rankStates, scaleMaximum } = loadModule('../src/lib/open-data/states.ts', {
  '@/data/brazil-states.json': readJson('../src/data/brazil-states.json'),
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
