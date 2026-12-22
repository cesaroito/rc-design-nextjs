// Arranjos de pontos das páginas internas. O espaço visível vai de -1,6 a 1,6 na horizontal e de -1 a 1 na vertical.

export interface Dot {
  index: number;
  count: number;
  // Valores aleatórios fixos de cada ponto, entre 0 e 1.
  a: number;
  b: number;
  c: number;
}

export const toneVariables = ["--particle-far", "--particle-near", "--particle-spark", "--data-outreach", "--data-transport", "--data-office"];
const [FAR, NEAR, SPARK, OUTREACH, TRANSPORT, OFFICE] = toneVariables.keys();

type Placement = [x: number, y: number, z: number, tone: number];
type Formation = (dot: Dot, time: number) => Placement;

const TURN = Math.PI * 2;
const GOLDEN_ANGLE = 2.39996;

const quietTone = ({ a }: Dot) => (a > 0.9 ? SPARK : a > 0.55 ? NEAR : FAR);
const fraction = (value: number) => value - Math.floor(value);

function smooth(from: number, to: number, value: number) {
  const mix = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return mix * mix * (3 - 2 * mix);
}

function onSphere(b: number, c: number, radius: number) {
  const height = b * 2 - 1;
  const ring = Math.sqrt(1 - height * height);
  return [Math.cos(c * TURN) * ring * radius, height * radius, Math.sin(c * TURN) * ring * radius];
}

// Ponto no contorno de um retângulo centrado na origem.
function onFrame(position: number, width: number, height: number) {
  const distance = position * 2 * (width + height);
  if (distance < width) return [distance - width / 2, height / 2];
  if (distance < width + height) return [width / 2, height / 2 - (distance - width)];
  if (distance < 2 * width + height) return [width / 2 - (distance - width - height), -height / 2];
  return [-width / 2, distance - 2 * width - height - height / 2];
}

const tilePositions = [[-0.95, 0.42, -0.35], [0.05, 0.5, 0.3], [1.05, 0.32, -0.2], [-0.5, -0.42, 0.25], [0.62, -0.46, 0.05]];
const nodePositions = [[-1.2, 0.6, 0.2], [-1.25, -0.45, -0.3], [-0.2, 0.82, -0.4], [1.05, 0.66, 0.2], [1.3, -0.25, -0.3], [0.25, -0.8, 0.4]];
const cubePositions = [[-0.95, -0.15, 0], [0.15, 0.2, -0.3], [1.1, -0.2, 0.15]];

const formations = {
  // Projetos: telas suspensas.
  tiles(dot, time) {
    const tile = dot.index % tilePositions.length;
    const [x, y, z] = tilePositions[tile];
    const float = Math.sin(time * 0.6 + tile * 1.7) * 0.035;
    if (dot.b < 0.62) {
      const [frameX, frameY] = onFrame(dot.c, 0.86, 0.54);
      return [x + frameX, y + frameY + float, z, NEAR];
    }
    const row = Math.floor(dot.a * 5);
    return [x + (dot.c - 0.5) * 0.7 * (row % 2 ? 0.7 : 1), y + (row - 2) * 0.09 + float, z, row === 4 ? SPARK : FAR];
  },

  // Software: sistemas ligados a um núcleo.
  network(dot, time) {
    const [x, y, z] = nodePositions[dot.index % nodePositions.length];
    if (dot.a < 0.3) {
      const [hubX, hubY, hubZ] = onSphere(dot.b, dot.c, 0.36);
      return [hubX, hubY, hubZ, dot.b > 0.8 ? SPARK : NEAR];
    }
    if (dot.a < 0.5) {
      const travel = fraction(dot.b + time * 0.08);
      return [x * travel, y * travel, z * travel, SPARK];
    }
    const [nodeX, nodeY, nodeZ] = onSphere(dot.b, dot.c, 0.18);
    return [x + nodeX, y + nodeY, z + nodeZ, quietTone(dot)];
  },

  // Dados: colunas nas cores do gráfico da home.
  columns(dot) {
    const column = dot.index % 45;
    const x = column % 9;
    const z = Math.floor(column / 9);
    const height = 0.25 + 1.2 * Math.abs(Math.sin(x * 0.75 + z * 1.3)) * (1 - z * 0.12);
    const level = (Math.floor(dot.index / 45) * 45) / dot.count;
    const tone = level < 0.35 ? OUTREACH : level < 0.72 ? TRANSPORT : OFFICE;
    return [(x - 4) * 0.33, level * height - 0.7, (z - 2) * 0.34, tone];
  },

  // Automação: conferência, filas e desvio das exceções.
  flow(dot, time) {
    const progress = fraction(dot.a + time * 0.05);
    const order = smooth(0.14, 0.42, progress);
    const gate = 1 - 0.7 * Math.exp(-(((progress - 0.42) / 0.05) ** 2));
    const detour = dot.b > 0.84 ? smooth(0.44, 0.56, progress) * (1 - smooth(0.76, 0.9, progress)) : 0;
    const angle = dot.c * TURN;
    const spread = Math.sqrt(dot.b) * 0.5;
    const lane = (Math.floor(dot.c * 5) - 2) * 0.11;
    const y = (Math.sin(angle) * spread * (1 - order) + lane * order) * gate - detour * 0.75 + 0.2;
    const tone = detour > 0.1 ? OUTREACH : progress > 0.42 ? SPARK : quietTone(dot);
    return [progress * 3.2 - 1.6, y, Math.cos(angle) * spread * (1 - order), tone];
  },

  // Produtos: volumes prontos.
  cubes(dot, time) {
    const cube = dot.index % cubePositions.length;
    const [x, y, z] = cubePositions[cube];
    const side = 0.62;
    const edge = Math.floor(dot.b * 12);
    const along = (dot.c - 0.5) * side;
    const u = (edge % 2 ? 0.5 : -0.5) * side;
    const v = (Math.floor(edge / 2) % 2 ? 0.5 : -0.5) * side;
    const axis = Math.floor(edge / 4);
    const corner = axis === 0 ? [along, u, v] : axis === 1 ? [u, along, v] : [u, v, along];
    const angle = time * 0.25 + cube;
    const inside = dot.a < 0.2 ? dot.b : 1;
    const [cornerX, cornerY, cornerZ] = corner.map((value) => value * inside);
    return [
      x + cornerX * Math.cos(angle) - cornerZ * Math.sin(angle),
      y + cornerY,
      z + cornerX * Math.sin(angle) + cornerZ * Math.cos(angle),
      quietTone(dot),
    ];
  },

  // Sobre: duas correntes que viram uma.
  merge(dot, time) {
    const progress = fraction(dot.a + time * 0.03);
    const x = progress * 3.2 - 1.6;
    const side = dot.index % 2 ? 1 : -1;
    const apart = 1 - smooth(0.2, 0.68, progress);
    const twist = x * 2.4 + time * 0.3 + side * Math.PI * 0.5;
    const angle = dot.c * TURN;
    const thickness = 0.13 * Math.sqrt(dot.b);
    return [
      x,
      side * apart * 0.62 + Math.sin(twist) * 0.17 * (1 - apart) + Math.sin(angle) * thickness,
      Math.cos(twist) * 0.17 * (1 - apart) + Math.cos(angle) * thickness,
      progress > 0.66 ? SPARK : side > 0 ? NEAR : FAR,
    ];
  },

  // Blog: linhas de texto.
  lines(dot, time) {
    const row = dot.index % 11;
    const isTitle = row === 0 || row === 6;
    const width = isTitle ? 1.5 : 2.5 - ((row * 7) % 5) * 0.16;
    const x = dot.b * width - 1.3;
    const y = 0.85 - row * 0.17 + (dot.c - 0.5) * (isTitle ? 0.07 : 0.025);
    return [x, y, Math.sin(x * 1.6 + time * 0.5 + row * 0.25) * 0.22, isTitle ? SPARK : quietTone(dot)];
  },

  // Cases: superfície calma.
  surface(dot, time) {
    const columns = Math.ceil(Math.sqrt(dot.count * 2));
    const x = ((dot.index % columns) / columns - 0.5) * 4.4;
    const z = (Math.floor(dot.index / columns) / (dot.count / columns) - 0.5) * 2.6;
    return [x, Math.sin(x * 1.7 + time * 0.4) * 0.14 + Math.sin(z * 2.4 + time * 0.3) * 0.13 - 0.1, z, quietTone(dot)];
  },

  // Contato: tudo converge.
  sphere(dot, time) {
    const height = 1 - (2 * (dot.index + 0.5)) / dot.count;
    const arriving = dot.a > 0.76;
    const progress = fraction(dot.b + time * 0.07);
    const radius = arriving ? 0.66 + (1 - progress) * 1.3 : 0.66;
    const ring = Math.sqrt(1 - height * height);
    const angle = dot.index * GOLDEN_ANGLE + time * 0.15;
    return [Math.cos(angle) * ring * radius, height * radius, Math.sin(angle) * ring * radius, quietTone(dot)];
  },
} satisfies Record<string, Formation>;

export type FormationName = keyof typeof formations;

export const placeDot = (name: FormationName, dot: Dot, time: number): Placement => formations[name](dot, time);

export function createDots(count: number): Dot[] {
  let state = 2026;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, (_, index) => ({ index, count, a: random(), b: random(), c: random() }));
}
