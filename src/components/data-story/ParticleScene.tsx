"use client";

import { useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { MathUtils, Vector3, type Group } from "three";
import type { Locale } from "@/lib/i18n/routes";
import { expenses, months, type GroupFilter } from "@/lib/open-data/expenses";
import { ColumnTargets, type HoveredColumn } from "./ColumnTargets";
import { columnPosition, flowSteps, systems, type Vector } from "./layout";
import { ParticleField } from "./ParticleField";
import { STAGES } from "./stages";

interface SceneLabel {
  text: string;
  position: Vector;
  stage: number;
  className: string;
}

const STATE_LABEL_STEP = 3;
const DESKTOP_WIDTH = 1024;
// Proporção da tela em que as câmeras de desktop foram ajustadas.
const DESKTOP_ASPECT = 1.9;
const lastState = expenses.states.length - 1;

function createLabels(locale: Locale): SceneLabel[] {
  return [
    ...systems.map(({ name, position: [x, y, z], radius }, index): SceneLabel => ({
      text: name[locale],
      position: [x, index === 0 ? y : y + Math.sign(y) * (radius + 0.28), z],
      stage: STAGES.software,
      className: index === 0 ? "rounded-full bg-(--story-bg)/85 px-4 py-2 text-base font-semibold text-(--ink)" : "text-sm text-(--ink-85)",
    })),
    ...months[locale].map((text, month): SceneLabel => {
      const [x, y, z] = columnPosition(lastState, month);
      return { text, position: [x, y, z + 0.6], stage: STAGES.data, className: `font-mono text-xs text-(--ink-75) ${month % 3 ? "max-lg:hidden" : ""}` };
    }),
    ...expenses.states.flatMap((text, state): SceneLabel[] => {
      if (state % STATE_LABEL_STEP) return [];
      const [x, y, z] = columnPosition(state, 0);
      return [{ text, position: [x - 0.7, y, z], stage: STAGES.data, className: "font-mono text-xs text-(--ink-75)" }];
    }),
    ...flowSteps.map(({ name, position }): SceneLabel => ({
      text: name[locale],
      position,
      stage: STAGES.automation,
      className: "max-w-28 text-center text-sm leading-tight text-(--ink-85) lg:max-w-none",
    })),
  ];
}

interface View {
  distance: number;
  height: number;
  turn: number;
  // Deslocamento da cena, em fração da área visível.
  shiftX: number;
  shiftY: number;
}

// No desktop a cena divide a tela com o texto; no celular, fica na metade de cima.
const desktopViews: View[] = [
  { distance: 9.5, height: 0, turn: 0, shiftX: 0.14, shiftY: 0 },
  { distance: 13, height: 0.8, turn: 0.2, shiftX: 0.22, shiftY: 0 },
  { distance: 15.5, height: 7.5, turn: 0.72, shiftX: 0.2, shiftY: -0.02 },
  { distance: 12.5, height: 1.2, turn: -0.12, shiftX: 0.22, shiftY: 0.02 },
  { distance: 12, height: 2.6, turn: 0, shiftX: 0, shiftY: 0 },
  { distance: 10, height: 0.6, turn: 0, shiftX: 0.22, shiftY: 0 },
];
const mobileViews: View[] = [
  { distance: 12, height: 0, turn: 0, shiftX: 0, shiftY: 0.2 },
  { distance: 24, height: 1, turn: 0.2, shiftX: 0, shiftY: 0.22 },
  { distance: 31, height: 14, turn: 0.72, shiftX: 0, shiftY: 0.25 },
  { distance: 24, height: 1.5, turn: -0.12, shiftX: 0, shiftY: 0.22 },
  { distance: 13, height: 2.6, turn: 0, shiftX: 0, shiftY: 0 },
  { distance: 20, height: 0.6, turn: 0, shiftX: 0, shiftY: 0.3 },
];

function viewAt(views: View[], stage: number): View {
  const index = Math.min(Math.floor(stage), views.length - 2);
  const mix = stage - index;
  const [from, to] = [views[index], views[index + 1]];
  return {
    distance: MathUtils.lerp(from.distance, to.distance, mix),
    height: MathUtils.lerp(from.height, to.height, mix),
    turn: MathUtils.lerp(from.turn, to.turn, mix),
    shiftX: MathUtils.lerp(from.shiftX, to.shiftX, mix),
    shiftY: MathUtils.lerp(from.shiftY, to.shiftY, mix),
  };
}

interface StageProps {
  stage: RefObject<number>;
  rotation: RefObject<number>;
  filter: GroupFilter;
  labels: SceneLabel[];
  labelsRef: RefObject<HTMLDivElement | null>;
  onHover: (column: HoveredColumn | null) => void;
}

function Stage({ stage, rotation, filter, labels, labelsRef, onHover }: StageProps) {
  const group = useRef<Group>(null);
  const projected = useRef(new Vector3());
  const smoothStage = useRef(0);
  const getState = useThree((state) => state.get);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const { camera, size } = getState();

    smoothStage.current = MathUtils.damp(smoothStage.current, stage.current, 7, delta);
    const isDesktop = size.width >= DESKTOP_WIDTH;
    const view = viewAt(isDesktop ? desktopViews : mobileViews, smoothStage.current);
    // Telas mais estreitas afastam a câmera, para a cena não chegar ao texto.
    const fit = isDesktop ? Math.max(1, (DESKTOP_ASPECT * size.height) / size.width) : 1;
    camera.position.set(0, view.height * fit, view.distance * fit);
    camera.lookAt(0, 0, 0);

    // elements[5] é o inverso da tangente do meio ângulo de visão.
    const visibleHeight = (2 * camera.position.length()) / camera.projectionMatrix.elements[5];
    const visibleWidth = (visibleHeight * size.width) / size.height;
    group.current.position.set(view.shiftX * visibleWidth, view.shiftY * visibleHeight, 0);
    const chartMix = MathUtils.clamp(1 - Math.abs(smoothStage.current - STAGES.data), 0, 1);
    const sway = Math.sin(clock.elapsedTime * 0.12) * 0.12 * (1 - chartMix);
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, view.turn + sway + rotation.current * chartMix, 8, delta);
    group.current.updateMatrixWorld();

    labels.forEach((label, index) => {
      const element = labelsRef.current?.children[index] as HTMLElement | undefined;
      if (!element) return;
      const opacity = MathUtils.clamp(1 - Math.abs(smoothStage.current - label.stage) * 5, 0, 1);
      element.style.opacity = String(opacity);
      if (!opacity || !group.current) return;
      projected.current.set(...label.position).applyMatrix4(group.current.matrixWorld).project(camera);
      const x = (projected.current.x * 0.5 + 0.5) * size.width;
      const y = (0.5 - projected.current.y * 0.5) * size.height;
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
  });

  return (
    <group ref={group}>
      <ParticleField stage={smoothStage} filter={filter} />
      <ColumnTargets stage={smoothStage} filter={filter} onHover={onHover} />
    </group>
  );
}

interface ParticleSceneProps extends Omit<StageProps, "labels" | "labelsRef"> {
  locale: Locale;
  active: boolean;
  eventSource: RefObject<HTMLElement | null>;
  onReady: () => void;
}

export default function ParticleScene({ locale, active, eventSource, onReady, ...stageProps }: ParticleSceneProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const labels = useMemo(() => createLabels(locale), [locale]);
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
        camera={{ fov: 45, near: 0.1, far: 60 }}
        frameloop={active && compiled ? "always" : "never"}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        eventSource={eventSource as RefObject<HTMLElement>}
        eventPrefix="client"
        onCreated={handleCreated}
      >
        <Stage {...stageProps} labels={labels} labelsRef={labelsRef} />
      </Canvas>
      <div ref={labelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map(({ text, className, stage }) => (
          <span key={`${stage}-${text}`} className={`absolute left-0 top-0 lg:whitespace-nowrap opacity-0 ${className}`}>{text}</span>
        ))}
      </div>
    </>
  );
}
