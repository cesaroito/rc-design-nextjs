"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, MathUtils, ShaderMaterial, Vector2, Vector3, type Points } from "three";
import { expenseGroups, type GroupFilter } from "@/lib/open-data/expenses";
import { subscribeToTheme } from "@/lib/theme";
import { chartLayout, pointCount, storyLayout } from "./layout";
import { fragmentShader, vertexShader } from "./shaders";

const FILTER_SPEED = 1.6;

function createGeometry() {
  const { cloud, linkStart, linkEnd, seeds, groups } = storyLayout();
  const { positions, visibility } = chartLayout(null);
  const geometry = new BufferGeometry();
  const attributes: [string, Float32Array, number][] = [
    ["position", cloud, 3],
    ["aLinkStart", linkStart, 3],
    ["aLinkEnd", linkEnd, 3],
    ["aChart", positions, 3],
    ["aChartFrom", positions.slice(), 3],
    ["aVisible", visibility, 1],
    ["aVisibleFrom", visibility.slice(), 1],
    ["aSeed", seeds, 1],
    ["aGroup", groups, 1],
  ];
  for (const [name, array, size] of attributes) geometry.setAttribute(name, new BufferAttribute(array, size));
  return geometry;
}

function createMaterial() {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      uStage: { value: 0 },
      uTime: { value: 0 },
      uCount: { value: pointCount },
      uFilterMix: { value: 1 },
      uPointScale: { value: 1 },
      uDistance: { value: 10 },
      uPointerForce: { value: 0 },
      uPointer: { value: new Vector2() },
      uGroupColors: { value: expenseGroups.map(() => new Color()) },
      uFarColor: { value: new Color() },
      uNearColor: { value: new Color() },
      uSparkColor: { value: new Color() },
    },
  });
}

// O shader não lê CSS: copia as cores do tema atual para os uniforms.
function applyThemeColors({ uniforms }: ShaderMaterial) {
  const styles = getComputedStyle(document.documentElement);
  const read = (target: Color, name: string) => target.set(styles.getPropertyValue(name).trim());
  expenseGroups.forEach(({ color }, index) => read(uniforms.uGroupColors.value[index], color));
  read(uniforms.uFarColor.value, "--particle-far");
  read(uniforms.uNearColor.value, "--particle-near");
  read(uniforms.uSparkColor.value, "--particle-spark");
}

function replaceAttribute(geometry: BufferGeometry, name: string, values: ArrayLike<number>) {
  const attribute = geometry.getAttribute(name) as BufferAttribute;
  attribute.set(values);
  attribute.needsUpdate = true;
}

interface ParticleFieldProps {
  stage: RefObject<number>;
  filter: GroupFilter;
}

export function ParticleField({ stage, filter }: ParticleFieldProps) {
  const geometry = useMemo(() => createGeometry(), []);
  const material = useMemo(() => createMaterial(), []);
  const materialRef = useRef<ShaderMaterial>(null);
  const appliedFilter = useRef<GroupFilter>(null);
  const filterMix = useRef(1);
  const pointer = useRef(new Vector3());
  const fieldRef = useRef<Points>(null);
  const getState = useThree((state) => state.get);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useLayoutEffect(() => {
    const update = () => applyThemeColors(material);
    update();
    return subscribeToTheme(update);
  }, [material]);

  // A animação do filtro parte do layout anterior.
  useEffect(() => {
    if (appliedFilter.current === filter) return;
    const previous = chartLayout(appliedFilter.current);
    const next = chartLayout(filter);
    replaceAttribute(geometry, "aChartFrom", previous.positions);
    replaceAttribute(geometry, "aVisibleFrom", previous.visibility);
    replaceAttribute(geometry, "aChart", next.positions);
    replaceAttribute(geometry, "aVisible", next.visibility);
    appliedFilter.current = filter;
    filterMix.current = 0;
  }, [filter, geometry]);

  useFrame((_, delta) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms || !fieldRef.current) return;
    const { camera, pointer: cursor, size, viewport } = getState();

    uniforms.uStage.value = stage.current;
    uniforms.uTime.value += Math.min(delta, 0.1);
    filterMix.current = Math.min(1, filterMix.current + delta * FILTER_SPEED);
    uniforms.uFilterMix.value = filterMix.current;
    uniforms.uPointScale.value = size.height * viewport.dpr * camera.projectionMatrix.elements[5] * 0.5;

    uniforms.uDistance.value = camera.position.length();

    // Leva o cursor da tela ao plano central da nuvem. Sem movimento do cursor, não há força.
    pointer.current.set(cursor.x, cursor.y, 0.5).unproject(camera).sub(camera.position).normalize();
    pointer.current.multiplyScalar(-camera.position.z / pointer.current.z).add(camera.position);
    fieldRef.current.worldToLocal(pointer.current);
    const target = uniforms.uPointer.value as Vector2;
    target.x = MathUtils.damp(target.x, pointer.current.x, 6, delta);
    target.y = MathUtils.damp(target.y, pointer.current.y, 6, delta);
    const moved = cursor.x !== 0 || cursor.y !== 0;
    uniforms.uPointerForce.value = MathUtils.damp(uniforms.uPointerForce.value, moved ? 1 : 0, 3, delta);
  });

  return (
    <points ref={fieldRef} geometry={geometry} frustumCulled={false}>
      <primitive ref={materialRef} object={material} attach="material" />
    </points>
  );
}
