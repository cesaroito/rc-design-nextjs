import { ArrowUpRight } from "lucide-react";
import { ContentCard } from "@/components/cards/ContentCard";
import { projectCardLabel, toProjectCard, type CardSource } from "@/components/projects/card-data";
import { card, displayHeading, lead, textLink } from "@/components/ui/styles";
import { byFeaturedOrder } from "@/lib/catalog/covers";
import type { Locale } from "@/lib/i18n/routes";
import { sanityFetch } from "@/lib/sanity/fetch";
import { homeCasesQuery } from "@/lib/sanity/queries";
import { clients, homeCases, homeCopy } from "./copy";

export async function CasesPanel({ locale }: { locale: Locale }) {
  const projects = await sanityFetch<CardSource[]>({ query: homeCasesQuery, params: { slugs: homeCases }, tags: ["projects"], previewDrafts: true });
  const copy = homeCopy[locale];

  return (
    <section className="container-rc pointer-events-auto py-24 md:py-32" aria-labelledby="cases-title">
      <div className="mb-12 max-w-2xl">
        <h2 id="cases-title" className={`mb-5 ${displayHeading}`}>{copy.casesTitle}</h2>
        <p className={lead}>{copy.casesText}</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2">
        {byFeaturedOrder(projects).map((project, index) => (
          <li key={project.slug.current} className={index === 0 ? "md:col-span-2" : ""}>
            <ContentCard item={toProjectCard(project, locale)} heading="h3" linkLabel={projectCardLabel[locale]} featured={index === 0} />
          </li>
        ))}
      </ul>

      <div className={`mt-6 p-6 md:p-8 ${card}`}>
        <h3 className="mb-6 text-2xl font-semibold">{copy.clientsTitle}</h3>
        <ul className="grid gap-8 md:grid-cols-2">
          {clients.map(({ name, url, work }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" className={`mb-2 text-lg ${textLink}`}>
                {name} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <p className="leading-relaxed text-(--ink-80)">{work[locale]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
