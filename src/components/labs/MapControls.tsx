import type { Locale } from "@/lib/i18n/routes";
import { expenseGroups, MONTH_COUNT, months } from "@/lib/open-data/expenses";
import type { MapFilter } from "@/lib/open-data/states";
import { Chip, Choices, PlayButton } from "./controls";
import { labsCopy } from "./copy";

interface MapControlsProps {
  filter: MapFilter;
  playing: boolean;
  locale: Locale;
  onChange: (change: Partial<MapFilter>) => void;
  onPlay: (playing: boolean) => void;
}

export function MapControls({ filter: { metric, group, month }, playing, locale, onChange, onPlay }: MapControlsProps) {
  const copy = labsCopy[locale];

  return (
    <div className="space-y-5">
      <Choices label={copy.metric.label}>
        <Chip selected={metric === "total"} onClick={() => onChange({ metric: "total" })}>{copy.metric.total}</Chip>
        <Chip selected={metric === "perSeat"} onClick={() => onChange({ metric: "perSeat" })}>{copy.metric.perSeat}</Chip>
      </Choices>

      <Choices label={copy.group.label}>
        <Chip selected={group === null} onClick={() => onChange({ group: null })}>{copy.group.all}</Chip>
        {expenseGroups.map(({ label }, index) => <Chip key={label.pt} selected={group === index} onClick={() => onChange({ group: index })}>{label[locale]}</Chip>)}
      </Choices>

      <Choices label={copy.month.label}>
        <PlayButton playing={playing} labels={copy.month} onPlay={onPlay} />
        <Chip selected={month === null} onClick={() => onChange({ month: null })}>{copy.month.wholeYear}</Chip>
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
