import type { ThreeEvent } from "@react-three/fiber";
import { Matrix4, Ray } from "three";

const STEP = 0.03;

export interface HoveredTower {
  index: number;
  x: number;
  y: number;
}

interface TowerPointerProps {
  maxHeight: number;
  // Torre que ocupa um ponto do mapa, se houver.
  towerAt: (x: number, y: number, z: number) => number | undefined;
  onHover: (hovered: HoveredTower | null) => void;
  onSelect: (index: number) => void;
}

// Área invisível que recebe o ponteiro no lugar das torres.
export function TowerPointer({ maxHeight, towerAt, onHover, onSelect }: TowerPointerProps) {
  // As alturas só existem na placa de vídeo: percorre o raio do ponteiro até tocar a primeira torre.
  function towerUnder({ ray, eventObject }: ThreeEvent<PointerEvent | MouseEvent>) {
    if (!eventObject.parent) return;
    const { origin, direction } = new Ray().copy(ray).applyMatrix4(new Matrix4().copy(eventObject.parent.matrixWorld).invert());
    if (direction.z >= 0) return;
    const end = -origin.z / direction.z;
    for (let distance = (maxHeight - origin.z) / direction.z; distance <= end; distance += STEP) {
      const tower = towerAt(origin.x + direction.x * distance, origin.y + direction.y * distance, origin.z + direction.z * distance);
      if (tower !== undefined) return tower;
    }
  }

  function handleMove(event: ThreeEvent<PointerEvent>) {
    if (event.pointerType !== "mouse") return;
    const index = towerUnder(event);
    onHover(index === undefined ? null : { index, x: event.clientX, y: event.clientY });
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    // Um arraste para girar também termina em clique; delta é a distância percorrida.
    const index = event.delta < 6 ? towerUnder(event) : undefined;
    if (index !== undefined) onSelect(index);
  }

  return (
    <mesh position-z={-0.05} onPointerMove={handleMove} onPointerOut={() => onHover(null)} onClick={handleClick}>
      <planeGeometry args={[40, 40]} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  );
}
