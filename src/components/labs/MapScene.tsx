"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type RootState, type ThreeEvent } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, LineBasicMaterial, MathUtils, Path, ShaderMaterial, Shape, Vector2, Vector3, type Group, type Mesh, type Points } from "three";
import { MONTH_COUNT } from "@/lib/open-data/expenses";
import { states } from "@/lib/open-data/states";
import { subscribeToTheme } from "@/lib/theme";
import { selectionColors, type Selection } from "./selection";
import { floorFragmentShader, floorVertexShader, stateFragmentShader, stateVertexShader } from "./shaders";

const MAP_SCALE = 1 / 100;
const FIELD_OF_VIEW = 35;
// Altura visível no início: o mesmo enquadramento do mapa plano, para a troca não ser percebida.
const FRAME = 10.8;
const MIN_HEIGHT = 0.06;
const MAX_HEIGHT = 2.7;
const FLOOR_RADIUS = 8;
const FLOOR_GAP = 0.3;
const LABEL_COUNT = 5;

export interface MapView {
  spin: number;
  tilt: number;
  zoom: number;
}

export interface HoveredState {
  state: number;
  x: number;
  y: number;
}

const pointsOf = (ring: number[]) =>
  Array.from({ length: ring.length / 2 }, (_, index) => new Vector2(ring[index * 2] * MAP_SCALE, ring[index * 2 + 1] * MAP_SCALE));

function centerOf(ring: number[]) {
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

const centers = states.map(({ polygons }) => {
  const largest = polygons.reduce((best, polygon) => (polygon[0].length > best[0].length ? polygon : best));
  return centerOf(largest[0]);
});

function createStateGeometry(polygons: number[][][]) {
  const shapes = polygons.map(([outline, ...holes]) => {
    const shape = new Shape(pointsOf(outline));
    shape.holes.push(...holes.map((hole) => new Path(pointsOf(hole))));
    return shape;
  });
  return new ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false });
}

// Contorno do topo, que separa estados vizinhos de cor parecida.
function createOutline(polygons: number[][][]) {
  const positions = polygons.flat().flatMap((ring) => {
    const points = pointsOf(ring);
    return points.flatMap((point, index) => {
      const next = points[(index + 1) % points.length];
      return [point.x, point.y, 1.002, next.x, next.y, 1.002];
    });
  });
  return new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
}

const createStateMaterial = () =>
  new ShaderMaterial({
    vertexShader: stateVertexShader,
    fragmentShader: stateFragmentShader,
    uniforms: { uHeight: { value: MIN_HEIGHT }, uColor: { value: new Color() }, uBase: { value: new Color() }, uGlow: { value: 0 }, uMonths: { value: new Array(MONTH_COUNT).fill(1) } },
  });

function createFloor() {
  const positions: number[] = [];
  for (let x = -FLOOR_RADIUS; x <= FLOOR_RADIUS; x += FLOOR_GAP) {
    for (let y = -FLOOR_RADIUS; y <= FLOOR_RADIUS; y += FLOOR_GAP) {
      if (Math.hypot(x, y) < FLOOR_RADIUS) positions.push(x, y, -0.08);
    }
  }
  const geometry = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  const material = new ShaderMaterial({
    vertexShader: floorVertexShader,
    fragmentShader: floorFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPointScale: { value: 1 }, uColor: { value: new Color() } },
  });
  return { geometry, material };
}

interface MapProps {
  levels: number[];
  // Por estado, a fração da altura acumulada até o fim de cada mês.
  monthSteps: number[][];
  selection: Selection;
  hovered: number | null;
  view: RefObject<MapView>;
  labelsRef: RefObject<HTMLDivElement | null>;
  onHover: (hovered: HoveredState | null) => void;
  onSelect: (state: number) => void;
}

function BrazilMap({ levels, monthSteps, selection, hovered, view, labelsRef, onHover, onSelect }: MapProps) {
  const tiltRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const meshes = useRef<(Mesh<BufferGeometry, ShaderMaterial> | null)[]>([]);
  const floorRef = useRef<Points<BufferGeometry, ShaderMaterial>>(null);
  const projected = useRef(new Vector3());
  const zoom = useRef(1);
  const getState = useThree((state) => state.get);
  const geometries = useMemo(() => states.map(({ polygons }) => createStateGeometry(polygons)), []);
  const materials = useMemo(() => states.map(createStateMaterial), []);
  const outlines = useMemo(() => states.map(({ polygons }) => createOutline(polygons)), []);
  const outlineMaterial = useMemo(() => new LineBasicMaterial(), []);
  const floor = useMemo(() => createFloor(), []);
  const palette = useRef({ low: new Color(), high: new Color(), places: [new Color(), new Color()], target: new Color() });

  useEffect(() => () => {
    [...geometries, ...materials, ...outlines, outlineMaterial, floor.geometry, floor.material].forEach((resource) => resource.dispose());
  }, [geometries, materials, outlines, outlineMaterial, floor]);

  // O shader não lê CSS: copia as cores do tema atual.
  useLayoutEffect(() => {
    const update = () => {
      const styles = getComputedStyle(document.documentElement);
      const read = (color: Color, name: string) => color.set(styles.getPropertyValue(name).trim());
      const { low, high, places } = palette.current;
      read(low, "--map-low");
      read(high, "--map-high");
      selectionColors.forEach((name, place) => read(places[place], name));
      read(floor.material.uniforms.uColor.value, "--particle-far");
      read(outlineMaterial.color, "--page-bg");
      materials.forEach(({ uniforms }) => read(uniforms.uBase.value, "--page-bg"));
    };
    update();
    return subscribeToTheme(update);
  }, [floor, materials, outlineMaterial]);

  useFrame((_, frameDelta) => {
    if (!tiltRef.current || !spinRef.current || !floorRef.current) return;
    const delta = Math.min(frameDelta, 0.1);
    const { camera, size, viewport } = getState();
    const { low, high, places, target } = palette.current;

    zoom.current = MathUtils.damp(zoom.current, view.current.zoom, 6, delta);
    const visibleHeight = FRAME / Math.min(1, size.width / size.height) / zoom.current;
    camera.position.set(0, 0, visibleHeight / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)));
    camera.updateMatrixWorld();

    // Começa plano, como o mapa que estava na tela, e se inclina até a vista escolhida.
    tiltRef.current.rotation.x = MathUtils.damp(tiltRef.current.rotation.x, -view.current.tilt, 3.5, delta);
    tiltRef.current.position.y = MAX_HEIGHT * 0.15 * Math.sin(-tiltRef.current.rotation.x);
    spinRef.current.rotation.z = MathUtils.damp(spinRef.current.rotation.z, view.current.spin, 5, delta);
    tiltRef.current.updateMatrixWorld();

    const floorUniforms = floorRef.current.material.uniforms;
    floorUniforms.uTime.value += delta;
    floorUniforms.uPointScale.value = size.height * viewport.dpr * camera.projectionMatrix.elements[5] * 0.5;

    const labels = labelsRef.current?.children;
    states.forEach((_state, state) => {
      const mesh = meshes.current[state];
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

      const label = labels?.[state] as HTMLElement | undefined;
      if (!label || label.hidden || !spinRef.current) return;
      projected.current.set(centers[state].x, centers[state].y, height).applyMatrix4(spinRef.current.matrixWorld).project(camera);
      const x = (projected.current.x * 0.5 + 0.5) * size.width;
      const y = (0.5 - projected.current.y * 0.5) * size.height;
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -130%)`;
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

  return (
    <group ref={tiltRef}>
      <group ref={spinRef}>
        <points ref={floorRef} geometry={floor.geometry} material={floor.material} frustumCulled={false} />
        {states.map(({ code }, state) => (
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
        ))}
      </group>
    </group>
  );
}

interface MapSceneProps extends Omit<MapProps, "labelsRef"> {
  active: boolean;
  onReady: () => void;
}

export default function MapScene({ active, onReady, ...mapProps }: MapSceneProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const [compiled, setCompiled] = useState(false);
  const { levels, selection } = mapProps;
  const highest = useMemo(() => levels.map((level, state) => ({ level, state })).sort((a, b) => b.level - a.level).slice(0, LABEL_COUNT).map(({ state }) => state), [levels]);

  // Compila os shaders em paralelo antes do primeiro quadro, para não travar a página.
  async function handleCreated({ gl, scene, camera }: RootState) {
    gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
    await gl.compileAsync(scene, camera);
    setCompiled(true);
    onReady();
  }

  return (
    <>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: FIELD_OF_VIEW, near: 0.1, far: 80, position: [0, 0, 17] }}
        frameloop={active && compiled ? "always" : "never"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={handleCreated}
        aria-hidden="true"
      >
        <BrazilMap {...mapProps} labelsRef={labelsRef} />
      </Canvas>
      <div ref={labelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {states.map(({ code }, state) => (
          <span key={code} hidden={!highest.includes(state) && !selection.includes(state)} className="absolute left-0 top-0 rounded bg-(--page-bg)/75 px-1.5 font-mono text-xs text-(--ink)">{code}</span>
        ))}
      </div>
    </>
  );
}
