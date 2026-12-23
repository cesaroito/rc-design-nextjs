"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import type { LocaleProps } from "@/lib/i18n/routes";
import { expenses, formatReais, MONTH_COUNT } from "@/lib/open-data/expenses";
import { monthSteps, rankStates, scaleMaximum, states, stateValue, type MapFilter } from "@/lib/open-data/states";
import { labsCopy } from "./copy";
import { FlatMap } from "./FlatMap";
import { expensesGuide } from "./guide-copy";
import { LabGuide } from "./LabGuide";
import { LabLayout } from "./LabLayout";
import { LabStage } from "./LabStage";
import { MapControls } from "./MapControls";
import type { HoveredState } from "./MapScene";
import { MapTooltip } from "./MapTooltip";
import { ScaleLegend } from "./ScaleLegend";
import { toggleState, type Selection } from "./selection";
import { StateComparison } from "./StateComparison";
import { StateRanking } from "./StateRanking";
import { usePlayback } from "./usePlayback";

const MapScene = dynamic(() => import("./MapScene"), { ssr: false });

const PLAY_INTERVAL = 1100;
const INITIAL_VIEW = { spin: -0.16, tilt: 0.78, zoom: 1 };
const WHOLE_YEAR: MapFilter = { metric: "total", group: null, month: null };
const TRANSPORT = 1;

const indexOf = (code: string) => states.findIndex((state) => state.code === code);
const leaderBy = (metric: MapFilter["metric"]) => states[rankStates({ ...WHOLE_YEAR, metric })[0].state].name;

export function BrazilExplorer({ source, locale = "pt" }: { source: ReactNode } & LocaleProps) {
  const copy = labsCopy[locale];
  const [filter, setFilter] = useState<MapFilter>(WHOLE_YEAR);
  const [selection, setSelection] = useState<Selection>([null, null]);
  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [playing, setPlaying] = usePlayback(PLAY_INTERVAL, () => {
    const month = (filter.month ?? -1) + 1;
    if (month < MONTH_COUNT) setFilter({ ...filter, month });
    return month < MONTH_COUNT - 1;
  });

  const maximum = useMemo(() => scaleMaximum(filter), [filter]);
  const ranking = useMemo(() => rankStates(filter), [filter]);
  const levels = useMemo(() => states.map((_, state) => Math.max(stateValue(state, filter), 0) / maximum), [filter, maximum]);
  const steps = useMemo(() => states.map((_, state) => monthSteps(state, filter)), [filter]);
  const select = (state: number) => setSelection((current) => toggleState(current, state));

  function handlePlay(next: boolean) {
    // Do ano todo ou do fim, recomeça em janeiro.
    if (next && (filter.month === null || filter.month === MONTH_COUNT - 1)) setFilter({ ...filter, month: 0 });
    setPlaying(next);
  }

  function handleChange(change: Partial<MapFilter>) {
    if ("month" in change) setPlaying(false);
    setFilter({ ...filter, ...change });
  }

  function showView(change: Partial<MapFilter>, chosen: Selection, play = false) {
    setFilter({ ...WHOLE_YEAR, ...change });
    setSelection(chosen);
    setPlaying(play);
  }

  const trials = [
    { ...copy.trials.average(leaderBy("total"), leaderBy("perSeat")), onTry: () => showView({ metric: "perSeat" }, [null, null]) },
    { ...copy.trials.months, onTry: () => showView({ month: 0 }, [null, null], true) },
    { ...copy.trials.distance, onTry: () => showView({ metric: "perSeat", group: TRANSPORT }, [indexOf("AM"), indexOf("DF")]) },
  ];

  return (
    <>
      <LabLayout
        current="expenses"
        locale={locale}
        title={copy.title}
        text={copy.text(expenses.year)}
        controls={<MapControls filter={filter} playing={playing} locale={locale} onChange={handleChange} onPlay={handlePlay} />}
        panel={<StateComparison selection={selection} filter={filter} ranking={ranking} locale={locale} onClear={() => setSelection([null, null])} />}
        stage={
          <LabStage
            initialView={INITIAL_VIEW}
            locale={locale}
            hint={copy.map.hint}
            legend={<ScaleLegend from="R$ 0" to={formatReais(maximum, locale)} />}
            flatMap={<FlatMap label={copy.map.label} levels={levels} selection={selection} onSelect={select} />}
            onLeave={() => setHovered(null)}
            scene={(props) => (
              <MapScene {...props} levels={levels} monthSteps={steps} selection={selection} hovered={hovered?.state ?? null} onHover={setHovered} onSelect={select} />
            )}
          />
        }
      />

      <LabGuide copy={expensesGuide[locale]} trials={trials} />

      <div className="container-rc border-t border-(--line)">
        <StateRanking copy={copy.ranking} rows={ranking} selection={selection} format={(value) => formatReais(value, locale)} onSelect={select} />
        {source}
      </div>

      {hovered && <MapTooltip x={hovered.x} y={hovered.y} label={states[hovered.state].name} value={formatReais(stateValue(hovered.state, filter), locale)} />}
    </>
  );
}
