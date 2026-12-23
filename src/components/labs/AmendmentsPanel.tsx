import { ArrowUpRight } from "lucide-react";
import { card, textLink } from "@/components/ui/styles";
import type { Locale } from "@/lib/i18n/routes";
import { amendmentYears, cities, cityValue, formatAmount, type AmendmentFilter, type RankedCity } from "@/lib/open-data/amendments";
import { formatNumber, formatReais } from "@/lib/open-data/expenses";
import { amendmentsCopy } from "./amendments-copy";

interface AmendmentsPanelProps {
  place: string;
  ranking: RankedCity[];
  leaders: RankedCity[];
  selected: number | null;
  filter: AmendmentFilter;
  locale: Locale;
  onSelect: (city: number | null) => void;
}

export function AmendmentsPanel({ place, ranking, leaders, selected, filter, locale, onSelect }: AmendmentsPanelProps) {
  return (
    <section aria-labelledby="amendments-title" className={`p-5 ${card}`}>
      {selected === null
        ? <Leaders place={place} leaders={leaders} metric={filter.metric} locale={locale} onSelect={onSelect} />
        : <CityProfile city={selected} place={place} ranking={ranking} filter={filter} locale={locale} onClose={() => onSelect(null)} />}
    </section>
  );
}

interface LeadersProps extends Pick<AmendmentsPanelProps, "place" | "leaders" | "locale" | "onSelect"> {
  metric: AmendmentFilter["metric"];
}

function Leaders({ place, leaders, metric, locale, onSelect }: LeadersProps) {
  return (
    <>
      <h2 id="amendments-title" className="mb-3 text-lg font-semibold">{amendmentsCopy[locale].panel.title(place)}</h2>
      <ol>
        {leaders.map(({ city, value, position }) => (
          <li key={city}>
            <button
              type="button"
              onClick={() => onSelect(city)}
              className="grid w-full grid-cols-[1.25rem_1fr_auto] items-baseline gap-x-2 rounded-lg px-1 py-1.5 text-left text-sm hover:bg-(--surface-alt) focus-visible:outline-2 focus-visible:outline-(--accent)"
            >
              <span className="font-mono text-xs text-(--ink-75)">{position}</span>
              <span>{cities[city].name}, {cities[city].code}</span>
              <span className="font-mono">{formatAmount(value, metric, locale)}</span>
              <span aria-hidden="true" className="col-start-2 col-end-4 mt-1 h-1 rounded-r bg-(--data-outreach)" style={{ width: `${(Math.max(value, 0) / Math.max(leaders[0].value, 1)) * 100}%` }} />
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

interface CityProfileProps extends Pick<AmendmentsPanelProps, "place" | "ranking" | "filter" | "locale"> {
  city: number;
  onClose: () => void;
}

function CityProfile({ city, place, ranking, filter, locale, onClose }: CityProfileProps) {
  const copy = amendmentsCopy[locale];
  const { id, name, code, people } = cities[city];
  const position = ranking.find((row) => row.city === city)?.position ?? 0;
  const { recipient, year } = filter;
  const valueOf = (change: Partial<AmendmentFilter>) => formatReais(cityValue(city, { metric: "total", recipient, year, ...change }), locale);
  const rows = [...copy.recipient.options.map((label, index) => ({ label, recipient: index })), { label: copy.panel.total, recipient: null }];

  return (
    <>
      <button type="button" onClick={onClose} className="mb-3 rounded text-sm font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-(--accent)">{copy.panel.back}</button>
      <h2 id="amendments-title" className="text-lg font-semibold">{name}, {code}</h2>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{valueOf({})}</p>
      <p className="text-sm text-(--ink-75)">{recipient === null ? copy.recipient.all : copy.recipient.options[recipient]}, {year ?? amendmentYears.join(" + ")}</p>
      <p className="mt-2">{formatAmount(cityValue(city, { ...filter, metric: "perPerson" }), "perPerson", locale)} {copy.panel.perPerson}</p>
      <p className="mt-2 text-sm text-(--ink-75)">{copy.panel.position(formatNumber(position, locale), formatNumber(ranking.length, locale), place)}</p>

      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="text-(--ink-75)">
            <th scope="col" className="pb-2 text-left font-normal">{copy.panel.received}</th>
            {amendmentYears.map((column) => <th key={column} scope="col" className="pb-2 pl-2 text-right font-mono font-normal">{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-(--line) align-top">
              <th scope="row" className="py-2 text-left font-normal">{row.label}</th>
              {amendmentYears.map((column) => <td key={column} className="py-2 pl-2 text-right font-mono text-xs leading-5 whitespace-nowrap">{valueOf({ recipient: row.recipient, year: column })}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="flex justify-between gap-4 border-t border-(--line) py-2 text-sm"><span className="text-(--ink-75)">{copy.panel.residents}</span> <span className="font-mono">{formatNumber(people, locale)}</span></p>
      <a href={`https://deolhoemvoce.com.br/cidades/${id}`} className={`mt-2 text-sm ${textLink}`}>{copy.panel.link} <ArrowUpRight className="size-4" aria-hidden="true" /></a>
    </>
  );
}
