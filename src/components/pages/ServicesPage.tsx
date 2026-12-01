import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { allServicesQuery } from "@/lib/sanity/queries";
import { ServicesPageContent } from "@/components/sections/ServicesPageContent";
export const metadata: Metadata = pageMetadata({
    title: "Serviços",
    description: "Software sob medida, dados e painéis, automação e IA aplicada. Conheça as frentes de trabalho da Rino e conte seu desafio.",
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
    return localizeView((<>
      {/* Hero da página */}
      <div className="px-4 md:px-6 py-12 md:py-16 border-b border-(--line) bg-(--surface)">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-(--accent) uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            O que fazemos
          </div>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-5xl leading-tight mb-4">
            Software, dados e automação
            <br className="hidden md:block"/> para sua operação
          </h1>
          <p className="text-[color:var(--ink-65)] text-lg max-w-2xl font-(family-name:--font-dm-sans)">
            Três frentes de trabalho para organizar processos, conectar informações
            e construir uma primeira entrega com escopo definido.
          </p>
        </div>
      </div>

      {/* Ofertas e detalhes publicados no Sanity */}
      <ServicesPageContent services={services ?? []} locale={locale}/>
    </>), locale);
}
