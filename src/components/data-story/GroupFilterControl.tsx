import type { Locale } from "@/lib/i18n/routes";
import { expenseGroups, type GroupFilter } from "@/lib/open-data/expenses";

interface GroupFilterControlProps {
  locale: Locale;
  value: GroupFilter;
  onChange: (filter: GroupFilter) => void;
}

const buttonClass = "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)";
const stateClass = (selected: boolean) => selected
  ? "border-(--accent) bg-(--accent)/15 text-(--ink)"
  : "border-(--ink)/25 bg-(--story-bg)/70 text-(--ink-75) hover:border-(--ink)/50";

// Filtro e legenda ao mesmo tempo.
export function GroupFilterControl({ locale, value, onChange }: GroupFilterControlProps) {
  return (
    <div role="group" aria-label={locale === "en" ? "Filter by expense type" : "Filtrar por tipo de despesa"} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={`${buttonClass} ${stateClass(value === null)}`}>
        {locale === "en" ? "All" : "Todas"}
      </button>
      {expenseGroups.map(({ label, color }, index) => (
        <button key={label.pt} type="button" aria-pressed={value === index} onClick={() => onChange(index)} className={`${buttonClass} ${stateClass(value === index)}`}>
          <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: `var(${color})` }} />
          {label[locale]}
        </button>
      ))}
    </div>
  );
}
