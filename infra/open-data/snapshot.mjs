// Regras que decidem qual ano mostrar e se um arquivo novo pode substituir o atual.

const STATE_COUNT = 27;
const FIRST_FULL_MONTH = 6; // julho
const MAX_DROP = 0.1;

export const totalOf = ({ cells }) => cells.reduce((sum, [, , , value]) => sum + value, 0);

// No primeiro semestre o ano corrente ainda tem poucos lançamentos, e o gráfico ficaria quase vazio.
export function yearToShow(today = new Date()) {
  const year = today.getUTCFullYear();
  return today.getUTCMonth() >= FIRST_FULL_MONTH ? year : year - 1;
}

export const hasSameData = (current, next) =>
  current?.year === next.year &&
  JSON.stringify([current.states, current.cells]) === JSON.stringify([next.states, next.cells]);

// Um arquivo incompleto na fonte não pode chegar ao site.
export function assertUsable(current, next) {
  if (next.states.length !== STATE_COUNT) {
    throw new Error(`Esperava ${STATE_COUNT} unidades da federação, recebi ${next.states.length}.`);
  }
  const isValidCell = ([state, month, group, value]) =>
    state >= 0 && month >= 0 && month < 12 && group >= 0 && Number.isFinite(value);
  if (!next.cells.every(isValidCell)) throw new Error("Há agregados com estado, mês, grupo ou valor inválido.");

  if (current?.year === next.year && totalOf(next) < totalOf(current) * (1 - MAX_DROP)) {
    throw new Error(`O total caiu de ${totalOf(current)} para ${totalOf(next)}. Confira a fonte antes de publicar.`);
  }
}
