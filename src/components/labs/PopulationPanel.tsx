import { card } from "@/components/ui/styles";
import type { Locale } from "@/lib/i18n/routes";
import { formatNumber } from "@/lib/open-data/expenses";
import { formatDensity, formatPercent, type Profile } from "@/lib/open-data/population";
import { populationCopy } from "./population-copy";

interface PopulationPanelProps {
  place: string;
  share: number;
  territory: number;
  profile: Profile;
  locale: Locale;
}

function ShareBar({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="mt-2 block h-3 overflow-hidden rounded-sm bg-(--map-low)">
      <span className="block h-full bg-(--data-outreach) transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${value * 100}%` }} />
    </span>
  );
}

export function PopulationPanel({ place, share, territory, profile, locale }: PopulationPanelProps) {
  const copy = populationCopy[locale].panel;
  const facts = [
    [copy.residents, formatNumber(profile.people, locale)],
    [copy.area, `${formatNumber(profile.area, locale)} km²`],
    [copy.density, formatDensity(profile.density, locale)],
  ];

  return (
    <section aria-labelledby="population-title" className={`p-5 ${card}`}>
      <h2 id="population-title" className="mb-4 text-lg font-semibold">{copy.title(place)}</h2>
      <p>
        <span className="block"><strong className="text-3xl font-semibold tracking-tight">{formatPercent(share, locale)}</strong> {copy.people}</span>
        <ShareBar value={share} />
        <span className="mt-4 block"><strong className="text-3xl font-semibold tracking-tight">{formatPercent(territory, locale)}</strong> {copy.territory}</span>
        <ShareBar value={territory} />
      </p>
      <dl className="mt-6 text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-t border-(--line) py-2">
            <dt className="text-(--ink-75)">{label}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
