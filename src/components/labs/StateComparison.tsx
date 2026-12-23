import type { Locale } from "@/lib/i18n/routes";
import { card } from "@/components/ui/styles";
import { expenseGroups, formatReais } from "@/lib/open-data/expenses";
import { monthlyValues, states, stateValue, type MapFilter } from "@/lib/open-data/states";
import { labsCopy } from "./copy";
import { MonthlyChart } from "./MonthlyChart";
import { selectionColors, type Selection } from "./selection";

interface StateComparisonProps {
  selection: Selection;
  filter: MapFilter;
  ranking: { state: number; value: number }[];
  locale: Locale;
  onClear: () => void;
}

export function StateComparison({ selection, filter, ranking, locale, onClear }: StateComparisonProps) {
  const copy = labsCopy[locale].compare;
  const chosen = selection.flatMap((state, place) => (state === null ? [] : [{ state, color: selectionColors[place], ...states[state] }]));

  return (
    <section aria-labelledby="compare-title" className={`p-5 ${card}`}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="compare-title" className="text-lg font-semibold">{copy.title}</h2>
        {chosen.length > 0 && <button type="button" onClick={onClear} className="rounded text-sm font-semibold text-(--accent) underline-offset-4 hover:underline">{copy.clear}</button>}
      </div>

      {chosen.length === 0 ? (
        <p className="text-sm leading-relaxed text-(--ink-75)">{copy.empty}</p>
      ) : (
        <>
          <ul aria-live="polite" className="mb-5 grid grid-cols-2 gap-4">
            {chosen.map(({ state, color, name, seats }) => (
              <li key={state} className="border-t-2 pt-3" style={{ borderColor: `var(${color})` }}>
                <strong className="block leading-tight font-semibold">{name}</strong>
                <span className="mt-1 block text-xl font-semibold">{formatReais(stateValue(state, filter), locale)}</span>
                <span className="block text-xs leading-relaxed text-(--ink-75)">
                  {copy.rank(ranking.findIndex((row) => row.state === state) + 1)}<br />{copy.seats(seats)}
                </span>
              </li>
            ))}
          </ul>

          <MonthlyChart
            series={chosen.map(({ state, code, color }) => ({ code, color, values: monthlyValues(state, filter) }))}
            month={filter.month}
            label={copy.monthly}
            locale={locale}
          />

          <table className="mt-4 w-full text-sm">
            <caption className="mb-1 text-left text-(--ink-75)">{copy.perGroup}</caption>
            <thead className="sr-only">
              <tr><th scope="col">{copy.type}</th>{chosen.map(({ state, name }) => <th key={state} scope="col">{name}</th>)}</tr>
            </thead>
            <tbody>
              {expenseGroups.map(({ label }, group) => (
                <tr key={label.pt} className="border-t border-(--line)">
                  <th scope="row" className="py-2 pr-2 text-left font-normal">{label[locale]}</th>
                  {chosen.map(({ state }) => <td key={state} className="py-2 pl-2 text-right font-mono text-xs whitespace-nowrap">{formatReais(stateValue(state, { ...filter, group }), locale)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
