import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { activeTeamQuery } from "@/lib/sanity/queries";
import { AboutPageClient } from "@/components/sections/AboutPageClient";
export const metadata: Metadata = pageMetadata({
    title: "Sobre",
    description: "Conheça a Rino: software sob medida, dados e automação. Veja como trabalhamos, nossos projetos e a equipe.",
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
    return localizeView((<>
      {/* Hero da página */}
      <div className="px-4 md:px-6 py-12 md:py-16 border-b border-(--line) bg-(--surface)">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-(--accent) uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Quem somos
          </div>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-5xl leading-tight mb-4">
            Software, dados e automação
            <br className="hidden md:block"/> com contexto e propósito
          </h1>
          <p className="text-[color:var(--ink-65)] text-lg max-w-2xl font-(family-name:--font-dm-sans)">
            A Rino conecta desenvolvimento de software, dados e automação
            aos processos de quem usa a solução no dia a dia.
          </p>
        </div>
      </div>

      {/* Conteúdo */}
      <AboutPageClient team={team ?? []} locale={locale}/>
    </>), locale);
}
