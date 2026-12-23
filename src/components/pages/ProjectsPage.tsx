import { CardList } from "@/components/cards/CardList";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { PageHero } from "@/components/layout/PageHero";
import { projectCardLabel, toProjectCard, type CardSource } from "@/components/projects/card-data";
import { tagLabelsFor } from "@/components/projects/tags";
import { byFeaturedOrder } from "@/lib/catalog/covers";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import { sanityFetch } from "@/lib/sanity/fetch";
import { allProjectsQuery } from "@/lib/sanity/queries";

export const metadata = pageMetadata({
  title: "Cases de software, dados e automação",
  description: "Conheça os projetos da Rino: dados públicos, serviços municipais, automação de agência, jogos e sites. Veja as telas, o desafio e a solução de cada um.",
  path: "/projetos",
});

const listLabels = {
  pt: { all: "Todos", filter: "Filtrar projetos por tipo", one: "projeto", many: "projetos" },
  en: { all: "All", filter: "Filter projects by type", one: "project", many: "projects" },
};

export default async function ProjectsPage({ locale = "pt" }: LocaleProps) {
  const projects = await sanityFetch<CardSource[]>({ query: allProjectsQuery, tags: ["projects"], previewDrafts: true });

  return (
    <>
      <PageHero
        locale={locale}
        formation="tiles"
        eyebrow="Cases e portfólio"
        title="O que construímos e para quem"
        text="Dados públicos, serviços municipais, automação e jogos. Abra um projeto para ver as telas, o desafio e a solução."
      />
      <CardList
        items={byFeaturedOrder(projects ?? []).map((project) => toProjectCard(project, locale))}
        labels={{ ...listLabels[locale], link: projectCardLabel[locale], tags: tagLabelsFor(locale) }}
      />
      <ClosingCta
        locale={locale}
        title="O próximo projeto pode ser o seu"
        text="Conte como sua operação funciona hoje e o que precisa mudar. A primeira conversa serve para entender o problema."
        secondary={{ href: "/servicos", label: "Conhecer os serviços" }}
      />
    </>
  );
}
