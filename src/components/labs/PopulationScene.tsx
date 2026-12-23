"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Color, CylinderGeometry, InstancedBufferAttribute, InstancedBufferGeometry, LineBasicMaterial, MathUtils, Matrix4, Ray, ShaderMaterial, Vector3, type Group } from "three";
import { capitals, hexagonAt, hexagons, hexagonWidth, type Scope } from "@/lib/open-data/population";
import { states } from "@/lib/open-data/states";
import type { SceneProps } from "./LabStage";
import { createOutline, MAP_SCALE } from "./map-geometry";
import { MapCanvas, useThemeColors } from "./MapRig";
import { hexagonFragmentShader, hexagonVertexShader } from "./shaders";

const MIN_HEIGHT = 0.03;
const MAX_HEIGHT = 3.2;
const RELIEF_POWER = 0.4;
// Espaço entre hexágonos vizinhos.
const FILL = 0.9;
const LABEL_COUNT = 6;
const PICKING_STEP = 0.03;

export interface HoveredPlace {
  hexagon: number;
  x: number;
  y: number;
}

function createHexagons() {
  const prism = new CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5).toNonIndexed();
  const radius = (hexagonWidth / Math.sqrt(3)) * FILL * MAP_SCALE;
  prism.scale(radius, radius, 1);
  prism.computeVertexNormals();
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", prism.getAttribute("position"));
  geometry.setAttribute("normal", prism.getAttribute("normal"));
  geometry.setAttribute("aCenter", new InstancedBufferAttribute(new Float32Array(hexagons.flatMap(({ x, y }) => [x * MAP_SCALE, y * MAP_SCALE])), 2));
  geometry.setAttribute("aDensity", new InstancedBufferAttribute(new Float32Array(hexagons.map(({ density }) => density)), 1));
  geometry.setAttribute("aState", new InstancedBufferAttribute(new Float32Array(hexagons.map(({ state }) => state)), 1));
  geometry.setAttribute("aRank", new InstancedBufferAttribute(new Float32Array(hexagons.length).fill(2), 1));
  geometry.instanceCount = hexagons.length;
  return geometry;
}

const createMaterial = (maximum: number) =>
  new ShaderMaterial({
    vertexShader: hexagonVertexShader,
    fragmentShader: hexagonFragmentShader,
    uniforms: {
      uMaximum: { value: maximum },
      uRelief: { value: 0 },
      uShare: { value: 0 },
      uHeight: { value: 0 },
      uHovered: { value: -1 },
      uScope: { value: new Array(states.length).fill(1) },
      uBase: { value: new Color() },
      uShade: { value: new Color() },
      uLow: { value: new Color() },
      uHigh: { value: new Color() },
      uAccent: { value: new Color() },
    },
  });

const createAnchors = () => capitals.map(({ hexagon }) => new Vector3(hexagons[hexagon].x * MAP_SCALE, hexagons[hexagon].y * MAP_SCALE, 0));

interface PopulationProps {
  scope: Scope;
  // Parte da população em destaque, de 0 a 1.
  share: number;
  ranks: Float32Array;
  maximum: number;
  enhanced: boolean;
  hovered: number | null;
  onHover: (hovered: HoveredPlace | null) => void;
  onSelect: (state: number) => void;
}

function PopulationMap({ scope, share, ranks, maximum, enhanced, hovered, anchors, onHover, onSelect }: PopulationProps & { anchors: RefObject<Vector3[]> }) {
  const groupRef = useRef<Group>(null);
  const initialMaximum = useRef(maximum);
  const geometry = useMemo(() => createHexagons(), []);
  const materialRef = useRef<ShaderMaterial>(null);
  const material = useMemo(() => createMaterial(1), []);
  const outlines = useMemo(() => states.map(({ polygons }) => createOutline(polygons, MIN_HEIGHT * 1.5)), []);
  const outlineMaterial = useMemo(() => new LineBasicMaterial({ transparent: true, opacity: 0.55 }), []);

  useEffect(() => () => {
    [geometry, material, ...outlines, outlineMaterial].forEach((resource) => resource.dispose());
  }, [geometry, material, outlines, outlineMaterial]);

  useEffect(() => {
    const attribute = geometry.getAttribute("aRank") as InstancedBufferAttribute;
    attribute.copyArray(ranks);
    attribute.needsUpdate = true;
  }, [geometry, ranks]);

  useThemeColors((read) => {
    const { uBase, uShade, uLow, uHigh, uAccent } = material.uniforms;
    read(uBase.value, "--page-bg");
    read(uShade.value, "--map-shade");
    read(uLow.value, "--map-low");
    read(uHigh.value, "--map-high");
    read(uAccent.value, "--data-outreach");
    read(outlineMaterial.color, "--particle-far");
  });

  const heightAt = (hexagon: number) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return 0;
    const { density, state } = hexagons[hexagon];
    const level = Math.min(density / uniforms.uMaximum.value, 1);
    return MIN_HEIGHT + uniforms.uHeight.value * MathUtils.lerp(level, level ** RELIEF_POWER, uniforms.uRelief.value) * uniforms.uScope.value[state];
  };

  useFrame((_, frameDelta) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return;
    const delta = Math.min(frameDelta, 0.1);
    const approach = (name: string, target: number, speed: number) => { uniforms[name].value = MathUtils.damp(uniforms[name].value, target, speed, delta); };
    // Na abertura a escala já é a certa; só a altura cresce.
    if (uniforms.uHeight.value === 0) uniforms.uMaximum.value = initialMaximum.current;
    approach("uMaximum", maximum, 4);
    approach("uHeight", MAX_HEIGHT, 2.5);
    approach("uRelief", enhanced ? 1 : 0, 4);
    approach("uShare", share, 5);
    uniforms.uHovered.value = hovered ?? -1;
    uniforms.uScope.value.forEach((value: number, state: number, scopes: number[]) => {
      scopes[state] = MathUtils.damp(value, scope === null || scope === state ? 1 : 0, 5, delta);
    });
    capitals.forEach(({ hexagon }, index) => { anchors.current[index].z = heightAt(hexagon); });
  });

  // As alturas só existem na placa de vídeo: percorre o raio do ponteiro até tocar a primeira torre.
  function placeUnder({ ray }: ThreeEvent<PointerEvent | MouseEvent>) {
    if (!groupRef.current) return;
    const local = new Ray().copy(ray).applyMatrix4(new Matrix4().copy(groupRef.current.matrixWorld).invert());
    const { origin, direction } = local;
    if (direction.z >= 0) return;
    const start = (MAX_HEIGHT + MIN_HEIGHT - origin.z) / direction.z;
    const end = -origin.z / direction.z;
    for (let distance = start; distance <= end; distance += PICKING_STEP) {
      const hexagon = hexagonAt((origin.x + direction.x * distance) / MAP_SCALE, (origin.y + direction.y * distance) / MAP_SCALE);
      if (hexagon !== undefined && heightAt(hexagon) >= origin.z + direction.z * distance) return hexagon;
    }
  }

  function handleMove(event: ThreeEvent<PointerEvent>) {
    if (event.pointerType !== "mouse") return;
    const hexagon = placeUnder(event);
    onHover(hexagon === undefined ? null : { hexagon, x: event.clientX, y: event.clientY });
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    // Um arraste para girar também termina em clique; delta é a distância percorrida.
    const hexagon = event.delta < 6 ? placeUnder(event) : undefined;
    if (hexagon !== undefined) onSelect(hexagons[hexagon].state);
  }

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} frustumCulled={false} raycast={() => null}>
        <primitive object={material} ref={materialRef} attach="material" />
      </mesh>
      {outlines.map((outline, state) => <lineSegments key={states[state].code} geometry={outline} material={outlineMaterial} raycast={() => null} />)}
      {/* Área invisível que recebe o ponteiro no lugar das torres. */}
      <mesh position-z={-0.05} onPointerMove={handleMove} onPointerOut={() => onHover(null)} onClick={handleClick}>
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

const densestCapitals = capitals.map(({ hexagon }, index) => ({ index, density: hexagons[hexagon].density })).sort((a, b) => b.density - a.density).slice(0, LABEL_COUNT).map(({ index }) => index);

export default function PopulationScene({ view, active, onReady, ...map }: PopulationProps & SceneProps) {
  const anchors = useRef(createAnchors());
  const { scope } = map;
  const labels = useMemo(() => capitals.map(({ name, state }, index) => ({ text: name, visible: scope === null ? densestCapitals.includes(index) : state === scope })), [scope]);

  return (
    <MapCanvas view={view} active={active} onReady={onReady} anchors={anchors} labels={labels}>
      <PopulationMap {...map} anchors={anchors} />
    </MapCanvas>
  );
}
