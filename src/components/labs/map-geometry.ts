import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Path, Shape, Vector2 } from "three";

export const MAP_SCALE = 1 / 100;

const pointsOf = (ring: number[]) =>
  Array.from({ length: ring.length / 2 }, (_, index) => new Vector2(ring[index * 2] * MAP_SCALE, ring[index * 2 + 1] * MAP_SCALE));

function centerOfRing(ring: number[]) {
  const points = pointsOf(ring);
  let [x, y, area] = [0, 0, 0];
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    const cross = point.x * next.y - next.x * point.y;
    x += (point.x + next.x) * cross;
    y += (point.y + next.y) * cross;
    area += cross * 3;
  });
  return new Vector2(x / area, y / area);
}

export function centerOfState(polygons: number[][][]) {
  const largest = polygons.reduce((best, polygon) => (polygon[0].length > best[0].length ? polygon : best));
  return centerOfRing(largest[0]);
}

export function createStateGeometry(polygons: number[][][]) {
  const shapes = polygons.map(([outline, ...holes]) => {
    const shape = new Shape(pointsOf(outline));
    shape.holes.push(...holes.map((hole) => new Path(pointsOf(hole))));
    return shape;
  });
  return new ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false });
}

// Contorno que separa estados vizinhos de cor parecida.
export function createOutline(polygons: number[][][], height: number) {
  const positions = polygons.flat().flatMap((ring) => {
    const points = pointsOf(ring);
    return points.flatMap((point, index) => {
      const next = points[(index + 1) % points.length];
      return [point.x, point.y, height, next.x, next.y, height];
    });
  });
  return new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
}
