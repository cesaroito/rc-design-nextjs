import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/lib/sanity/fetch";
import { projectBySlugQuery, projectSlugsQuery } from "@/lib/sanity/queries";
import type { SanityImage } from "@/lib/catalog/covers";
import { CasePageContent, type CaseProject } from "@/components/sections/CasePageContent";
interface Props {
    params: Promise<{
        slug: string;
    }>;
}
interface SanityProject extends CaseProject {
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
        noIndex?: boolean;
        ogImage?: SanityImage;
    };
}
export async function generateStaticParams() {
    const slugs = await sanityFetch<{
        slug: string;
    }[]>({
        query: projectSlugsQuery,
        tags: ["projects"],
    });
    return (slugs ?? []).map((item) => ({
        slug: typeof item.slug === "string" ? item.slug : item.slug,
    }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const project = await sanityFetch<SanityProject>({
        query: projectBySlugQuery,
        params: { slug },
        tags: ["projects"],
        previewDrafts: true,
    });
    if (!project)
        return { title: "Projeto não encontrado" };
    return pageMetadata({
        title: project.seo?.metaTitle ?? project.title,
        description: project.seo?.metaDescription ?? project.tagline,
        path: `/projetos/${encodeURIComponent(slug)}`,
        image: project.seo?.ogImage ?? project.heroImage,
        noIndex: project.seo?.noIndex,
    });
}
export default async function CasePage({ params, locale = "pt" }: Props & LocaleProps) {
    const { slug } = await params;
    const project = await sanityFetch<SanityProject>({
        query: projectBySlugQuery,
        params: { slug },
        tags: ["projects"],
        previewDrafts: true,
    });
    if (!project)
        notFound();
    // Revisão editorial autorizada em 26/11/2026: as métricas deste case
    // aguardam comprovação. Não enviar esses resultados ao cliente até o aceite.
    const reviewedProject = slug === "deolhoemvoce"
        ? { ...project, results: [] }
        : project;
    return <CasePageContent project={reviewedProject} locale={locale}/>;
}
