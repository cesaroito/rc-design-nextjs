"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, CylinderGeometry, InstancedBufferAttribute, InstancedBufferGeometry, LineBasicMaterial, MathUtils, MeshBasicMaterial, ShaderMaterial, Vector3 } from "three";
import { cities, isInScope } from "@/lib/open-data/amendments";
import type { Scope } from "@/lib/open-data/population";
import { states } from "@/lib/open-data/states";
import type { SceneProps } from "./LabStage";
import { createOutline, createStateGeometry, MAP_SCALE } from "./map-geometry";
import { MapCanvas, useThemeColors } from "./MapRig";
import { cityVertexShader, hexagonFragmentShader } from "./shaders";
import { TowerPointer, type HoveredTower } from "./TowerPointer";

const MIN_HEIGHT = 0.05;
const MAX_HEIGHT = 3;
const RELIEF_POWER = 0.4;
const GROUND = 0.02;
// Em unidades do mapa; uma unidade tem cerca de 4,3 km.
const TOWER_RADIUS = 2.6;
const PICKING_RADIUS = 5;
const LABEL_COUNT = 5;
const LABEL_DISTANCE = 100;

function createTowers() {
  const prism = new CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5).toNonIndexed();
  prism.scale(TOWER_RADIUS * MAP_SCALE, TOWER_RADIUS * MAP_SCALE, 1);
  prism.computeVertexNormals();
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", prism.getAttribute("position"));
  geometry.setAttribute("normal", prism.getAttribute("normal"));
  geometry.setAttribute("aCenter", new InstancedBufferAttribute(new Float32Array(cities.flatMap(({ x, y }) => [x * MAP_SCALE, y * MAP_SCALE])), 2));
  geometry.setAttribute("aState", new InstancedBufferAttribute(new Float32Array(cities.map(({ state }) => state)), 1));
  for (const name of ["aFrom", "aLevel", "aMark"]) geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(cities.length), 1));
  geometry.instanceCount = cities.length;
  return geometry;
}

const createMaterial = () =>
  new ShaderMaterial({
    vertexShader: cityVertexShader,
    fragmentShader: hexagonFragmentShader,
    uniforms: {
      uMix: { value: 0 },
      uRelief: { value: 0 },
      uHeight: { value: MAX_HEIGHT },
      uHovered: { value: -1 },
      uSelected: { value: -1 },
      uScope: { value: new Array(states.length).fill(1) },
      uBase: { value: new Color() },
      uShade: { value: new Color() },
      uLow: { value: new Color() },
      uHigh: { value: new Color() },
      uAccent: { value: new Color() },
    },
  });

// Grade que responde quais cidades estão perto de um ponto sem percorrer todas.
const cellOf = (value: number) => Math.floor(value / PICKING_RADIUS);
const citiesByCell = new Map<string, number[]>();
cities.forEach(({ x, y }, city) => {
  const key = `${cellOf(x)},${cellOf(y)}`;
  citiesByCell.set(key, [...(citiesByCell.get(key) ?? []), city]);
});
const around = [-1, 0, 1];
const citiesNear = (x: number, y: number) =>
  around.flatMap((column) => around.flatMap((row) => citiesByCell.get(`${cellOf(x) + column},${cellOf(y) + row}`) ?? []))
    .map((city) => ({ city, distance: Math.hypot(cities[city].x - x, cities[city].y - y) }))
    .filter(({ distance }) => distance < PICKING_RADIUS)
    .sort((a, b) => a.distance - b.distance);

interface AmendmentsProps {
  // Entre 0 e 1, na ordem dos municípios.
  levels: number[];
  // Primeiras cidades do ranking, em destaque.
  leaders: number[];
  selected: number | null;
  scope: Scope;
  enhanced: boolean;
  hovered: number | null;
  onHover: (hovered: HoveredTower | null) => void;
  onSelect: (city: number) => void;
}

function CitiesMap({ levels, leaders, selected, scope, enhanced, hovered, labelled, anchors, onHover, onSelect }: AmendmentsProps & { labelled: number[]; anchors: RefObject<Vector3[]> }) {
  const geometry = useMemo(() => createTowers(), []);
  const material = useMemo(() => createMaterial(), []);
  const materialRef = useRef<ShaderMaterial>(null);
  const grounds = useMemo(() => states.map(({ polygons }) => createStateGeometry(polygons)), []);
  const groundMaterial = useMemo(() => new MeshBasicMaterial(), []);
  const outlines = useMemo(() => states.map(({ polygons }) => createOutline(polygons, GROUND * 1.5)), []);
  const outlineMaterial = useMemo(() => new LineBasicMaterial({ transparent: true, opacity: 0.55 }), []);

  useEffect(() => () => {
    [geometry, material, ...grounds, groundMaterial, ...outlines, outlineMaterial].forEach((resource) => resource.dispose());
  }, [geometry, material, grounds, groundMaterial, outlines, outlineMaterial]);

  const attribute = (name: string) => geometry.getAttribute(name) as InstancedBufferAttribute;
  // Quanto da troca de filtro já aconteceu, de 0 a 1.
  const mix = useRef(0);

  // Começa da altura que está na tela agora, para trocar de filtro sem salto.
  useEffect(() => {
    const [from, to] = [geometry.getAttribute("aFrom") as InstancedBufferAttribute, geometry.getAttribute("aLevel") as InstancedBufferAttribute];
    from.copyArray(levels.map((_, city) => MathUtils.lerp(from.getX(city), to.getX(city), mix.current)));
    to.copyArray(levels);
    from.needsUpdate = to.needsUpdate = true;
    mix.current = 0;
  }, [geometry, levels]);

  useEffect(() => {
    const marks = geometry.getAttribute("aMark") as InstancedBufferAttribute;
    marks.copyArray(new Float32Array(cities.length));
    leaders.forEach((city) => marks.setX(city, 1));
    marks.needsUpdate = true;
  }, [geometry, leaders]);

  useThemeColors((read) => {
    const { uBase, uShade, uLow, uHigh, uAccent } = material.uniforms;
    read(uBase.value, "--page-bg");
    read(uShade.value, "--map-shade");
    read(uLow.value, "--map-low");
    read(uHigh.value, "--map-high");
    read(uAccent.value, "--data-outreach");
    read(outlineMaterial.color, "--particle-far");
    groundMaterial.color.copy(uBase.value).lerp(uLow.value, 0.5);
  });

  const heightAt = (city: number) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return 0;
    const level = MathUtils.lerp(attribute("aFrom").getX(city), attribute("aLevel").getX(city), mix.current);
    return MIN_HEIGHT + MAX_HEIGHT * MathUtils.lerp(level, level ** RELIEF_POWER, uniforms.uRelief.value) * uniforms.uScope.value[cities[city].state];
  };

  useFrame((_, frameDelta) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return;
    const delta = Math.min(frameDelta, 0.1);
    mix.current = MathUtils.damp(mix.current, 1, 3.5, delta);
    uniforms.uMix.value = mix.current;
    uniforms.uRelief.value = MathUtils.damp(uniforms.uRelief.value, enhanced ? 1 : 0, 4, delta);
    uniforms.uHovered.value = hovered ?? -1;
    uniforms.uSelected.value = selected ?? -1;
    uniforms.uScope.value.forEach((value: number, state: number, scopes: number[]) => {
      scopes[state] = MathUtils.damp(value, scope === null || scope === state ? 1 : 0, 5, delta);
    });
    labelled.forEach((city, index) => anchors.current[index].set(cities[city].x * MAP_SCALE, cities[city].y * MAP_SCALE, heightAt(city)));
  });

  const cityUnder = (x: number, y: number, z: number) =>
    citiesNear(x / MAP_SCALE, y / MAP_SCALE).find(({ city }) => isInScope(city, scope) && heightAt(city) >= z)?.city;

  return (
    <group>
      <mesh geometry={geometry} frustumCulled={false} raycast={() => null}>
        <primitive object={material} ref={materialRef} attach="material" />
      </mesh>
      {states.map(({ code }, state) => (
        <mesh key={code} geometry={grounds[state]} material={groundMaterial} scale-z={GROUND} raycast={() => null}>
          <lineSegments geometry={outlines[state]} material={outlineMaterial} scale-z={1 / GROUND} raycast={() => null} />
        </mesh>
      ))}
      <TowerPointer maxHeight={MAX_HEIGHT + MIN_HEIGHT} towerAt={cityUnder} onHover={onHover} onSelect={onSelect} />
    </group>
  );
}

// A cidade escolhida e as primeiras do ranking, sem etiquetas sobrepostas em uma mesma região.
function citiesToLabel(leaders: number[], selected: number | null) {
  const chosen = selected === null ? [] : [selected];
  for (const city of leaders) {
    const isFree = chosen.every((other) => Math.hypot(cities[other].x - cities[city].x, cities[other].y - cities[city].y) > LABEL_DISTANCE);
    if (isFree && chosen.length < LABEL_COUNT) chosen.push(city);
  }
  return chosen;
}

export default function AmendmentsScene({ view, active, onReady, ...map }: AmendmentsProps & SceneProps) {
  const anchors = useRef(Array.from({ length: LABEL_COUNT }, () => new Vector3()));
  const { leaders, selected } = map;
  const labelled = useMemo(() => citiesToLabel(leaders, selected), [leaders, selected]);
  const labels = labelled.map((city) => ({ text: `${cities[city].name}, ${cities[city].code}`, visible: true }));

  return (
    <MapCanvas view={view} active={active} onReady={onReady} anchors={anchors} labels={labels}>
      <CitiesMap {...map} labelled={labelled} anchors={anchors} />
    </MapCanvas>
  );
}
