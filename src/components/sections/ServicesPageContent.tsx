import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Link from "next/link";
import { commercialServices } from "@/lib/commercial-services";
import { ArrowRight } from "lucide-react";
import { DotScene } from "@/components/dots/DotScene";
import type { FormationName } from "@/components/dots/formations";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { card, lead, primaryButton, sectionHeading, textLink } from "@/components/ui/styles";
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
const serviceFormations: Record<string, FormationName> = {
    "software-sob-medida": "tiles",
    "dados-e-paineis": "columns",
    "automacao-e-ia": "flow",
};
function ServiceDetails({ service, locale = "pt" }: {
    service: Service;
} & LocaleProps) {
    if (service.slug?.current === "games-corporativos") {
        return localizeView((<details id="games-corporativos" className={`scroll-mt-8 p-5 ${card}`}>
        <summary className="cursor-pointer text-(--ink) font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">Games corporativos</summary>
        <div className="mt-5 space-y-5 text-(--ink) leading-relaxed">
          <p>Com o Arcade Pulse, reunimos jogos digitais e uma proposta de experiência assistida para encontros de equipes, convenções e ações de integração.</p>
          <p>A oferta inicial tem o Data Runner como referência e prevê preparação, ensaio técnico, suporte remoto durante a atividade e resumo dos resultados. O jogo contratado, as adaptações e as condições de participação são definidos em proposta, conforme os objetivos do evento e a validação técnica da experiência.</p>
          <p>Eventos sob proposta e sujeitos à disponibilidade e validação técnica. A seleção do catálogo não implica inclusão de todos os jogos na contratação.</p>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Link href="/contato" className={textLink}>Conversar sobre meu evento</Link>
            <Link href="/projetos/arcadepulse" className={textLink}>Conhecer o Arcade Pulse</Link>
          </div>
        </div>
      </details>), locale);
    }
    return localizeView((<details className={`p-5 ${card}`}>
      <summary className="cursor-pointer text-(--ink) font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">{service.title}</summary>
      <div className="mt-5 space-y-5 text-(--ink)">
        {service.tagline && <p>{service.tagline}</p>}
        {!!service.benefits?.length && <ul className="space-y-4">{service.benefits.map((item, i) => <li key={i}><h4 className="font-semibold">{item.title}</h4><p className="mt-1 leading-relaxed">{item.description}</p></li>)}</ul>}
        {!!service.techStack?.length && <p><strong>Tecnologias: </strong>{service.techStack.join(", ")}</p>}
        {service.faq?.map((item, i) => <details key={i} className="border-t border-(--line) pt-4"><summary className="cursor-pointer font-semibold rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">{item.question}</summary><p className="mt-3 leading-relaxed">{item.answer}</p></details>)}
        {!!service.relatedProjects?.length && <div><h4 className="font-semibold mb-3">Cases relacionados</h4><ul className="space-y-3">{service.relatedProjects.filter(project => project.slug?.current).map(project => <li key={project._id}><Link className={textLink} href={`/projetos/${project.slug!.current}`}>{project.title}</Link></li>)}</ul></div>}
      </div>
    </details>), locale);
}
export function ServicesPageContent({ services, locale = "pt" }: {
    services: Service[];
} & LocaleProps) {
    const matches = (service: Service, offer: typeof commercialServices[number]) => service.slug?.current === offer.id || offer.sourceSlugs.includes(service.slug?.current ?? "");
    const additional = services.filter(service => !commercialServices.some(offer => matches(service, offer)));
    return localizeView((<>
      <div className="container-rc">
        {commercialServices.map(offer => {
            const { editorial } = offer;
            const details = editorial ? [
                { title: "Quando contratar", text: editorial.when },
                { title: "O que podemos entregar", text: editorial.deliverables },
                { title: "Exemplo de aplicação", text: editorial.example },
                { title: "Como começamos", text: editorial.start },
            ] : [];
            const extras = services.filter(service => matches(service, offer) && !editorial?.supersedes.includes(service.slug?.current ?? ""));
            return (<section key={offer.id} id={offer.id} aria-labelledby={`${offer.id}-title`} className="grid gap-8 border-b border-(--line) py-16 md:py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <h2 id={`${offer.id}-title`} className={`mb-4 ${sectionHeading}`}>{offer.title}</h2>
                <p className={lead}>{offer.problem}</p>
                <div className="my-6 h-56 md:h-72"><DotScene formation={serviceFormations[offer.id] ?? "network"}/></div>
                <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
                  <Link href="/contato" className={primaryButton}>{editorial?.cta || "Conte seu desafio"} <ArrowRight className="size-4" aria-hidden="true"/></Link>
                  {editorial?.supportingLink && <Link href={editorial.supportingLink.href} className={textLink}>{editorial.supportingLink.label}</Link>}
                </div>
              </div>
              <div className="space-y-8">
                <p className={lead}>{offer.delivery}</p>
                {details.map(item => <div key={item.title} className="border-t border-(--line) pt-6"><h3 className="mb-3 text-xl font-semibold">{item.title}</h3><p className="leading-relaxed text-(--ink-80)">{item.text}</p></div>)}
                {extras.map(service => <ServiceDetails key={service._id} service={service} locale={locale}/>)}
              </div>
            </section>);
        })}
        {!!additional.length && <section aria-labelledby="other-services" className="py-16"><h2 id="other-services" className={`mb-6 ${sectionHeading}`}>Outras possibilidades de projeto</h2><div className="space-y-3">{additional.map(service => <ServiceDetails key={service._id} service={service} locale={locale}/>)}</div></section>}
      </div>
      <HowWeStartSection locale={locale}/>
      <ClosingCta
        locale={locale}
        title="Comece por um problema concreto"
        text="Conte como sua operação funciona hoje. A partir dessa conversa, podemos combinar escopo, responsabilidades, prazo e critérios de aceite para uma primeira entrega."
        button="Conversar com a Rino"
        secondary={{ href: "/projetos", label: "Conhecer os cases" }}
      />
    </>), locale);
}
