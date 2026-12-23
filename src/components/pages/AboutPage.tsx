import { PageHero } from "@/components/layout/PageHero";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { activeTeamQuery } from "@/lib/sanity/queries";
import { AboutPageContent } from "@/components/sections/AboutPageContent";
export const metadata: Metadata = pageMetadata({
    title: "Sobre a Rino: quem somos e como trabalhamos",
    description: "Conheça a Rino, empresa de São Paulo que desenvolve software sob medida, dados e automação. Veja como trabalhamos, nossos projetos e a equipe.",
    path: "/sobre",
});
interface SanityTeamMember {
    _id: string;
    name: string;
    role: string;
    bio?: string;
    expertise?: string[];
    linkedIn?: string;
    github?: string;
    photo?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
}
export default async function SobrePage({ locale = "pt" }: LocaleProps = {}) {
    const team = await sanityFetch<SanityTeamMember[]>({
        query: activeTeamQuery,
        tags: ["team"],
    });
    return (
        <>
            <PageHero
                locale={locale}
                formation="merge"
                eyebrow="Quem somos"
                title="Software, dados e automação com contexto e propósito"
                text="A Rino conecta desenvolvimento de software, dados e automação aos processos de quem usa a solução no dia a dia."
            />
            <AboutPageContent team={team ?? []} locale={locale}/>
        </>
    );
}
