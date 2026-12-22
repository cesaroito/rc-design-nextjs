import type { Locale } from "@/lib/i18n/routes";
import { expenses, MONTH_COUNT, REAIS_PER_POINT, type GroupFilter } from "@/lib/open-data/expenses";

// Posições dos pontos em cada etapa. Tudo é determinístico: o mesmo dado gera sempre a mesma cena.

export type Vector = [number, number, number];

const MONTH_GAP = 0.66;
const STATE_GAP = 0.38;
const POINT_GAP = 0.115;
const POINTS_PER_SIDE = 2;
const POINTS_PER_LAYER = POINTS_PER_SIDE ** 2;
const FLOOR = -1.6;

export const systems: { name: Record<Locale, string>; position: Vector; radius: number }[] = [
  { name: { pt: "Seu sistema", en: "Your system" }, position: [0, 0, 0], radius: 0.95 },
  { name: { pt: "Planilhas", en: "Spreadsheets" }, position: [-3.3, 1.9, 0.4], radius: 0.5 },
  { name: { pt: "ERP", en: "ERP" }, position: [-3.6, -1.1, -0.8], radius: 0.55 },
  { name: { pt: "CRM", en: "CRM" }, position: [-0.9, 2.7, -1.4], radius: 0.45 },
  { name: { pt: "WhatsApp", en: "WhatsApp" }, position: [2.5, 2.2, 0.6], radius: 0.5 },
  { name: { pt: "Banco de dados", en: "Database" }, position: [3.6, 0.1, -1], radius: 0.6 },
  { name: { pt: "Financeiro", en: "Finance" }, position: [2.2, -2.2, 0.8], radius: 0.5 },
  { name: { pt: "Documentos", en: "Documents" }, position: [-1.4, -2.5, 1], radius: 0.45 },
];

// As posições acompanham a função flowing() do shader.
export const flowSteps: { name: Record<Locale, string>; position: Vector }[] = [
  { name: { pt: "Pedidos e documentos", en: "Requests and documents" }, position: [-3.2, 2.2, 0] },
  { name: { pt: "Conferência automática", en: "Automatic check" }, position: [-0.5, 1.4, 0] },
  { name: { pt: "Revisão humana", en: "Human review" }, position: [1.4, -2.9, 0] },
  { name: { pt: "Pronto para seguir", en: "Ready to proceed" }, position: [3.3, 1.4, 0] },
];

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function onSphere(random: () => number, radius: number): Vector {
  const angle = random() * Math.PI * 2;
  const height = random() * 2 - 1;
  const ring = Math.sqrt(1 - height * height);
  return [Math.cos(angle) * ring * radius, height * radius, Math.sin(angle) * ring * radius];
}

const add = (a: Vector, b: Vector): Vector => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export function columnPosition(state: number, month: number): Vector {
  return [
    (month - (MONTH_COUNT - 1) / 2) * MONTH_GAP,
    FLOOR,
    (state - (expenses.states.length - 1) / 2) * STATE_GAP,
  ];
}

export function columnHeight(value: number) {
  return Math.max(Math.ceil(value / REAIS_PER_POINT / POINTS_PER_LAYER), 1) * POINT_GAP;
}

interface Point {
  state: number;
  month: number;
  group: number;
}

const points: Point[] = expenses.cells.flatMap(({ state, month, group, value }) =>
  Array.from({ length: Math.max(0, Math.round(value / REAIS_PER_POINT)) }, () => ({ state, month, group })),
);

export const pointCount = points.length;

// Empilha os pontos do filtro. Os demais ficam no piso, com visibilidade zero.
export function chartLayout(filter: GroupFilter) {
  const positions = new Float32Array(pointCount * 3);
  const visibility = new Float32Array(pointCount);
  const stacked = new Map<string, number>();

  points.forEach(({ state, month, group }, index) => {
    const [x, y, z] = columnPosition(state, month);
    const visible = filter === null || filter === group;
    if (!visible) {
      positions.set([x, y, z], index * 3);
      return;
    }

    const key = `${state}|${month}`;
    const order = stacked.get(key) ?? 0;
    stacked.set(key, order + 1);

    const slot = order % POINTS_PER_LAYER;
    const column = (slot % POINTS_PER_SIDE) - 0.5;
    const row = Math.floor(slot / POINTS_PER_SIDE) - 0.5;
    const layer = Math.floor(order / POINTS_PER_LAYER);
    positions.set([x + column * POINT_GAP, y + (layer + 0.5) * POINT_GAP, z + row * POINT_GAP], index * 3);
    visibility[index] = 1;
  });

  return { positions, visibility };
}

export function storyLayout() {
  const random = createRandom(2026);
  const cloud = new Float32Array(pointCount * 3);
  const linkStart = new Float32Array(pointCount * 3);
  const linkEnd = new Float32Array(pointCount * 3);
  const seeds = new Float32Array(pointCount);
  const groups = new Float32Array(pointCount);

  points.forEach(({ group }, index) => {
    const direction = onSphere(random, 1);
    const distance = 1.4 + Math.sqrt(random()) * 5.4;
    cloud.set([direction[0] * distance * 1.25, direction[1] * distance * 0.75, direction[2] * distance * 0.8], index * 3);

    const system = systems[Math.floor(random() * systems.length)];
    const travels = random() > 0.8 && system !== systems[0];
    if (travels) {
      const spread = onSphere(random, 0.035);
      linkStart.set(add(system.position, spread), index * 3);
      linkEnd.set(add(systems[0].position, spread), index * 3);
    } else {
      const spot = add(system.position, onSphere(random, system.radius));
      linkStart.set(spot, index * 3);
      linkEnd.set(spot, index * 3);
    }

    seeds[index] = random();
    groups[index] = group;
  });

  return { cloud, linkStart, linkEnd, seeds, groups };
}
