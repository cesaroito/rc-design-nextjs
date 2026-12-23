import { Pause, Play } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/routes";
import { filterChip } from "@/components/ui/styles";
import { expenseGroups, MONTH_COUNT, months } from "@/lib/open-data/expenses";
import type { MapFilter } from "@/lib/open-data/states";
import { labsCopy } from "./copy";

interface MapControlsProps {
  filter: MapFilter;
  playing: boolean;
  locale: Locale;
  onChange: (change: Partial<MapFilter>) => void;
  onPlay: (playing: boolean) => void;
}

function Choices({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="mb-2 text-sm text-(--ink-75)">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function MapControls({ filter: { metric, group, month }, playing, locale, onChange, onPlay }: MapControlsProps) {
  const copy = labsCopy[locale];
  const chip = (selected: boolean, label: string, change: Partial<MapFilter>) => (
    <button key={label} type="button" aria-pressed={selected} onClick={() => onChange(change)} className={filterChip(selected)}>{label}</button>
  );

  return (
    <div className="space-y-5">
      <Choices label={copy.metric.label}>
        {chip(metric === "total", copy.metric.total, { metric: "total" })}
        {chip(metric === "perSeat", copy.metric.perSeat, { metric: "perSeat" })}
      </Choices>

      <Choices label={copy.group.label}>
        {chip(group === null, copy.group.all, { group: null })}
        {expenseGroups.map(({ label }, index) => chip(group === index, label[locale], { group: index }))}
      </Choices>

      <Choices label={copy.month.label}>
        <button
          type="button"
          onClick={() => onPlay(!playing)}
          aria-label={playing ? copy.month.pause : copy.month.play}
          className="inline-flex size-10 items-center justify-center rounded-full bg-[#c62d3a] text-white hover:bg-[#a8212e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)"
        >
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
        {chip(month === null, copy.month.wholeYear, { month: null })}
        <div className="flex w-full items-center gap-3">
          <input
            type="range"
            min={0}
            max={MONTH_COUNT - 1}
            value={month ?? 0}
            aria-label={copy.month.label}
            aria-valuetext={month === null ? copy.month.wholeYear : months[locale][month]}
            onChange={(event) => onChange({ month: Number(event.target.value) })}
            className={`h-8 min-w-0 flex-1 accent-(--accent) ${month === null ? "opacity-60" : ""}`}
          />
          <span aria-hidden="true" className="w-9 font-mono text-sm">{month === null ? "" : months[locale][month]}</span>
        </div>
      </Choices>
    </div>
  );
}
