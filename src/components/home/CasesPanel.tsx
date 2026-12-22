import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { localizedPath, type Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { sanityFetch } from "@/lib/sanity/fetch";
import { homeCasesQuery } from "@/lib/sanity/queries";
import { clients, homeCases, homeCopy } from "./copy";

interface HomeProject {
  title: string;
  slug: string;
  tagline: string;
  screenshots?: { asset?: { url: string }; alt?: string }[];
}

const cardClass = "group block overflow-hidden rounded-2xl border border-(--line) bg-(--surface) transition-colors hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)";

export async function CasesPanel({ locale }: { locale: Locale }) {
  const projects = await sanityFetch<HomeProject[]>({
    query: homeCasesQuery,
    params: { slugs: homeCases.map(({ slug }) => slug) },
    tags: ["projects"],
    previewDrafts: true,
  });
  const copy = homeCopy[locale];
  const cases = homeCases.flatMap(({ slug, screenshot, simulated, clientNote }) => {
    const project = projects.find((item) => item.slug === slug);
    return project ? [{ ...project, image: project.screenshots?.[screenshot], simulated, clientNote }] : [];
  });

  return (
    <section className="container-rc pointer-events-auto py-24 md:py-32" aria-labelledby="cases-title">
      <div className="mb-12 max-w-2xl">
        <h2 id="cases-title" className="mb-5 text-4xl font-semibold leading-[1.05] tracking-tight text-balance md:text-6xl">{copy.casesTitle}</h2>
        <p className="text-lg leading-relaxed text-(--ink-80)">{copy.casesText}</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2">
        {cases.map(({ slug, title, tagline, image, simulated, clientNote }, index) => {
          const featured = index === 0;
          return (
            <li key={slug} className={featured ? "md:col-span-2" : ""}>
              <Link href={localizedPath(`/projetos/${slug}`, locale)} className={`${cardClass} ${featured ? "lg:grid lg:grid-cols-[1.7fr_1fr] lg:items-center" : "h-full"}`}>
                {image?.asset?.url && (
                  <span className="relative block aspect-video overflow-hidden bg-(--surface-alt)">
                    <Image
                      src={image.asset.url}
                      alt={translate(image.alt ?? "", locale)}
                      fill
                      sizes={featured ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </span>
                )}
                <span className="block p-6 md:p-8">
                  <strong className="mb-3 block text-2xl font-semibold">{translate(title, locale).split(":")[0]}</strong>
                  <span className="block leading-relaxed text-(--ink-80)">{translate(tagline, locale)}</span>
                  {clientNote && <span className="mt-3 block text-sm text-(--ink-75)">{clientNote[locale]}</span>}
                  {simulated && <span className="mt-3 block text-sm text-(--ink-75)">{copy.simulated}</span>}
                  <span className="mt-5 inline-flex items-center gap-2 font-semibold text-(--accent)">{copy.openCase} <ArrowRight className="size-4" aria-hidden="true" /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-2xl border border-(--line) bg-(--surface) p-6 md:p-8">
        <h3 className="mb-6 text-2xl font-semibold">{copy.clientsTitle}</h3>
        <ul className="grid gap-8 md:grid-cols-3">
          {clients.map(({ name, url, work }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="mb-2 inline-flex items-center gap-2 rounded text-lg font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">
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
