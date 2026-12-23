"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, MathUtils, ShaderMaterial, Vector3, type Group, type Points } from "three";
import { subscribeToTheme } from "@/lib/theme";
import type { SceneProps } from "./LabStage";
import { floorFragmentShader, floorVertexShader } from "./shaders";

const FIELD_OF_VIEW = 35;
// Altura visível no início: o mesmo enquadramento do mapa plano, para a troca não ser percebida.
const FRAME = 10.8;
const NARROW_ZOOM = 0.9;
const WIDE_ZOOM = 1.18;
// No desktop, os dois painéis laterais cobrem parte do mapa.
const PANELS = { from: 1280, width: 680 };
// A perspectiva empurra o mapa para baixo e para a direita; a cena compensa.
const SHIFT = { x: -0.7, y: 0.4 };
// Impede que a etiqueta de uma torre alta saia por cima.
const LABEL_MARGIN = 36;
const FLOOR_RADIUS = 8;
const FLOOR_GAP = 0.3;

export interface MapView {
  spin: number;
  tilt: number;
  zoom: number;
}

export interface MapLabel {
  text: string;
  visible: boolean;
}

export type ColorReader = (color: Color, name: string) => void;

// O shader não lê CSS: copia as cores do tema atual, agora e a cada troca de tema.
export function useThemeColors(apply: (read: ColorReader) => void) {
  const latest = useRef(apply);
  useLayoutEffect(() => {
    const update = () => {
      const styles = getComputedStyle(document.documentElement);
      latest.current((color, name) => color.set(styles.getPropertyValue(name).trim()));
    };
    update();
    return subscribeToTheme(update);
  }, []);
}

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

// Depois de inclinado, o mapa ocupa menos altura: onde sobra largura, ele cabe mais perto.
function zoomToFit(width: number, height: number) {
  if (width < height * 1.2) return NARROW_ZOOM;
  const free = width >= PANELS.from ? width - PANELS.width : width;
  return Math.min((free / height) * 1.1, WIDE_ZOOM);
}

interface MapRigProps {
  view: RefObject<MapView>;
  // Posição de cada etiqueta no mapa, atualizada pela cena a cada quadro.
  anchors: RefObject<Vector3[]>;
  labelsRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

// Câmera, giro, inclinação, piso de pontos e etiquetas: o que os mapas têm em comum.
function MapRig({ view, anchors, labelsRef, children }: MapRigProps) {
  const tiltRef = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const floorRef = useRef<Points<BufferGeometry, ShaderMaterial>>(null);
  const projected = useRef(new Vector3());
  const zoom = useRef(1);
  const getState = useThree((state) => state.get);
  const floor = useMemo(() => createFloor(), []);

  useEffect(() => () => {
    floor.geometry.dispose();
    floor.material.dispose();
  }, [floor]);
  useThemeColors((read) => read(floor.material.uniforms.uColor.value, "--particle-far"));

  useFrame((_, frameDelta) => {
    if (!tiltRef.current || !spinRef.current || !floorRef.current) return;
    const delta = Math.min(frameDelta, 0.1);
    const { camera, size, viewport } = getState();

    const aspect = size.width / size.height;
    zoom.current = MathUtils.damp(zoom.current, view.current.zoom * zoomToFit(size.width, size.height), 6, delta);
    const visibleHeight = FRAME / Math.min(1, aspect) / zoom.current;
    camera.position.set(0, 0, visibleHeight / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)));
    camera.updateMatrixWorld();

    // Começa plano, como o mapa que estava na tela, e se inclina até a vista escolhida.
    tiltRef.current.rotation.x = MathUtils.damp(tiltRef.current.rotation.x, -view.current.tilt, 3.5, delta);
    const tilted = Math.sin(-tiltRef.current.rotation.x);
    tiltRef.current.position.set(SHIFT.x * tilted, SHIFT.y * tilted, 0);
    spinRef.current.rotation.z = MathUtils.damp(spinRef.current.rotation.z, view.current.spin, 5, delta);
    tiltRef.current.updateMatrixWorld();

    const { uniforms } = floorRef.current.material;
    uniforms.uTime.value += delta;
    uniforms.uPointScale.value = size.height * viewport.dpr * camera.projectionMatrix.elements[5] * 0.5;

    anchors.current.forEach((anchor, index) => {
      const label = labelsRef.current?.children[index] as HTMLElement | undefined;
      if (!label || label.hidden || !spinRef.current) return;
      projected.current.copy(anchor).applyMatrix4(spinRef.current.matrixWorld).project(camera);
      const x = (projected.current.x * 0.5 + 0.5) * size.width;
      const y = Math.max((0.5 - projected.current.y * 0.5) * size.height, LABEL_MARGIN);
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -130%)`;
    });
  });

  return (
    <group ref={tiltRef}>
      <group ref={spinRef}>
        <points ref={floorRef} geometry={floor.geometry} material={floor.material} frustumCulled={false} />
        {children}
      </group>
    </group>
  );
}

interface MapCanvasProps extends SceneProps, Omit<MapRigProps, "labelsRef"> {
  labels: MapLabel[];
}

export function MapCanvas({ active, onReady, labels, ...rig }: MapCanvasProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const [compiled, setCompiled] = useState(false);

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
        <MapRig {...rig} labelsRef={labelsRef} />
      </Canvas>
      <div ref={labelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map(({ text, visible }) => (
          <span key={text} hidden={!visible} className="absolute left-0 top-0 rounded bg-(--page-bg)/75 px-1.5 font-mono text-xs whitespace-nowrap text-(--ink)">{text}</span>
        ))}
      </div>
    </>
  );
}
