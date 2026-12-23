"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCanRender3d } from "@/components/data-story/environment";
import { SceneBoundary } from "@/components/data-story/SceneBoundary";
import { displayHeading, eyebrow, lead } from "@/components/ui/styles";
import type { LocaleProps } from "@/lib/i18n/routes";
import { expenses, formatReais, MONTH_COUNT } from "@/lib/open-data/expenses";
import { monthSteps, rankStates, scaleMaximum, states, stateValue, type MapFilter } from "@/lib/open-data/states";
import { labsCopy } from "./copy";
import { FlatMap } from "./FlatMap";
import { MapControls } from "./MapControls";
import type { HoveredState, MapView } from "./MapScene";
import { toggleState, type Selection } from "./selection";
import { StateComparison } from "./StateComparison";
import { StateRanking } from "./StateRanking";

const MapScene = dynamic(() => import("./MapScene"), { ssr: false });

const PLAY_INTERVAL = 1100;
const RADIANS_PER_PIXEL = 0.006;
const TILT_LIMITS = [0.15, 1.3];
const ZOOM_LIMITS = [0.7, 2.2];
const INITIAL_VIEW: MapView = { spin: -0.16, tilt: 0.78, zoom: 0.94 };

const clamp = (value: number, [low, high]: number[]) => Math.min(Math.max(value, low), high);
const iconButton = "inline-flex size-10 items-center justify-center rounded-xl border border-(--line) bg-(--page-bg)/80 text-(--ink) hover:bg-(--surface-alt) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";

export function BrazilExplorer({ source, locale = "pt" }: { source: ReactNode } & LocaleProps) {
  const copy = labsCopy[locale];
  const stageRef = useRef<HTMLDivElement>(null);
  const view = useRef<MapView>({ ...INITIAL_VIEW });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const canRender3d = useCanRender3d() && !failed;
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [filter, setFilter] = useState<MapFilter>({ metric: "total", group: null, month: null });
  const [selection, setSelection] = useState<Selection>([null, null]);
  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [playing, setPlaying] = useState(false);

  const maximum = useMemo(() => scaleMaximum(filter), [filter]);
  const ranking = useMemo(() => rankStates(filter), [filter]);
  const levels = useMemo(() => states.map((_, state) => Math.max(stateValue(state, filter), 0) / maximum), [filter, maximum]);
  const steps = useMemo(() => states.map((_, state) => monthSteps(state, filter)), [filter]);
  const select = (state: number) => setSelection((current) => toggleState(current, state));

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
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (filter.month === MONTH_COUNT - 1) setPlaying(false);
      else setFilter({ ...filter, month: (filter.month ?? -1) + 1 });
    }, PLAY_INTERVAL);
    return () => clearTimeout(timer);
  }, [playing, filter]);

  function handlePlay(next: boolean) {
    // Do ano todo ou do fim, recomeça em janeiro.
    if (next && (filter.month === null || filter.month === MONTH_COUNT - 1)) setFilter({ ...filter, month: 0 });
    setPlaying(next);
  }

  function handleChange(change: Partial<MapFilter>) {
    if ("month" in change) setPlaying(false);
    setFilter({ ...filter, ...change });
  }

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
    <div className="container-rc">
      <div className="grid gap-x-6 gap-y-6 py-8 md:py-10 lg:grid-cols-[18rem_1fr] xl:grid-cols-[18rem_1fr_18rem]">
        <div>
          <p className={`mb-3 ${eyebrow}`}>{copy.eyebrow}</p>
          <h1 className={`mb-4 ${displayHeading} xl:text-5xl`}>{copy.title}</h1>
          <p className={`mb-6 ${lead} lg:text-base`}>{copy.text(expenses.year)}</p>
          <div className="max-lg:hidden"><MapControls filter={filter} playing={playing} locale={locale} onChange={handleChange} onPlay={handlePlay} /></div>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 xl:row-span-1">
          <div
            ref={stageRef}
            className="relative h-[min(100vw,70svh)] cursor-grab touch-pan-y select-none active:cursor-grabbing max-lg:-mx-4 lg:h-[calc(100svh-14rem)] lg:min-h-[32rem]"
            onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; }}
            onPointerMove={handleDrag}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onPointerLeave={() => { stopDrag(); setHovered(null); }}
          >
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready && canRender3d ? "pointer-events-none opacity-0" : "opacity-100"}`}>
              <FlatMap label={copy.map.label} levels={levels} selection={selection} onSelect={select} />
            </div>
            {canRender3d && loaded && (
              <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}>
                <SceneBoundary onError={() => setFailed(true)}>
                  <MapScene
                    levels={levels}
                    monthSteps={steps}
                    selection={selection}
                    hovered={hovered?.state ?? null}
                    view={view}
                    active={visible}
                    onHover={setHovered}
                    onSelect={select}
                    onReady={() => setReady(true)}
                  />
                </SceneBoundary>
              </div>
            )}
            {canRender3d && (
              <div className="absolute right-3 bottom-3 flex flex-col gap-2 lg:right-0" onPointerDown={(event) => event.stopPropagation()}>
                <button type="button" aria-label={copy.map.zoomIn} title={copy.map.zoomIn} onClick={() => zoomBy(1.25)} className={iconButton}><Plus className="size-4" aria-hidden="true" /></button>
                <button type="button" aria-label={copy.map.zoomOut} title={copy.map.zoomOut} onClick={() => zoomBy(0.8)} className={iconButton}><Minus className="size-4" aria-hidden="true" /></button>
                <button type="button" aria-label={copy.map.reset} title={copy.map.reset} onClick={() => { view.current = { ...INITIAL_VIEW }; }} className={iconButton}><RotateCcw className="size-4" aria-hidden="true" /></button>
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-(--ink-75)">
            {canRender3d && <p>{copy.map.hint}</p>}
            <p className="flex items-center gap-2">
              <span className="sr-only">{copy.map.scale}: </span>R$ 0
              <span aria-hidden="true" className="h-2 w-24 rounded-full bg-linear-to-r from-(--map-low) to-(--map-high)" />
              {formatReais(maximum, locale)}
            </p>
          </div>
        </div>

        <div className="lg:hidden"><MapControls filter={filter} playing={playing} locale={locale} onChange={handleChange} onPlay={handlePlay} /></div>
        <div className="lg:col-start-1 xl:col-start-3 xl:row-start-1">
          <StateComparison selection={selection} filter={filter} ranking={ranking} locale={locale} onClear={() => setSelection([null, null])} />
        </div>
      </div>

      <StateRanking ranking={ranking} selection={selection} locale={locale} onSelect={select} />
      {source}

      {hovered && (
        <div
          role="status"
          className="pointer-events-none fixed z-40 rounded-lg border border-(--line) bg-(--surface) px-3 py-2 text-sm shadow-xl"
          style={{ left: hovered.x, top: hovered.y, transform: "translate(-50%, calc(-100% - 16px))" }}
        >
          <span className="text-(--ink-75)">{states[hovered.state].name}</span>{" "}
          <strong className="font-mono font-normal">{formatReais(stateValue(hovered.state, filter), locale)}</strong>
        </div>
      )}
    </div>
  );
}
