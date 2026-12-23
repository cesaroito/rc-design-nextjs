import type { Scope } from "@/lib/open-data/population";
import { states } from "@/lib/open-data/states";

const alphabetical = states.map(({ name }, state) => ({ name, state })).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

interface PlaceSelectProps {
  label: string;
  country: string;
  scope: Scope;
  onChange: (scope: Scope) => void;
}

export function PlaceSelect({ label, country, scope, onChange }: PlaceSelectProps) {
  return (
    <label className="block text-sm text-(--ink-75)">
      {label}
      <select
        value={scope ?? ""}
        onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))}
        className="mt-2 block h-11 w-full rounded-xl border border-(--ink)/25 bg-(--page-bg) px-3 text-base text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
      >
        <option value="">{country}</option>
        {alphabetical.map(({ name, state }) => <option key={state} value={state}>{name}</option>)}
      </select>
    </label>
  );
}
