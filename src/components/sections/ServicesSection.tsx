import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Link from "next/link";
import { commercialServices } from "@/lib/commercial-services";
import { ArrowRight, BarChart2, Bot, Code2 } from "lucide-react";
const icons = [Code2, BarChart2, Bot];
export function ServicesSection({ locale = "pt" }: LocaleProps = {}) {
    return localizeView((<section className="px-4 md:px-6 py-16 md:py-20 border-b border-[#00708C]/10 bg-(--surface)" aria-labelledby="services-heading">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-semibold text-(--accent) uppercase tracking-widest mb-3">O que você pode contratar</p>
        <h2 id="services-heading" className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-4xl mb-10">Onde podemos ajudar</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {commercialServices.map(({ id, title, problem, delivery, homeSummary }, index) => {
            const Icon = icons[index];
            return localizeView((<article key={title} className="min-w-0 rounded-2xl border border-[#00708C]/15 p-6 flex flex-col">
              <Icon className="w-8 h-8 text-(--accent) mb-5" aria-hidden="true"/>
              <h3 className="text-xl font-semibold text-(--ink) mb-3">{title}</h3>
              <p className="text-(--ink) mb-3">{problem}</p>
              <p className="text-sm text-[color:var(--ink-75)] leading-relaxed mb-6">{homeSummary ?? delivery}</p>
              <Link href={`/servicos#${id}`} aria-label={`Conhecer serviços de ${title.toLowerCase()}`} className="mt-auto inline-flex items-center gap-2 font-semibold text-(--accent) rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">
                Conhecer os serviços <ArrowRight className="w-4 h-4" aria-hidden="true"/>
              </Link>
            </article>), locale);
        })}
        </div>
      </div>
    </section>), locale);
}
