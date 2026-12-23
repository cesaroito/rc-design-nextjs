import test from 'node:test';
import assert from 'node:assert/strict';
import { groupCells, hexagonAt, isInside } from '../infra/open-data/hexagons.mjs';
import { loadModule, readJson } from './load-module.mjs';

const outlines = readJson('../src/data/brazil-states.json');
const snapshot = readJson('../src/data/population.json');
const expenses = loadModule('../src/lib/open-data/expenses.ts', { '@/data/expenses.json': readJson('../src/data/expenses.json') });
const states = loadModule('../src/lib/open-data/states.ts', { '@/data/brazil-states.json': outlines, './expenses': expenses });
const population = loadModule('../src/lib/open-data/population.ts', { '@/data/population.json': snapshot, './expenses': expenses, './states': states });

test('the hexagons keep the Census total and cover every state', () => {
  const mapped = population.hexagons.reduce((sum, { people }) => sum + people, 0);
  const { people } = population.profileFor(null);
  assert.equal(people, 203_080_756);
  assert.ok(Math.abs(mapped / people - 1) < 0.005);
  assert.equal(new Set(population.hexagons.map(({ state }) => state)).size, 27);
});

test('each state on the map is close to its official population', () => {
  states.states.forEach((_, state) => {
    const mapped = population.hexagons.filter((hexagon) => hexagon.state === state).reduce((sum, { people }) => sum + people, 0);
    const difference = Math.abs(mapped / population.profileFor(state).people - 1);
    assert.ok(difference < 0.08, `${states.states[state].code}: ${(difference * 100).toFixed(1)}%`);
  });
});

test('a larger share of the population never takes less territory', () => {
  const ranks = population.populationRanks(null);
  const shares = [0.05, 0.25, 0.5, 0.75, 1].map((share) => population.territoryShare(ranks, share));
  assert.ok(shares.every((share, index) => index === 0 || share > shares[index - 1]));
  assert.ok(shares[2] < 0.02);
  assert.ok(shares[4] <= 1);
});

test('a scope only ranks places of the chosen state', () => {
  const ranks = population.populationRanks(3);
  population.hexagons.forEach(({ state }, index) => assert.equal(ranks[index] <= 1, state === 3));
});

test('the centre of a hexagon belongs to it, on the map and in the build', () => {
  population.hexagons.filter((_, index) => index % 500 === 0).forEach(({ x, y, column, row }) => {
    const found = population.hexagons[population.hexagonAt(x, y)];
    assert.deepEqual([found.column, found.row], [column, row]);
    assert.deepEqual(hexagonAt([x, y]), [column, row]);
  });
});

test('people in coastal cells go to the nearest hexagon on land', () => {
  const square = { XX: [[[0, 0, 40, 0, 40, 40, 0, 40]]] };
  assert.ok(isInside([20, 20], square.XX) && !isInside([60, 20], square.XX));
  const grouped = groupCells([{ point: [36, 20], people: 10 }, { point: [47, 20], people: 5 }], square);
  assert.equal(grouped.reduce((sum, { people }) => sum + people, 0), 15);
  assert.ok(grouped.every(({ state }) => state === 'XX'));
});
