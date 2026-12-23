import { sectionHeading } from "@/components/ui/styles";
import { states } from "@/lib/open-data/states";
import { selectionColors, type Selection } from "./selection";

interface StateRankingProps {
  copy: { title: string; text: string };
  // Do maior valor ao menor.
  rows: { state: number; value: number }[];
  selection: Selection;
  format: (value: number) => string;
  onSelect: (state: number) => void;
}

// O mesmo dado do mapa em lista: serve de leitura exata e de controle para teclado e leitor de tela.
export function StateRanking({ copy, rows, selection, format, onSelect }: StateRankingProps) {
  const largest = Math.max(rows[0].value, 1);

  return (
    <section aria-labelledby="ranking-title" className="py-16 md:py-24">
      <h2 id="ranking-title" className={`mb-4 ${sectionHeading}`}>{copy.title}</h2>
      <p className="mb-8 max-w-2xl leading-relaxed text-(--ink-80)">{copy.text}</p>
      <ol className="gap-x-10 md:columns-2 xl:columns-3">
        {rows.map(({ state, value }, position) => {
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
                <span className="font-mono text-sm">{format(value)}</span>
                <span aria-hidden="true" className="col-start-2 col-end-4 mt-1 h-1 rounded-r" style={{ width: `${(Math.max(value, 0) / largest) * 100}%`, backgroundColor: `var(${place < 0 ? "--map-high" : selectionColors[place]})` }} />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
