import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Link from "next/link";
import { commercialServices } from "@/lib/commercial-services";
import { HowWeStartSection } from "./HowWeStartSection";
interface Service {
    _id: string;
    title: string;
    slug?: {
        current: string;
    };
    tagline?: string;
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
        slug?: {
            current: string;
        };
    }[];
}
const linkClass = "inline-flex rounded font-semibold text-(--accent) underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]";
function ServiceDetails({ service, locale = "pt" }: {
    service: Service;
} & LocaleProps) {
    if (service.slug?.current === "games-corporativos") {
        return localizeView((<details id="games-corporativos" className="scroll-mt-28 rounded-xl border border-[#00708C]/20 p-5">
        <summary className="cursor-pointer text-(--ink) font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">Games corporativos</summary>
        <div className="mt-5 space-y-5 text-(--ink) leading-relaxed">
          <p>Com o Arcade Pulse, reunimos jogos digitais e uma proposta de experiência assistida para encontros de equipes, convenções e ações de integração.</p>
          <p>A oferta inicial tem o Data Runner como referência e prevê preparação, ensaio técnico, suporte remoto durante a atividade e resumo dos resultados. O jogo contratado, as adaptações e as condições de participação são definidos em proposta, conforme os objetivos do evento e a validação técnica da experiência.</p>
          <p>Eventos sob proposta e sujeitos à disponibilidade e validação técnica. A seleção do catálogo não implica inclusão de todos os jogos na contratação.</p>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Link href="/contato" className={linkClass}>Conversar sobre meu evento</Link>
            <Link href="/projetos/arcadepulse" className={linkClass}>Conhecer o Arcade Pulse</Link>
          </div>
        </div>
      </details>), locale);
    }
    return localizeView((<details className="rounded-xl border border-[#00708C]/20 p-5">
      <summary className="cursor-pointer text-(--ink) font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">{service.title}</summary>
      <div className="mt-5 space-y-5 text-(--ink)">
        {service.tagline && <p>{service.tagline}</p>}
        {!!service.benefits?.length && <ul className="space-y-4">{service.benefits.map((item, i) => <li key={i}><h4 className="font-semibold">{item.title}</h4><p className="mt-1 leading-relaxed">{item.description}</p></li>)}</ul>}
        {!!service.techStack?.length && <p><strong>Tecnologias: </strong>{service.techStack.join(", ")}</p>}
        {service.faq?.map((item, i) => <details key={i} className="border-t border-[#00708C]/15 pt-4"><summary className="cursor-pointer font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">{item.question}</summary><p className="mt-3 leading-relaxed">{item.answer}</p></details>)}
        {!!service.relatedProjects?.length && <div><h4 className="font-semibold mb-3">Cases relacionados</h4><ul className="space-y-3">{service.relatedProjects.filter(project => project.slug?.current).map(project => <li key={project._id}><Link className={linkClass} href={`/projetos/${project.slug!.current}`}>{project.title}</Link></li>)}</ul></div>}
      </div>
    </details>), locale);
}
export function ServicesPageContent({ services, locale = "pt" }: {
    services: Service[];
} & LocaleProps) {
    const matches = (service: Service, offer: typeof commercialServices[number]) => service.slug?.current === offer.id || offer.sourceSlugs.includes(service.slug?.current ?? "");
    const additional = services.filter(service => !commercialServices.some(offer => matches(service, offer)));
    return localizeView((<>
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <nav aria-label="Frentes de serviço" className="flex flex-wrap gap-x-8 gap-y-4 mb-12">{commercialServices.map(offer => <a key={offer.id} href={`#${offer.id}`} className={linkClass}>{offer.title}</a>)}</nav>
        <div className="space-y-12">
          {commercialServices.map(offer => (<section key={offer.id} id={offer.id} aria-labelledby={`${offer.id}-title`} className="scroll-mt-28 border border-[#00708C]/15 rounded-2xl p-6 md:p-10">
              <h2 id={`${offer.id}-title`} className="text-2xl md:text-3xl font-semibold text-(--ink) mb-4">{offer.title}</h2>
              <p className="text-lg text-(--ink) mb-3">{offer.problem}</p>
              <p className="text-(--ink)/80 leading-relaxed max-w-3xl mb-8">{offer.delivery}</p>
              {offer.editorial ? (<div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {[
                    { title: "Quando contratar", text: offer.editorial.when },
                    { title: "O que podemos entregar", text: offer.editorial.deliverables },
                    { title: "Exemplo de aplicação", text: offer.editorial.example },
                    { title: "Como começamos", text: offer.editorial.start },
                ].map(item => <div key={item.title}><h3 className="font-semibold text-(--ink) mb-3">{item.title}</h3><p className="text-(--ink)/80 leading-relaxed">{item.text}</p></div>)}
                </div>) : (<>
                  <h3 className="font-semibold text-(--ink) mb-4">O que definimos juntos</h3>
                  <ul className="list-disc pl-5 space-y-3 text-(--ink)/80 mb-8">{offer.scope.map(item => <li key={item}>{item}</li>)}</ul>
                </>)}
              <div className="space-y-3 mb-8">{services.filter(service => matches(service, offer) && !offer.editorial?.supersedes.includes(service.slug?.current ?? "")).map(service => <ServiceDetails key={service._id} service={service} locale={locale}/>)}</div>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Link href="/contato" className={linkClass}>{offer.editorial?.cta || "Conte seu desafio"}</Link>
                {offer.editorial?.supportingLink && <Link href={offer.editorial.supportingLink.href} className={linkClass}>{offer.editorial.supportingLink.label}</Link>}
              </div>
            </section>))}
        </div>
        {!!additional.length && <section aria-labelledby="other-services" className="mt-12"><h2 id="other-services" className="text-2xl font-semibold text-(--ink) mb-6">Outras possibilidades de projeto</h2><div className="space-y-3">{additional.map(service => <ServiceDetails key={service._id} service={service} locale={locale}/>)}</div></section>}
      </div>
      <HowWeStartSection locale={locale}/>
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 text-(--ink)">
        <h2 className="text-2xl font-semibold mb-4">Comece por um problema concreto</h2>
        <p className="max-w-2xl leading-relaxed mb-6">Conte como sua operação funciona hoje. A partir dessa conversa, podemos combinar escopo, responsabilidades, prazo e critérios de aceite para uma primeira entrega.</p>
        <div className="flex flex-wrap gap-6"><Link href="/contato" className={linkClass}>Conversar com a Rino</Link><Link href="/projetos" className={linkClass}>Conhecer os cases</Link></div>
      </section>
    </>), locale);
}
