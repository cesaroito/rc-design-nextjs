import type { Locale } from "@/lib/i18n/routes";
import { sectionHeading } from "@/components/ui/styles";
import { formatReais } from "@/lib/open-data/expenses";
import { states } from "@/lib/open-data/states";
import { labsCopy } from "./copy";
import { selectionColors, type Selection } from "./selection";

interface StateRankingProps {
  ranking: { state: number; value: number }[];
  selection: Selection;
  locale: Locale;
  onSelect: (state: number) => void;
}

// O mesmo dado do mapa em lista: serve de leitura exata e de controle para teclado e leitor de tela.
export function StateRanking({ ranking, selection, locale, onSelect }: StateRankingProps) {
  const copy = labsCopy[locale].ranking;
  const largest = Math.max(ranking[0].value, 1);

  return (
    <section aria-labelledby="ranking-title" className="border-t border-(--line) py-16 md:py-24">
      <h2 id="ranking-title" className={`mb-4 ${sectionHeading}`}>{copy.title}</h2>
      <p className="mb-8 max-w-2xl leading-relaxed text-(--ink-80)">{copy.text}</p>
      <ol className="gap-x-10 md:columns-2 xl:columns-3">
        {ranking.map(({ state, value }, position) => {
          const place = selection.indexOf(state);
          return (
            <li key={state} className="break-inside-avoid">
              <button
                type="button"
                aria-pressed={place >= 0}
                onClick={() => onSelect(state)}
                className="grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 rounded-lg px-2 py-2 text-left hover:bg-(--surface) focus-visible:outline-2 focus-visible:outline-(--accent) aria-pressed:bg-(--surface)"
              >
                <span className="font-mono text-xs text-(--ink-75)">{position + 1}</span>
                <span>{states[state].name}</span>
                <span className="font-mono text-sm">{formatReais(value, locale)}</span>
                <span aria-hidden="true" className="col-start-2 col-end-4 mt-1 h-1 rounded-r" style={{ width: `${(Math.max(value, 0) / largest) * 100}%`, backgroundColor: `var(${place < 0 ? "--map-high" : selectionColors[place]})` }} />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
