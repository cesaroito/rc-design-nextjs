import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
interface HeroProject {
    title: string;
    slug: {
        current: string;
    };
    tagline: string;
    heroImage?: {
        asset: {
            url: string;
        };
        alt?: string;
    };
}
export function HeroSection({ project, locale = "pt" }: {
    project?: HeroProject;
} & LocaleProps) {
    return localizeView((<section className="px-4 md:px-6 py-16 md:py-24 border-b border-(--line) bg-(--page-bg)">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-(--accent) mb-5">Rino · Desenvolvimento de soluções digitais</p>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight text-balance mb-6">
            Software sob medida, dados e automação para empresas
          </h1>
          <p className="text-[color:var(--ink-75)] text-lg leading-relaxed mb-8">
            Conectamos os sistemas que sua equipe já usa, organizamos informações dispersas e automatizamos tarefas repetitivas. Se hoje o faturamento depende de checagens manuais, os indicadores precisam ser montados em planilhas ou a operação pede um sistema próprio, podemos ajudar a definir e construir uma primeira entrega.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <Link href="/contato" className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#c62d3a] text-white font-semibold rounded-xl hover:bg-[#a8212e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">
              Conversar sobre um projeto <ArrowRight className="w-4 h-4" aria-hidden="true"/>
            </Link>
            <Link href="/projetos" className="inline-flex items-center justify-center px-6 py-4 border-2 border-[#00708C]/25 text-(--ink) font-semibold rounded-xl hover:bg-(--surface) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">
              Ver projetos realizados
            </Link>
          </div>
        </div>
        {project ? (<Link href={`/projetos/${project.slug.current}`} className="group block min-w-0 rounded-2xl bg-(--surface) border border-[#00708C]/15 overflow-hidden shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">
            <div className="relative aspect-[4/3] bg-(--surface-alt)" data-image-slot="case.deolhoemvoce.hero">
              {project.heroImage?.asset?.url ? (<Image src={project.heroImage.asset.url} alt={project.heroImage.alt || project.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain"/>) : (<div className="h-full flex items-center justify-center p-8 text-(--accent) text-center font-semibold">{project.title}</div>)}
            </div>
            <div className="p-6">
              <p className="text-xs uppercase tracking-widest font-semibold text-(--accent) mb-2">Case em destaque · Dados e painéis</p>
              <h2 className="text-2xl font-semibold text-(--ink) mb-3">De Olho em Você</h2>
              <p className="text-[color:var(--ink-75)] mb-4">{project.tagline}</p>
              <span className="inline-flex items-center gap-2 font-semibold text-(--accent)">Conheça o projeto <ArrowRight className="w-4 h-4" aria-hidden="true"/></span>
            </div>
          </Link>) : (<div className="rounded-2xl border border-[#00708C]/15 bg-(--surface) p-8">
            <h2 className="text-2xl font-semibold text-(--ink) mb-4">Comece por um desafio concreto</h2>
            <p className="text-[color:var(--ink-75)] leading-relaxed">Um processo manual, dados dispersos ou sistemas que precisam conversar. Conte o contexto para avaliarmos o próximo passo.</p>
          </div>)}
      </div>
    </section>), locale);
}
