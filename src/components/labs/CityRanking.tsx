import { useMemo, useState } from "react";
import { sectionHeading } from "@/components/ui/styles";
import type { Locale } from "@/lib/i18n/routes";
import { cities, formatAmount, searchCities, type AmendmentFilter, type RankedCity } from "@/lib/open-data/amendments";
import { formatNumber } from "@/lib/open-data/expenses";
import { amendmentsCopy } from "./amendments-copy";

const VISIBLE = 30;

interface CityRankingProps {
  ranking: RankedCity[];
  selected: number | null;
  metric: AmendmentFilter["metric"];
  locale: Locale;
  onSelect: (city: number) => void;
}

// O mesmo dado do mapa em lista: serve de busca e de controle para teclado e leitor de tela.
export function CityRanking({ ranking, selected, metric, locale, onSelect }: CityRankingProps) {
  const copy = amendmentsCopy[locale].cities;
  const [query, setQuery] = useState("");
  const found = useMemo(() => searchCities(ranking, query), [ranking, query]);
  const rows = found.slice(0, VISIBLE);

  return (
    <section aria-labelledby="cities-title" className="pt-16 md:pt-24">
      <h2 id="cities-title" className={`mb-4 ${sectionHeading}`}>{copy.title}</h2>
      <p className="mb-6 max-w-2xl leading-relaxed text-(--ink-80)">{copy.text}</p>
      <label className="block max-w-sm text-sm text-(--ink-75)">
        {copy.search}
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          className="mt-2 block h-12 w-full rounded-xl border border-(--ink)/25 bg-(--page-bg) px-4 text-base text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        />
      </label>
      <p role="status" className="my-4 text-sm text-(--ink-75)">{found.length ? copy.shown(rows.length, formatNumber(found.length, locale)) : copy.empty}</p>
      <ol className="gap-x-10 md:columns-2 xl:columns-3">
        {rows.map(({ city, value, position }) => (
          <li key={city} className="break-inside-avoid">
            <button
              type="button"
              aria-pressed={city === selected}
              onClick={() => onSelect(city)}
              className="grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-2 rounded-lg px-2 py-2 text-left hover:bg-(--surface) focus-visible:outline-2 focus-visible:outline-(--accent) aria-pressed:bg-(--surface)"
            >
              <span className="font-mono text-xs text-(--ink-75)">{position}</span>
              <span>{cities[city].name}, {cities[city].code}</span>
              <span className="font-mono text-sm">{formatAmount(value, metric, locale)}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
