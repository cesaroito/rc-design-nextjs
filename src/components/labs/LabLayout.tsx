import Link from "next/link";
import type { ReactNode } from "react";
import { displayHeading, eyebrow, filterChip, lead } from "@/components/ui/styles";
import { localizedPath, type Locale } from "@/lib/i18n/routes";
import { sharedCopy } from "./copy";

const experiments = [
  { key: "expenses", path: "/labs" },
  { key: "population", path: "/labs/populacao" },
  { key: "amendments", path: "/labs/emendas" },
] as const;

interface LabLayoutProps {
  current: (typeof experiments)[number]["key"];
  locale: Locale;
  title: string;
  text: string;
  stage: ReactNode;
  controls: ReactNode;
  panel: ReactNode;
}

// No desktop, o mapa ocupa a tela inteira e os painéis ficam sobre ele.
export function LabLayout({ current, locale, title, text, stage, controls, panel }: LabLayoutProps) {
  const copy = sharedCopy[locale];

  return (
    <div className="relative overflow-hidden">
      <div className="grid gap-6 px-[clamp(1rem,2.5vw,3rem)] py-8 lg:min-h-[max(44rem,calc(100svh-4rem))] lg:grid-cols-[18rem] lg:grid-rows-[auto_auto_1fr] xl:grid-cols-[18rem_19rem] xl:grid-rows-[auto_1fr] xl:justify-between">
        <div className="lg:z-10">
          <p className={`mb-3 ${eyebrow}`}>{copy.eyebrow}</p>
          <nav aria-label={copy.experiments.label} className="mb-5 flex flex-wrap gap-2">
            {experiments.map(({ key, path }) => (
              <Link key={key} href={localizedPath(path, locale)} aria-current={key === current ? "page" : undefined} className={`${filterChip(key === current)} px-3!`}>{copy.experiments[key]}</Link>
            ))}
          </nav>
          <h1 className={`mb-4 ${displayHeading} lg:text-4xl!`}>{title}</h1>
          <p className={`${lead} lg:text-base`}>{text}</p>
        </div>
        {stage}
        <div className="lg:z-10 lg:col-start-1">{controls}</div>
        <div className="lg:z-10 lg:col-start-1 xl:col-start-2 xl:row-span-2 xl:row-start-1">{panel}</div>
      </div>
    </div>
  );
}
