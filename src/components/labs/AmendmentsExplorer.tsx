"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import type { LocaleProps } from "@/lib/i18n/routes";
import { amendmentYears, cities, CITY_HALLS, cityValues, formatAmount, isInScope, ORGANISATIONS, rankAmendmentStates, rankCities, smallCities, sumOf, type AmendmentFilter } from "@/lib/open-data/amendments";
import { formatReais } from "@/lib/open-data/expenses";
import { formatPercent, type Scope } from "@/lib/open-data/population";
import { states } from "@/lib/open-data/states";
import { amendmentsCopy } from "./amendments-copy";
import { AmendmentsPanel } from "./AmendmentsPanel";
import { CityRanking } from "./CityRanking";
import { Chip, Choices } from "./controls";
import { FlatMap } from "./FlatMap";
import { amendmentsGuide } from "./guide-copy";
import { LabGuide } from "./LabGuide";
import { LabLayout } from "./LabLayout";
import { LabStage } from "./LabStage";
import { MapTooltip } from "./MapTooltip";
import { PlaceSelect } from "./PlaceSelect";
import { ScaleLegend } from "./ScaleLegend";
import { StateRanking } from "./StateRanking";
import type { HoveredTower } from "./TowerPointer";

const AmendmentsScene = dynamic(() => import("./AmendmentsScene"), { ssr: false });

const INITIAL_VIEW = { spin: -0.16, tilt: 0.86, zoom: 1 };
const LEADER_COUNT = 10;
const INITIAL_FILTER: AmendmentFilter = { metric: "total", recipient: CITY_HALLS, year: null };

const small = smallCities();
const cityHallsTotal = sumOf(INITIAL_FILTER);
const [first] = rankCities(cityValues(INITIAL_FILTER), null);

export function AmendmentsExplorer({ source, locale = "pt" }: { source: ReactNode } & LocaleProps) {
  const copy = amendmentsCopy[locale];
  const [filter, setFilter] = useState(INITIAL_FILTER);
  const [scope, setScope] = useState<Scope>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<HoveredTower | null>(null);

  const values = useMemo(() => cityValues(filter), [filter]);
  const ranking = useMemo(() => rankCities(values, scope), [values, scope]);
  const leaders = useMemo(() => ranking.slice(0, LEADER_COUNT), [ranking]);
  const leadingCities = useMemo(() => leaders.map(({ city }) => city), [leaders]);
  const maximum = Math.max(ranking[0].value, 1);
  const levels = useMemo(() => values.map((value) => Math.min(Math.max(value / maximum, 0), 1)), [values, maximum]);
  const stateRanking = useMemo(() => rankAmendmentStates(filter), [filter]);
  const stateLevels = useMemo(() => {
    const byState = states.map(() => 0);
    stateRanking.forEach(({ state, value }) => { byState[state] = Math.max(value / stateRanking[0].value, 0); });
    return byState;
  }, [stateRanking]);
  const place = scope === null ? copy.panel.country : states[scope].name;

  const change = (next: Partial<AmendmentFilter>) => setFilter({ ...filter, ...next });
  const toggleCity = (city: number) => setSelected((current) => (current === city ? null : city));

  function changeScope(next: Scope) {
    setScope(next);
    if (selected !== null && !isInScope(selected, next)) setSelected(null);
  }

  function showView(next: Partial<AmendmentFilter>) {
    setFilter({ ...INITIAL_FILTER, ...next });
    setScope(null);
    setSelected(null);
    setEnhanced(false);
  }

  const trials = [
    { ...copy.trials.total(cities[first.city].name), onTry: () => showView({}) },
    { ...copy.trials.perPerson(formatPercent(small.people, locale), formatPercent(small.value, locale)), onTry: () => showView({ metric: "perPerson" }) },
    { ...copy.trials.suppliers, onTry: () => showView({ recipient: ORGANISATIONS }) },
  ];

  const controls = (
    <div className="space-y-4">
      <Choices label={copy.metric.label}>
        <Chip selected={filter.metric === "total"} onClick={() => change({ metric: "total" })}>{copy.metric.total}</Chip>
        <Chip selected={filter.metric === "perPerson"} onClick={() => change({ metric: "perPerson" })}>{copy.metric.perPerson}</Chip>
      </Choices>
      <Choices label={copy.recipient.label}>
        {copy.recipient.options.map((label, recipient) => <Chip key={label} selected={filter.recipient === recipient} onClick={() => change({ recipient })}>{label}</Chip>)}
        <Chip selected={filter.recipient === null} onClick={() => change({ recipient: null })}>{copy.recipient.all}</Chip>
      </Choices>
      <Choices label={copy.year.label}>
        {amendmentYears.map((year) => <Chip key={year} selected={filter.year === year} onClick={() => change({ year })}>{year}</Chip>)}
        <Chip selected={filter.year === null} onClick={() => change({ year: null })}>{copy.year.all}</Chip>
      </Choices>
      <Choices label={copy.relief.label}>
        <Chip selected={!enhanced} onClick={() => setEnhanced(false)}>{copy.relief.proportional}</Chip>
        <Chip selected={enhanced} onClick={() => setEnhanced(true)}>{copy.relief.enhanced}</Chip>
      </Choices>
    </div>
  );

  return (
    <>
      <LabLayout
        current="amendments"
        locale={locale}
        title={copy.title}
        text={copy.text(formatReais(cityHallsTotal, locale), new Intl.ListFormat(locale).format(amendmentYears.map(String)))}
        controls={controls}
        panel={
          <div className="space-y-4">
            <PlaceSelect label={copy.scope.label} country={copy.scope.country} scope={scope} onChange={changeScope} />
            <AmendmentsPanel place={place} ranking={ranking} leaders={leaders} selected={selected} filter={filter} locale={locale} onSelect={setSelected} />
          </div>
        }
        stage={
          <LabStage
            initialView={INITIAL_VIEW}
            locale={locale}
            hint={copy.hint}
            legend={<ScaleLegend from="R$ 0" to={formatAmount(maximum, filter.metric, locale)} />}
            flatMap={<FlatMap label={copy.mapLabel} levels={stateLevels} selection={[scope, null]} onSelect={(state) => changeScope(state === scope ? null : state)} />}
            onLeave={() => setHovered(null)}
            scene={(props) => (
              <AmendmentsScene {...props} levels={levels} leaders={leadingCities} selected={selected} scope={scope} enhanced={enhanced} hovered={hovered?.index ?? null} onHover={setHovered} onSelect={toggleCity} />
            )}
          />
        }
      />

      <LabGuide copy={amendmentsGuide[locale]} trials={trials} />

      <div className="container-rc border-t border-(--line)">
        <CityRanking ranking={ranking} selected={selected} metric={filter.metric} locale={locale} onSelect={toggleCity} />
        <StateRanking copy={copy.ranking} rows={stateRanking} selection={[scope, null]} format={(value) => formatAmount(value, filter.metric, locale)} onSelect={(state) => changeScope(state === scope ? null : state)} />
        {source}
      </div>

      {hovered && <MapTooltip x={hovered.x} y={hovered.y} label={`${cities[hovered.index].name}, ${cities[hovered.index].code}`} value={formatAmount(values[hovered.index], filter.metric, locale)} />}
    </>
  );
}
