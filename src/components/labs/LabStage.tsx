"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCanRender3d } from "@/components/data-story/environment";
import { SceneBoundary } from "@/components/data-story/SceneBoundary";
import type { Locale } from "@/lib/i18n/routes";
import { sharedCopy } from "./copy";
import type { MapView } from "./MapRig";

const RADIANS_PER_PIXEL = 0.006;
const TILT_LIMITS = [0.15, 1.3];
const ZOOM_LIMITS = [0.7, 3.2];

const clamp = (value: number, [low, high]: number[]) => Math.min(Math.max(value, low), high);
const iconButton = "inline-flex size-10 items-center justify-center rounded-xl border border-(--line) bg-(--page-bg)/80 text-(--ink) hover:bg-(--surface-alt) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";

export interface SceneProps {
  view: RefObject<MapView>;
  active: boolean;
  onReady: () => void;
}

interface LabStageProps {
  initialView: MapView;
  locale: Locale;
  hint: string;
  legend: ReactNode;
  // Mapa plano: aparece antes do 3D e fica no lugar dele quando o aparelho não o suporta.
  flatMap: ReactNode;
  scene: (props: SceneProps) => ReactNode;
  onLeave: () => void;
}

// Área do mapa: cuida de arraste, zoom, carga do 3D e pausa fora da tela.
export function LabStage({ initialView, locale, hint, legend, flatMap, scene, onLeave }: LabStageProps) {
  const copy = sharedCopy[locale].map;
  const stageRef = useRef<HTMLDivElement>(null);
  const view = useRef<MapView>({ ...initialView });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const canRender3d = useCanRender3d() && !failed;
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  // O 3D só começa a baixar depois que a página terminou de carregar.
  useEffect(() => {
    const start = () => setLoaded(true);
    const timer = document.readyState === "complete" ? setTimeout(start) : undefined;
    addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);

  useEffect(() => {
    if (!stageRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  function handleDrag(event: PointerEvent) {
    if (!drag.current) return;
    view.current.spin += (event.clientX - drag.current.x) * RADIANS_PER_PIXEL;
    // No toque, o arraste vertical continua rolando a página.
    if (event.pointerType === "mouse") view.current.tilt = clamp(view.current.tilt - (event.clientY - drag.current.y) * RADIANS_PER_PIXEL, TILT_LIMITS);
    drag.current = { x: event.clientX, y: event.clientY };
  }

  const stopDrag = () => { drag.current = null; };
  const zoomBy = (factor: number) => { view.current.zoom = clamp(view.current.zoom * factor, ZOOM_LIMITS); };

  return (
    <div id="lab-stage" className="scroll-mt-20 lg:absolute lg:top-0 lg:right-0 lg:left-80 lg:h-[max(36rem,calc(100svh-4rem))] xl:left-0 xl:h-[max(44rem,calc(100svh-4rem))]">
      <div
        ref={stageRef}
        className="relative h-[min(100vw,70svh)] cursor-grab touch-pan-y select-none active:cursor-grabbing max-lg:-mx-4 lg:h-full"
        onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; }}
        onPointerMove={handleDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onPointerLeave={() => { stopDrag(); onLeave(); }}
      >
        <div className={`absolute inset-0 transition-opacity duration-500 ${ready && canRender3d ? "pointer-events-none opacity-0" : "opacity-100"}`}>{flatMap}</div>
        {canRender3d && loaded && (
          <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}>
            <SceneBoundary onError={() => setFailed(true)}>{scene({ view, active, onReady: () => setReady(true) })}</SceneBoundary>
          </div>
        )}
        {canRender3d && (
          <div className="absolute right-3 bottom-3 flex flex-col gap-2 lg:right-6 lg:bottom-6 xl:right-[23rem]" onPointerDown={(event) => event.stopPropagation()}>
            <button type="button" aria-label={copy.zoomIn} title={copy.zoomIn} onClick={() => zoomBy(1.25)} className={iconButton}><Plus className="size-4" aria-hidden="true" /></button>
            <button type="button" aria-label={copy.zoomOut} title={copy.zoomOut} onClick={() => zoomBy(0.8)} className={iconButton}><Minus className="size-4" aria-hidden="true" /></button>
            <button type="button" aria-label={copy.reset} title={copy.reset} onClick={() => { view.current = { ...initialView }; }} className={iconButton}><RotateCcw className="size-4" aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-(--ink-75) lg:pointer-events-none lg:absolute lg:bottom-6 lg:left-6 lg:mt-0 lg:max-w-56 xl:left-[23rem]">
        {canRender3d && <p>{hint}</p>}
        <div className="flex flex-wrap items-center gap-2"><span className="sr-only">{copy.scale}: </span>{legend}</div>
      </div>
    </div>
  );
}
