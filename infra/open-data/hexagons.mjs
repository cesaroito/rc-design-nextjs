// Agrupa as células da grade do IBGE em hexágonos do tamanho escolhido, em unidades do mapa.
export const HEXAGON_WIDTH = 8;
const ROW_HEIGHT = (HEXAGON_WIDTH * Math.sqrt(3)) / 2;

const shiftOf = (row) => (row % 2 === 0 ? 0 : 0.5);
export const centerOf = (column, row) => [(column + shiftOf(row)) * HEXAGON_WIDTH, row * ROW_HEIGHT];

export function hexagonAt([x, y]) {
  const nearest = Math.round(y / ROW_HEIGHT);
  let best;
  for (const row of [nearest - 1, nearest, nearest + 1]) {
    const column = Math.round(x / HEXAGON_WIDTH - shiftOf(row));
    const [centerX, centerY] = centerOf(column, row);
    const distance = Math.hypot(x - centerX, y - centerY);
    if (!best || distance < best.distance) best = { column, row, distance };
  }
  return [best.column, best.row];
}

const isInsideRing = ([x, y], ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const crosses = ring[i + 1] > y !== ring[j + 1] > y;
    if (crosses && x < ((ring[j] - ring[i]) * (y - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i]) inside = !inside;
  }
  return inside;
};

export const isInside = (point, polygons) => polygons.some(([outline, ...holes]) => isInsideRing(point, outline) && !holes.some((hole) => isInsideRing(point, hole)));

// Cada célula tem { point, people }. O estado do hexágono é onde mora a maior parte das pessoas;
// sem moradores, o da maior parte das células.
export function groupCells(cells, outlines) {
  const states = Object.entries(outlines);
  const hexagons = new Map();
  for (const { point, people } of cells) {
    const [column, row] = hexagonAt(point);
    const key = `${column},${row}`;
    const hexagon = hexagons.get(key) ?? { column, row, people: 0, cells: 0, votes: new Map() };
    const state = states.find(([, polygons]) => isInside(point, polygons))?.[0];
    if (state) hexagon.votes.set(state, (hexagon.votes.get(state) ?? 0) + people + 1);
    hexagon.people += people;
    hexagon.cells += 1;
    hexagons.set(key, hexagon);
  }

  const located = [...hexagons.values()].filter(({ votes }) => votes.size > 0);
  const stateOf = ({ votes }) => [...votes].sort((a, b) => b[1] - a[1])[0][0];
  const result = located.map((hexagon) => ({ ...hexagon, state: stateOf(hexagon) }));

  // No litoral, a célula pode ter o centro no mar: a população vai para o hexágono vizinho mais próximo.
  for (const { column, row, people, votes } of hexagons.values()) {
    if (votes.size > 0 || people === 0) continue;
    const [x, y] = centerOf(column, row);
    const distanceTo = (other) => {
      const [otherX, otherY] = centerOf(other.column, other.row);
      return Math.hypot(otherX - x, otherY - y) / HEXAGON_WIDTH;
    };
    const nearest = result.reduce((best, other) => (distanceTo(other) < distanceTo(best) ? other : best));
    if (distanceTo(nearest) < 4) nearest.people += people;
  }
  return result;
}
