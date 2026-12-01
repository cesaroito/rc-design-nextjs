import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { allProjectsQuery } from "@/lib/sanity/queries";
import { ProjectsPageClient } from "@/components/sections/ProjectsPageClient";
export const metadata: Metadata = pageMetadata({
    title: "Projetos",
    description: "Cases e portfólio da Rino.",
    path: "/projetos",
});
interface SanityProject {
    _id: string;
    title: string;
    slug: {
        current: string;
    };
    client?: string;
    tagline: string;
    brandColor?: string;
    tags?: string[];
    techStack?: string[];
    liveUrl?: string;
    heroImage?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
    services?: {
        _id: string;
        title: string;
        slug: {
            current: string;
        };
    }[];
}
export default async function ProjetosPage({ locale = "pt" }: LocaleProps = {}) {
    const projects = await sanityFetch<SanityProject[]>({
        query: allProjectsQuery,
        tags: ["projects"],
        previewDrafts: true,
    });
    return localizeView((<>
      <div className="px-4 md:px-6 py-12 md:py-16 border-b border-(--line) bg-(--surface)">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-(--accent) uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Cases & portfólio
          </div>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-5xl leading-tight mb-4">
            Projetos que entregam
            <br className="hidden md:block"/> resultados reais
          </h1>
          <p className="text-[color:var(--ink-65)] text-lg max-w-2xl font-(family-name:--font-dm-sans)">
            Cada projeto começa com escuta. Veja como transformamos desafios
            reais em produtos que escalam.
          </p>
        </div>
      </div>
      <ProjectsPageClient projects={projects ?? []} locale={locale}/>
    </>), locale);
}
