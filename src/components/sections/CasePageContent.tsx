import { PortableText, PortableTextBlock } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface Result {
  metric: string;
  value: string;
  description?: string;
}

interface Project {
  _id: string;
  title: string;
  slug: { current: string };
  client?: string;
  tagline: string;
  summary?: string;
  solutionHeading?: string;
  liveLinkLabel?: string;
  contactLinkLabel?: string;
  brandColor?: string;
  tags?: string[];
  techStack?: string[];
  liveUrl?: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  challenge?: unknown[];
  solution?: unknown[];
  results?: Result[];
  heroImage?: {
    asset: { url: string };
    alt?: string;
  };
  screenshots?: {
    asset: { url: string };
    alt?: string;
    caption?: string;
  }[];
  services?: {
    _id: string;
    title: string;
    slug: { current: string };
  }[];
  testimonial?: {
    quote: string;
    authorName: string;
    authorRole?: string;
    company?: string;
  };
}

interface CasePageContentProps {
  project: Project;
}

const tagLabels: Record<string, string> = {
  "analise-dados": "Análise de dados",
  ia: "IA",
  painel: "Painel",
  games: "Games",
  whatsapp: "WhatsApp",
  gov: "Gov",
  b2b: "B2B",
  saas: "SaaS",
};

export function CasePageContent({ project }: CasePageContentProps) {
  const brandColor = project.brandColor ?? "#00708C";
  const screenshots = project.screenshots?.filter(item => item?.asset?.url) ?? [];
  const sections = [
    ...(project.challenge?.length ? [{ id: "desafio", label: "Desafio" }] : []),
    ...(project.solution?.length ? [{ id: "solucao", label: "Solução" }] : []),
    ...(screenshots.length ? [{ id: "imagens", label: "Imagens" }] : []),
    ...(project.results?.length ? [{ id: "resultados", label: "Resultados" }] : []),
  ];
  const linkClass = "inline-flex items-center gap-2 rounded-xl px-5 py-3 border border-[#00708C]/30 text-[#00708C] font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C] hover:bg-[#00708C]/5";

  return (
    <div>
      {/* Hero */}
      <div
        className="relative px-4 md:px-6 py-16 md:py-24 border-b border-[rgba(0,112,140,0.08)]"
        style={{
          background: `linear-gradient(135deg, ${brandColor}12, ${brandColor}04, #ffffff)`,
        }}
      >
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <Link
            href="/projetos"
            className="inline-flex items-center gap-2 text-sm text-[rgba(1,44,64,0.5)] hover:text-[#00708C] transition-colors mb-8 font-(family-name:--font-dm-sans)"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos projetos
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Esquerda */}
            <div>
              {/* Tags */}
              {project.tags && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="teal">
                      {tagLabels[tag] ?? tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Título */}
              <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-5xl leading-tight mb-4">
                {project.title}
              </h1>

              {/* Cliente */}
              {project.client && (
                <div className="text-sm text-[rgba(1,44,64,0.5)] mb-4 font-(family-name:--font-dm-sans)">
                  Cliente:{" "}
                  <span className="font-medium text-[#012C40]">
                    {project.client}
                  </span>
                </div>
              )}

              {/* Tagline */}
              <p className="text-lg text-[rgba(1,44,64,0.65)] leading-relaxed mb-8 font-(family-name:--font-dm-sans)">
                {project.summary || project.tagline}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-br from-[#00708C] to-[#012C40] text-white text-sm font-semibold rounded-xl hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C] transition-shadow font-(family-name:--font-dm-sans)"
                  >
                    {project.liveLinkLabel || "Ver projeto ao vivo"}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : null}
                {project.appStoreUrl ? <a href={project.appStoreUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">Baixar na App Store <ExternalLink className="w-4 h-4" /></a> : null}
                {project.googlePlayUrl ? <a href={project.googlePlayUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">Baixar no Google Play <ExternalLink className="w-4 h-4" /></a> : null}
                <Link href="/contato" className={linkClass}>{project.contactLinkLabel || "Conte seu desafio"}</Link>
              </div>
            </div>

            {/* Direita — imagem */}
            <div
              className="relative w-full aspect-4/3 rounded-2xl overflow-hidden shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${brandColor}20, ${brandColor}08)`,
              }}
            >
              {project.heroImage?.asset?.url ? (
                <Image
                  src={project.heroImage.asset.url}
                  alt={project.heroImage.alt ?? project.title}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div
                    className="w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl"
                    style={{
                      background: `linear-gradient(135deg, ${brandColor}, #012C40)`,
                    }}
                  >
                    <span className="text-white font-bold text-4xl font-(family-name:--font-plus-jakarta)">
                      {project.title.charAt(0)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {sections.length > 0 && (
        <nav aria-label="Seções do case" className="border-b border-[#00708C]/10 bg-white">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-wrap gap-4">
            {sections.map(section => <a key={section.id} href={`#${section.id}`} className={linkClass}>{section.label}</a>)}
          </div>
        </nav>
      )}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 space-y-16">
        {project.challenge && project.challenge.length > 0 && (
          <section id="desafio" aria-labelledby="challenge-title" className="scroll-mt-24 max-w-3xl">
            <h2 id="challenge-title" className="text-2xl md:text-3xl font-semibold text-[#012C40] mb-6">O desafio</h2>
            <div className="prose prose-lg max-w-none text-[#012C40]/80"><PortableText value={project.challenge as PortableTextBlock[]} /></div>
          </section>
        )}
        {project.solution && project.solution.length > 0 && (
          <section id="solucao" aria-labelledby="solution-title" className="scroll-mt-24 max-w-3xl">
            <h2 id="solution-title" className="text-2xl md:text-3xl font-semibold text-[#012C40] mb-6">{project.solutionHeading || "A solução"}</h2>
            <div className="prose prose-lg max-w-none text-[#012C40]/80"><PortableText value={project.solution as PortableTextBlock[]} /></div>
          </section>
        )}
        {screenshots.length > 0 && (
          <section id="imagens" aria-labelledby="screenshots-title" className="scroll-mt-24">
            <h2 id="screenshots-title" className="text-2xl md:text-3xl font-semibold text-[#012C40] mb-4">O projeto em imagens</h2>
            <p className="text-[#012C40]/80 mb-6">Abra uma imagem para ver os detalhes em outra aba.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {screenshots.map((screenshot, index) => (
                <figure key={index}>
                  <a href={screenshot.asset.url} target="_blank" rel="noopener noreferrer" className="block relative aspect-4/3 rounded-xl overflow-hidden border border-[#00708C]/20 bg-[#f8fafb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]" aria-label={`Ampliar ${screenshot.caption || screenshot.alt || `imagem ${index + 1}`} (nova aba)`}>
                    <Image src={screenshot.asset.url} alt={screenshot.alt ?? screenshot.caption ?? `Tela do projeto ${project.title}`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" />
                  </a>
                  {screenshot.caption && <figcaption className="mt-3 text-sm text-[#012C40]/80">{screenshot.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
        {!!project.results?.length && (
          <section id="resultados" aria-labelledby="results-title" className="scroll-mt-24">
            <h2 id="results-title" className="text-2xl md:text-3xl font-semibold text-[#012C40] mb-6">Resultados</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {project.results.map((result, index) => <div key={index} className="rounded-xl bg-[#f8fafb] border border-[#00708C]/15 p-6"><dt className="font-semibold text-[#012C40]">{result.metric}</dt><dd className="mt-3"><p className="text-3xl font-semibold text-[#00708C]">{result.value}</p>{result.description && <p className="mt-3 text-[#012C40]/80">{result.description}</p>}</dd></div>)}
            </dl>
          </section>
        )}
        {!!project.techStack?.length && <section aria-labelledby="stack-title"><h2 id="stack-title" className="text-2xl font-semibold text-[#012C40] mb-6">Tecnologias utilizadas</h2><ul className="flex flex-wrap gap-3">{project.techStack.map(tech => <li key={tech} className="rounded-lg border border-[#00708C]/20 px-4 py-2 text-[#00708C]">{tech}</li>)}</ul></section>}
        {!!project.services?.length && <section aria-labelledby="related-services"><h2 id="related-services" className="text-2xl font-semibold text-[#012C40] mb-6">Serviços aplicados</h2><div className="flex flex-wrap gap-3">{project.services.map(service => <Link key={service._id} href="/servicos" className={linkClass}>{service.title}</Link>)}</div></section>}
        {project.testimonial?.quote && <figure className="rounded-2xl bg-[#f8fafb] border-l-4 border-[#00708C] p-6"><blockquote className="text-lg text-[#012C40] leading-relaxed">{project.testimonial.quote}</blockquote><figcaption className="mt-4 text-[#012C40]/80">{[project.testimonial.authorName, project.testimonial.authorRole, project.testimonial.company].filter(Boolean).join(" · ")}</figcaption></figure>}
        <section className="border-t border-[#00708C]/15 pt-10" aria-labelledby="case-contact">
          <h2 id="case-contact" className="text-2xl font-semibold text-[#012C40] mb-4">Como isso se conecta ao seu desafio?</h2>
          <p className="text-[#012C40]/80 max-w-2xl mb-6">Conte o contexto da sua operação para conversarmos sobre o escopo e os próximos passos de um projeto.</p>
          <div className="flex flex-wrap gap-4"><Link href="/contato" className={linkClass}>{project.contactLinkLabel || "Falar com a equipe"} <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link><Link href="/projetos" className={linkClass}>Ver mais projetos</Link></div>
        </section>
      </div>
    </div>
  );
}
