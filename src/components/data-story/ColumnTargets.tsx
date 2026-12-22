"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { Matrix4, type InstancedMesh } from "three";
import { columnTotals, type GroupFilter } from "@/lib/open-data/expenses";
import { columnHeight, columnPosition } from "./layout";
import { STAGES } from "./stages";

const COLUMN_WIDTH = 0.34;

export interface HoveredColumn {
  state: number;
  month: number;
  value: number;
  x: number;
  y: number;
}

interface ColumnTargetsProps {
  stage: RefObject<number>;
  filter: GroupFilter;
  onHover: (column: HoveredColumn | null) => void;
}

// Caixas invisíveis que dão a cada coluna de pontos uma área de contato.
export function ColumnTargets({ stage, filter, onHover }: ColumnTargetsProps) {
  const mesh = useRef<InstancedMesh>(null);
  const columns = useMemo(() => columnTotals(filter), [filter]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new Matrix4();
    columns.forEach(({ state, month, value }, index) => {
      const [x, y, z] = columnPosition(state, month);
      const height = columnHeight(value);
      matrix.makeScale(COLUMN_WIDTH, height, COLUMN_WIDTH).setPosition(x, y + height / 2, z);
      mesh.current?.setMatrixAt(index, matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [columns]);

  function handleMove(event: ThreeEvent<PointerEvent>) {
    if (Math.abs(stage.current - STAGES.data) > 0.05 || event.instanceId === undefined) return onHover(null);
    event.stopPropagation();
    onHover({ ...columns[event.instanceId], x: event.clientX, y: event.clientY });
  }

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, columns.length]} onPointerMove={handleMove} onPointerDown={handleMove} onPointerOut={() => onHover(null)}>
      <boxGeometry />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </instancedMesh>
  );
}
