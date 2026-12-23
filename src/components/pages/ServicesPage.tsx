import { ServicesJsonLd } from "@/components/JsonLd";
import { commercialServices } from "@/lib/commercial-services";
import { PageHero } from "@/components/layout/PageHero";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { allServicesQuery } from "@/lib/sanity/queries";
import { ServicesPageContent } from "@/components/sections/ServicesPageContent";
export const metadata: Metadata = pageMetadata({
    title: "Desenvolvimento de software, dados e automação",
    description: "Desenvolvimento de software sob medida, painéis de dados e automação com IA para empresas. Veja o que entregamos, exemplos e como começar.",
    path: "/servicos",
});
interface SanityService {
    _id: string;
    title: string;
    slug: {
        current: string;
    };
    order: number;
    icon?: string;
    tagline: string;
    benefits?: {
        title: string;
        description: string;
    }[];
    techStack?: string[];
    faq?: {
        question: string;
        answer: string;
    }[];
    relatedProjects?: {
        _id: string;
        title: string;
        slug: {
            current: string;
        };
        tags?: string[];
    }[];
}
export default async function ServicosPage({ locale = "pt" }: LocaleProps = {}) {
    const services = await sanityFetch<SanityService[]>({
        query: allServicesQuery,
        tags: ["services"],
    });
    return (
        <>
            <ServicesJsonLd locale={locale} services={commercialServices}/>
            <PageHero
                locale={locale}
                formation="network"
                eyebrow="O que fazemos"
                title="Software, dados e automação para sua operação"
                text="Três frentes de trabalho para organizar processos, conectar informações e construir uma primeira entrega com escopo definido."
            />
            <ServicesPageContent services={services ?? []} locale={locale}/>
        </>
    );
}
