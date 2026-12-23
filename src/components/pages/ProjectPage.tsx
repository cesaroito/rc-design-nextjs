import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/lib/sanity/fetch";
import { projectBySlugQuery, projectSlugsQuery } from "@/lib/sanity/queries";
import type { SanityImage } from "@/lib/catalog/covers";
import { BreadcrumbJsonLd, CaseJsonLd } from "@/components/JsonLd";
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
    const metaDescription = project.seo?.metaDescription;
    return pageMetadata({
        title: project.seo?.metaTitle ?? project.title,
        // No CMS, a descrição de SEO costuma repetir a chamada; o resumo diz mais em uma busca.
        description: metaDescription && metaDescription !== project.tagline ? metaDescription : project.summary || project.tagline,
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
    const page = { locale, path: `/projetos/${encodeURIComponent(slug)}`, title: project.title };
    return (
        <>
            <CaseJsonLd {...page} description={project.summary || project.tagline} image={project.heroImage?.asset?.url}/>
            <BreadcrumbJsonLd {...page} section={{ path: "/projetos", title: "Projetos" }}/>
            <CasePageContent project={reviewedProject} locale={locale}/>
        </>
    );
}
