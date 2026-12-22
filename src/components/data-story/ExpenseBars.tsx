import { expenseGroups, expenses, formatReais, totalsByState, type GroupFilter } from "@/lib/open-data/expenses";

const VISIBLE_STATES = 10;
const rows = totalsByState();

const valueOf = (row: (typeof rows)[number], filter: GroupFilter) => (filter === null ? row.total : row.groups[filter]);

// Versão 2D do mesmo dado: funciona sem WebGL e com leitor de tela.
export function ExpenseBars({ filter }: { filter: GroupFilter }) {
  const ranked = [...rows].sort((a, b) => valueOf(b, filter) - valueOf(a, filter)).slice(0, VISIBLE_STATES);
  const largest = valueOf(ranked[0], filter);

  return (
    <div>
      <ul className="space-y-3">
        {ranked.map((row) => (
          <li key={row.state} className="grid grid-cols-[2rem_1fr_6.5rem] items-center gap-3">
            <span className="font-mono text-sm text-(--ink-75)">{row.state}</span>
            <span className="flex h-3 gap-0.5" aria-hidden="true">
              {expenseGroups.map((group, index) => (filter === null || filter === index) && (
                <span
                  key={group.label}
                  title={`${group.label}: ${formatReais(row.groups[index])}`}
                  className="h-full last:rounded-r"
                  style={{ width: `${(row.groups[index] / largest) * 100}%`, backgroundColor: `var(${group.color})` }}
                />
              ))}
            </span>
            <span className="text-right font-mono text-sm text-(--ink)">{formatReais(valueOf(row, filter))}</span>
          </li>
        ))}
      </ul>

      <details className="mt-8">
        <summary className="w-fit cursor-pointer rounded text-sm font-semibold text-(--accent) underline underline-offset-4">
          Ver a tabela com os {rows.length} estados
        </summary>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabela de despesas por estado">
          <table className="w-full min-w-xl text-left text-sm">
            <caption className="sr-only">Despesas da cota parlamentar por estado e grupo em {expenses.year}</caption>
            <thead className="text-(--ink-75)">
              <tr>
                {["Estado", ...expenseGroups.map(({ label }) => label), "Total"].map((heading) => (
                  <th key={heading} scope="col" className="border-b border-(--line) py-2 pr-4 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {rows.map((row) => (
                <tr key={row.state}>
                  <th scope="row" className="border-b border-(--line) py-2 pr-4 font-medium">{row.state}</th>
                  {[...row.groups, row.total].map((value, index) => (
                    <td key={index} className="border-b border-(--line) py-2 pr-4">{formatReais(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
