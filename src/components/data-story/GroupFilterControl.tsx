import { expenseGroups, type GroupFilter } from "@/lib/open-data/expenses";

interface GroupFilterControlProps {
  value: GroupFilter;
  onChange: (filter: GroupFilter) => void;
}

const buttonClass = "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ed6e8]";
const stateClass = (selected: boolean) => selected
  ? "border-[#7ed6e8] bg-[#7ed6e8]/15 text-white"
  : "border-white/20 bg-[#06151e]/70 text-[#bdcdd7] hover:border-white/50";

// Filtro e legenda ao mesmo tempo.
export function GroupFilterControl({ value, onChange }: GroupFilterControlProps) {
  return (
    <div role="group" aria-label="Filtrar por tipo de despesa" className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={`${buttonClass} ${stateClass(value === null)}`}>
        Todas
      </button>
      {expenseGroups.map(({ label, color }, index) => (
        <button key={label} type="button" aria-pressed={value === index} onClick={() => onChange(index)} className={`${buttonClass} ${stateClass(value === index)}`}>
          <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </button>
      ))}
    </div>
  );
}
