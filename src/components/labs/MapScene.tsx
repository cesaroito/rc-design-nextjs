"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Color, LineBasicMaterial, MathUtils, ShaderMaterial, Vector3, type BufferGeometry, type Mesh } from "three";
import { MONTH_COUNT } from "@/lib/open-data/expenses";
import { states } from "@/lib/open-data/states";
import type { SceneProps } from "./LabStage";
import { centerOfState, createOutline, createStateGeometry } from "./map-geometry";
import { MapCanvas, useThemeColors } from "./MapRig";
import { selectionColors, type Selection } from "./selection";
import { stateFragmentShader, stateVertexShader } from "./shaders";

const MIN_HEIGHT = 0.06;
const MAX_HEIGHT = 2.7;
const LABEL_COUNT = 5;

export interface HoveredState {
  state: number;
  x: number;
  y: number;
}

const createStateMaterial = () =>
  new ShaderMaterial({
    vertexShader: stateVertexShader,
    fragmentShader: stateFragmentShader,
    uniforms: { uHeight: { value: MIN_HEIGHT }, uColor: { value: new Color() }, uBase: { value: new Color() }, uShade: { value: new Color() }, uGlow: { value: 0 }, uMonths: { value: new Array(MONTH_COUNT).fill(1) } },
  });

const createAnchors = () =>
  states.map(({ polygons }) => {
    const { x, y } = centerOfState(polygons);
    return new Vector3(x, y, 0);
  });

interface MapProps {
  levels: number[];
  // Por estado, a fração da altura acumulada até o fim de cada mês.
  monthSteps: number[][];
  selection: Selection;
  hovered: number | null;
  onHover: (hovered: HoveredState | null) => void;
  onSelect: (state: number) => void;
}

function BrazilMap({ levels, monthSteps, selection, hovered, anchors, onHover, onSelect }: MapProps & { anchors: RefObject<Vector3[]> }) {
  const meshes = useRef<(Mesh<BufferGeometry, ShaderMaterial> | null)[]>([]);
  const geometries = useMemo(() => states.map(({ polygons }) => createStateGeometry(polygons)), []);
  const materials = useMemo(() => states.map(createStateMaterial), []);
  const outlines = useMemo(() => states.map(({ polygons }) => createOutline(polygons, 1.002)), []);
  const outlineMaterial = useMemo(() => new LineBasicMaterial(), []);
  const palette = useRef({ low: new Color(), high: new Color(), places: [new Color(), new Color()], target: new Color() });

  useEffect(() => () => {
    [...geometries, ...materials, ...outlines, outlineMaterial].forEach((resource) => resource.dispose());
  }, [geometries, materials, outlines, outlineMaterial]);

  useThemeColors((read) => {
    const { low, high, places } = palette.current;
    read(low, "--map-low");
    read(high, "--map-high");
    selectionColors.forEach((name, place) => read(places[place], name));
    read(outlineMaterial.color, "--page-bg");
    materials.forEach(({ uniforms }) => {
      read(uniforms.uBase.value, "--page-bg");
      read(uniforms.uShade.value, "--map-shade");
    });
  });

  useFrame((_, frameDelta) => {
    const delta = Math.min(frameDelta, 0.1);
    const { low, high, places, target } = palette.current;

    meshes.current.forEach((mesh, state) => {
      if (!mesh) return;
      const { uniforms } = mesh.material;
      const place = selection.indexOf(state);
      const height = MathUtils.damp(uniforms.uHeight.value, MIN_HEIGHT + levels[state] * MAX_HEIGHT, 4, delta);
      target.copy(place < 0 ? low : places[place]);
      if (place < 0) target.lerp(high, levels[state]);
      uniforms.uHeight.value = height;
      uniforms.uColor.value.lerp(target, 1 - Math.exp(-6 * delta));
      uniforms.uGlow.value = MathUtils.damp(uniforms.uGlow.value, hovered === state ? 1 : 0, 10, delta);
      uniforms.uMonths.value = monthSteps[state];
      mesh.scale.setZ(height);
      anchors.current[state].z = height;
    });
  });

  const handleMove = (state: number) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (event.pointerType === "mouse") onHover({ state, x: event.clientX, y: event.clientY });
  };
  const handleClick = (state: number) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    // Um arraste para girar também termina em clique; delta é a distância percorrida.
    if (event.delta < 6) onSelect(state);
  };

  return states.map(({ code }, state) => (
    <mesh
      key={code}
      ref={(mesh: Mesh<BufferGeometry, ShaderMaterial> | null) => { meshes.current[state] = mesh; }}
      geometry={geometries[state]}
      material={materials[state]}
      scale-z={MIN_HEIGHT}
      onPointerMove={handleMove(state)}
      onPointerOut={() => onHover(null)}
      onClick={handleClick(state)}
    >
      <lineSegments geometry={outlines[state]} material={outlineMaterial} raycast={() => null} />
    </mesh>
  ));
}

export default function MapScene({ view, active, onReady, ...map }: MapProps & SceneProps) {
  const anchors = useRef(createAnchors());
  const { levels, selection } = map;
  const labels = useMemo(() => {
    const highest = levels.map((level, state) => ({ level, state })).sort((a, b) => b.level - a.level).slice(0, LABEL_COUNT).map(({ state }) => state);
    return states.map(({ code }, state) => ({ text: code, visible: highest.includes(state) || selection.includes(state) }));
  }, [levels, selection]);

  return (
    <MapCanvas view={view} active={active} onReady={onReady} anchors={anchors} labels={labels}>
      <BrazilMap {...map} anchors={anchors} />
    </MapCanvas>
  );
}
