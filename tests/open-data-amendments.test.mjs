import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateAmendments, assertUsable, recipientOf } from '../infra/open-data/amendments.mjs';
import { loadModule, readJson } from './load-module.mjs';

const register = readJson('../src/data/municipalities.json');
const snapshot = readJson('../src/data/amendments.json');
const expenses = loadModule('../src/lib/open-data/expenses.ts', { '@/data/expenses.json': readJson('../src/data/expenses.json') });
const states = loadModule('../src/lib/open-data/states.ts', { '@/data/brazil-states.json': readJson('../src/data/brazil-states.json'), './expenses': expenses });
const amendments = loadModule('../src/lib/open-data/amendments.ts', { '@/data/amendments.json': snapshot, '@/data/municipalities.json': register, './expenses': expenses, './states': states });

const places = [[1, 'Embu das Artes', 'SP', 0, 0, 100], [2, 'Macapá', 'AP', 0, 0, 100]];
const row = (fields) => ({ 'Ano/Mês': '202503', 'Código do Favorecido': '11111111000100', 'Natureza Jurídica': 'Município', 'UF Favorecido': 'AP', 'Município Favorecido': 'MACAPÁ', 'Valor Recebido': '1.000,00', ...fields });

test('payments are grouped by city, year and recipient', () => {
  const result = aggregateAmendments([
    row({}),
    row({ 'Valor Recebido': '-200,00' }),
    row({ 'Ano/Mês': '202601', 'Natureza Jurídica': 'Associação Privada', 'Valor Recebido': '5000,00' }),
    row({ 'UF Favorecido': 'SP', 'Município Favorecido': 'EMBU', 'Valor Recebido': '3000,00' }),
    row({ 'Ano/Mês': '202412', 'Valor Recebido': '9000,00' }),
  ], places);
  assert.deepEqual(result.years, [2025, 2026]);
  assert.deepEqual(result.values, [[3, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 5]]);
});

test('paying banks and unknown cities stay off the map but are counted', () => {
  const result = aggregateAmendments([row({ 'Código do Favorecido': '00000000000191', 'Valor Recebido': '4000,00' }), row({ 'Município Favorecido': 'SEM INFORMAÇÃO', 'Valor Recebido': '2000,00' })], places);
  assert.deepEqual(result.unlocated, [6]);
  assert.deepEqual(result.values.flat(), [0, 0, 0, 0, 0, 0]);
});

test('the legal nature defines who received the money', () => {
  assert.equal(recipientOf('Fundo Público da Administração Direta Municipal'), 0);
  assert.equal(recipientOf('Órgão Público do Poder Executivo Estadual ou do Distrito Federal'), 1);
  assert.equal(recipientOf('Estado ou Distrito Federal'), 1);
  assert.equal(recipientOf('Sociedade Empresária Limitada'), 2);
});

test('the published file covers the country and an incomplete one is rejected', () => {
  assert.equal(register.length, snapshot.values.length);
  assert.doesNotThrow(() => assertUsable(snapshot, snapshot));
  assert.throws(() => assertUsable(snapshot, { ...snapshot, values: snapshot.values.map((row) => row.map((value) => value * 0.8)) }), /caiu/);
  assert.throws(() => assertUsable(null, { ...snapshot, unlocated: [9e9] }), /sem município/);
});

test('city, state and country totals agree', () => {
  const filter = { metric: 'total', recipient: null, year: null };
  const country = amendments.sumOf(filter);
  const byCity = amendments.cityValues(filter).reduce((sum, value) => sum + value, 0);
  const byState = amendments.rankAmendmentStates(filter).reduce((sum, { value }) => sum + value, 0);
  assert.equal(byCity, country);
  assert.equal(byState, country);
  assert.equal(amendments.statePeople.reduce((sum, people) => sum + people, 0), 203_080_756);
  const byYear = snapshot.years.reduce((sum, year) => sum + amendments.sumOf({ recipient: null, year }), 0);
  assert.equal(byYear, country);
});

test('the search ignores accents and keeps the ranking position', () => {
  const ranking = amendments.rankCities(amendments.cityValues({ metric: 'total', recipient: 0, year: null }), null);
  const [found] = amendments.searchCities(ranking, 'macapa');
  assert.equal(amendments.cities[found.city].name, 'Macapá');
  assert.equal(ranking[found.position - 1].city, found.city);
});
