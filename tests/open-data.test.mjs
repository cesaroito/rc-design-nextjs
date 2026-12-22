import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, groupOf, netValue, parseCsv } from '../infra/open-data/aggregate.mjs';

const row = (fields) => ({ sgUF: 'SP', numMes: '1', txtDescricao: 'TELEFONIA', vlrDocumento: '100.0', vlrLiquido: '-100.0', ...fields });

test('the sign comes from the document, not from the inconsistent net value', () => {
  assert.equal(netValue({ vlrDocumento: '250.0', vlrLiquido: '-250.0' }), 250);
  assert.equal(netValue({ vlrDocumento: '1084.77', vlrLiquido: '1084.77' }), 1084.77);
  assert.equal(netValue({ vlrDocumento: '-1904.09', vlrLiquido: '-1904.09' }), -1904.09);
  assert.equal(netValue({ vlrDocumento: '446.0', vlrLiquido: '-434.0' }), 434);
});

test('descriptions map to groups and unknown ones fall into outros', () => {
  assert.equal(groupOf('PASSAGEM AÉREA - SIGEPA'), 'transporte');
  assert.equal(groupOf('SERVIÇO DE TÁXI, PEDÁGIO E ESTACIONAMENTO'), 'transporte');
  assert.equal(groupOf('SERVIÇO DE SEGURANÇA PRESTADO POR EMPRESA ESPECIALIZADA.'), 'escritorio');
  assert.equal(groupOf('DIVULGAÇÃO DA ATIVIDADE PARLAMENTAR.'), 'divulgacao');
  assert.equal(groupOf('CATEGORIA NOVA'), 'outros');
});

test('refunds reduce the total and party leaderships are kept apart', () => {
  const result = aggregate([row(), row({ vlrDocumento: '-30.0', vlrLiquido: '-30.0' }), row({ sgUF: 'RJ', vlrLiquido: '-500.0' }), row({ sgUF: 'NA' })]);
  assert.deepEqual(result.states, ['RJ', 'SP']);
  assert.deepEqual(result.cells, [[0, 0, 2, 500], [1, 0, 2, 70]]);
  assert.equal(result.excluded, 100);
});

test('CSV handles BOM, separators and line breaks inside quotes', () => {
  assert.deepEqual([...parseCsv('\ufeff"a";"b"\r\n"1;2";"x ""y""\nz"\r\n')], [{ a: '1;2', b: 'x "y"\nz' }]);
  assert.throws(() => [...parseCsv('"a";"b"\n"1";"cortado')], /truncado/);
});
