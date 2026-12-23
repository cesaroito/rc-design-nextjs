import test from 'node:test';
import assert from 'node:assert/strict';
import { assertUsable, hasSameData, yearToShow } from '../infra/open-data/snapshot.mjs';

const states = Array.from({ length: 27 }, (_, index) => `E${index}`);
const snapshot = (value, fields) => ({ year: 2026, states, cells: [[0, 0, 0, value]], ...fields });

test('the current year only replaces the previous one from July on', () => {
  assert.equal(yearToShow(new Date('2026-12-23T12:00:00Z')), 2026);
  assert.equal(yearToShow(new Date('2027-01-04T12:00:00Z')), 2026);
  assert.equal(yearToShow(new Date('2027-06-30T12:00:00Z')), 2026);
  assert.equal(yearToShow(new Date('2027-07-01T12:00:00Z')), 2027);
});

test('incomplete or shrunken files are rejected', () => {
  assert.throws(() => assertUsable(snapshot(100), snapshot(100, { states: ['SP'] })), /27/);
  assert.throws(() => assertUsable(snapshot(100), snapshot(80)), /caiu/);
  assert.throws(() => assertUsable(snapshot(100), snapshot(Number.NaN)), /inválido/);
  assert.throws(() => assertUsable(snapshot(100), snapshot(100, { cells: [[0, -1, 0, 100]] })), /inválido/);
});

test('small corrections and a new year are accepted', () => {
  assert.doesNotThrow(() => assertUsable(snapshot(100), snapshot(95)));
  assert.doesNotThrow(() => assertUsable(snapshot(100), snapshot(40, { year: 2027 })));
});

test('a new file date alone does not count as new data', () => {
  assert.equal(hasSameData(snapshot(100, { updatedAt: '2026-12-22' }), snapshot(100, { updatedAt: '2026-12-23' })), true);
  assert.equal(hasSameData(snapshot(100), snapshot(101)), false);
});
