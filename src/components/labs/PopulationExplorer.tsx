"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import type { LocaleProps } from "@/lib/i18n/routes";
import { formatDensity, formatPercent, hexagons, highestDensity, populationRanks, profileFor, rankByDensity, stateProfiles, territoryShare, type Scope } from "@/lib/open-data/population";
import { states } from "@/lib/open-data/states";
import { Chip, Choices, PlayButton } from "./controls";
import { FlatMap } from "./FlatMap";
import { populationGuide } from "./guide-copy";
import { LabGuide } from "./LabGuide";
import { LabLayout } from "./LabLayout";
import { LabStage } from "./LabStage";
import { MapTooltip } from "./MapTooltip";
import { populationCopy } from "./population-copy";
import { PopulationPanel } from "./PopulationPanel";
import type { HoveredPlace } from "./PopulationScene";
import { ScaleLegend } from "./ScaleLegend";
import { StateRanking } from "./StateRanking";
import { usePlayback } from "./usePlayback";

const PopulationScene = dynamic(() => import("./PopulationScene"), { ssr: false });

const PLAY_INTERVAL = 350;
const INITIAL_VIEW = { spin: -0.16, tilt: 0.86, zoom: 1 };
const HALF = 50;
const [LOWEST_SHARE, HIGHEST_SHARE, SHARE_STEP] = [5, 100, 5];

const ranking = rankByDensity();
// Em escala logarítmica, como a cor do 3D: poucos estados concentram os valores altos.
const flatLevels = stateProfiles.map(({ density }) => Math.log1p(density) / Math.log1p(ranking[0].value));
const alphabetical = states.map(({ name }, state) => ({ name, state })).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
const amazonas = states.findIndex(({ code }) => code === "AM");
const halfOf = (scope: Scope) => territoryShare(populationRanks(scope), HALF / 100);
const halves = { country: halfOf(null), amazonas: halfOf(amazonas) };

export function PopulationExplorer({ source, locale = "pt" }: { source: ReactNode } & LocaleProps) {
  const copy = populationCopy[locale];
  const [percent, setPercent] = useState(HALF);
  const [scope, setScope] = useState<Scope>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [hovered, setHovered] = useState<HoveredPlace | null>(null);
  const [playing, setPlaying] = usePlayback(PLAY_INTERVAL, () => {
    const next = Math.min(percent + SHARE_STEP, HIGHEST_SHARE);
    setPercent(next);
    return next < HIGHEST_SHARE;
  });

  const share = percent / 100;
  const ranks = useMemo(() => populationRanks(scope), [scope]);
  const territory = useMemo(() => territoryShare(ranks, share), [ranks, share]);
  const maximum = useMemo(() => highestDensity(scope), [scope]);
  const toggleScope = (state: number) => setScope((current) => (current === state ? null : state));

  function handlePlay(next: boolean) {
    if (next && percent === HIGHEST_SHARE) setPercent(LOWEST_SHARE);
    setPlaying(next);
  }

  function showView(nextScope: Scope, nextEnhanced: boolean) {
    setPlaying(false);
    setPercent(HALF);
    setScope(nextScope);
    setEnhanced(nextEnhanced);
  }

  const trials = [
    { ...copy.trials.half(formatPercent(halves.country, locale)), onTry: () => showView(null, false) },
    { ...copy.trials.amazon(formatPercent(halves.amazonas, locale)), onTry: () => showView(amazonas, true) },
    { ...copy.trials.towns, onTry: () => showView(null, true) },
  ];

  const controls = (
    <div className="space-y-5">
      <Choices label={copy.share.label}>
        <PlayButton playing={playing} labels={copy.share} onPlay={handlePlay} />
        <input
          type="range"
          min={LOWEST_SHARE}
          max={HIGHEST_SHARE}
          step={SHARE_STEP}
          value={percent}
          aria-label={copy.share.label}
          aria-valuetext={copy.share.value(formatPercent(share, locale))}
          onChange={(event) => { setPlaying(false); setPercent(Number(event.target.value)); }}
          className="h-10 min-w-0 flex-1 accent-(--data-outreach)"
        />
        <span aria-hidden="true" className="w-11 self-center text-right font-mono text-sm">{formatPercent(share, locale)}</span>
      </Choices>
      <Choices label={copy.relief.label}>
        <Chip selected={!enhanced} onClick={() => setEnhanced(false)}>{copy.relief.proportional}</Chip>
        <Chip selected={enhanced} onClick={() => setEnhanced(true)}>{copy.relief.enhanced}</Chip>
      </Choices>
      <label className="block text-sm text-(--ink-75)">
        {copy.scope.label}
        <select
          value={scope ?? ""}
          onChange={(event) => setScope(event.target.value === "" ? null : Number(event.target.value))}
          className="mt-2 block h-11 w-full rounded-xl border border-(--ink)/25 bg-(--page-bg) px-3 text-base text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        >
          <option value="">{copy.scope.country}</option>
          {alphabetical.map(({ name, state }) => <option key={state} value={state}>{name}</option>)}
        </select>
      </label>
    </div>
  );

  return (
    <>
      <LabLayout
        current="population"
        locale={locale}
        title={copy.title}
        text={copy.text}
        controls={controls}
        panel={<PopulationPanel place={scope === null ? copy.panel.country : states[scope].name} share={share} territory={territory} profile={profileFor(scope)} locale={locale} />}
        stage={
          <LabStage
            initialView={INITIAL_VIEW}
            locale={locale}
            hint={copy.hint}
            legend={<ScaleLegend from="0" to={formatDensity(maximum, locale)} />}
            flatMap={<FlatMap label={copy.mapLabel} levels={flatLevels} selection={[scope, null]} onSelect={toggleScope} />}
            onLeave={() => setHovered(null)}
            scene={(props) => (
              <PopulationScene {...props} scope={scope} share={share} ranks={ranks} maximum={maximum} enhanced={enhanced} hovered={hovered?.hexagon ?? null} onHover={setHovered} onSelect={toggleScope} />
            )}
          />
        }
      />

      <LabGuide copy={populationGuide[locale]} trials={trials} />

      <div className="container-rc border-t border-(--line)">
        <StateRanking copy={copy.ranking} rows={ranking} selection={[scope, null]} format={(value) => formatDensity(value, locale)} onSelect={toggleScope} />
        {source}
      </div>

      {hovered && <MapTooltip x={hovered.x} y={hovered.y} label={states[hexagons[hovered.hexagon].state].name} value={formatDensity(hexagons[hovered.hexagon].density, locale)} />}
    </>
  );
}
