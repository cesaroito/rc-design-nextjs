import { ViewTransition, type ReactNode } from "react";
import { PortableText, type PortableTextBlock } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { DotScene } from "@/components/dots/DotScene";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { tagLabelsFor } from "@/components/projects/tags";
import { card, eyebrow, lead, primaryButton, secondaryButton, sectionHeading, textLink } from "@/components/ui/styles";
import { coverOf, type SanityImage } from "@/lib/catalog/covers";
import { isExternalUrl } from "@/lib/catalog/products";
import type { LocaleProps } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { localizeView } from "@/lib/i18n/view";

export interface CaseProject {
  _id: string;
  title: string;
  slug: { current: string };
  client?: string;
  tagline: string;
  summary?: string;
  solutionHeading?: string;
  liveLinkLabel?: string;
  contactLinkLabel?: string;
  tags?: string[];
  techStack?: string[];
  liveUrl?: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  challenge?: PortableTextBlock[];
  solution?: PortableTextBlock[];
  results?: { metric: string; value: string; description?: string }[];
  heroImage?: SanityImage;
  screenshots?: SanityImage[];
  services?: { _id: string; title: string }[];
  testimonial?: { quote: string; authorName: string; authorRole?: string; company?: string };
}

// Título fixo de um lado, conteúdo do outro.
function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-8 gap-6 border-t border-(--line) py-12 md:py-16 lg:grid-cols-[1fr_1.8fr] lg:gap-12">
      <h2 id={`${id}-title`} className={`${sectionHeading} lg:sticky lg:top-24 lg:self-start`}>{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const proseClass = "prose prose-lg max-w-none text-(--ink-80)";

export function CasePageContent({ project, locale = "pt" }: { project: CaseProject } & LocaleProps) {
  const { slug, testimonial } = project;
  // O Sanity devolve null nos campos vazios.
  const results = project.results ?? [];
  const techStack = project.techStack ?? [];
  const services = project.services ?? [];
  const cover = coverOf(slug.current, project);
  const gallery = (project.screenshots ?? []).filter((image) => image.asset?.url && image.asset.url !== cover?.url);
  const tagLabels = tagLabelsFor(locale);
  const [name, ...description] = translate(project.title, locale).split(": ");
  const stores = [
    { url: project.appStoreUrl, label: "Baixar na App Store" },
    { url: project.googlePlayUrl, label: "Baixar no Google Play" },
  ].filter(({ url }) => url);

  return localizeView((
    <>
      <section className="relative overflow-hidden bg-(--page-bg)">
        <div className="absolute inset-x-0 bottom-0 h-[26rem]"><DotScene formation="surface" fullWidth /></div>
        <div className="container-rc relative pt-10 md:pt-14">
          <Link href="/projetos" className={`mb-8 ${textLink}`}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Voltar aos projetos
          </Link>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
            <div>
              {!!project.tags?.length && <p className={`mb-4 ${eyebrow}`}>{project.tags.map((tag) => tagLabels[tag] ?? tag).join(" · ")}</p>}
              <h1 className="font-semibold tracking-tight text-balance">
                <span className="block text-4xl leading-[1.05] md:text-6xl">{name}</span>{" "}
                {description.length > 0 && <span className="mt-4 block text-xl first-letter:uppercase leading-snug text-(--ink-80) md:text-2xl">{description.join(": ")}</span>}
              </h1>
            </div>
            <div>
              <p className={lead}>{project.summary || project.tagline}</p>
              {project.client && <p className="mt-4 text-(--ink-75)">Cliente: <strong className="font-semibold text-(--ink)">{project.client}</strong></p>}
              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl && isExternalUrl(project.liveUrl) && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={primaryButton}>
                    {project.liveLinkLabel || "Ver projeto ao vivo"} <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
                {stores.map(({ url, label }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                    {label} <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                ))}
                <Link href="/contato" className={`${secondaryButton} bg-(--page-bg)`}>{project.contactLinkLabel || "Conte seu desafio"}</Link>
              </div>
            </div>
          </div>

          {cover && (
            <div className="case-stage mt-12 md:mt-16">
              <ViewTransition name={`cover-${slug.current}`} share="morph" default="none">
                <div className="case-screen relative aspect-video overflow-hidden rounded-t-2xl border border-b-0 border-(--line) bg-(--surface-alt) shadow-2xl">
                  <Image src={cover.url} alt={cover.alt} fill priority sizes="(min-width: 1280px) 1152px, 100vw" className="object-cover object-top" />
                </div>
              </ViewTransition>
            </div>
          )}
        </div>
      </section>

      <div className="relative border-t border-(--line) bg-(--page-bg)">
        <div className="container-rc py-4 md:py-8 [&>section:first-child]:border-t-0">
          {!!project.challenge?.length && <Chapter id="desafio" title="O desafio"><div className={proseClass}><PortableText value={project.challenge} /></div></Chapter>}
          {!!project.solution?.length && (
            <Chapter id="solucao" title={project.solutionHeading || "A solução"}>
              <div className={proseClass}><PortableText value={project.solution} /></div>
            </Chapter>
          )}

          {gallery.length > 0 && (
            <section id="imagens" aria-labelledby="imagens-title" className="scroll-mt-8 border-t border-(--line) py-12 md:py-16">
              <h2 id="imagens-title" className={`mb-8 ${sectionHeading}`}>O projeto em imagens</h2>
              <div className="grid gap-6 md:grid-cols-2">
                {gallery.map(({ asset, alt, caption }, index) => {
                  const wide = gallery.length % 2 === 1 && index === 0;
                  return (
                    <figure key={asset!.url} className={wide ? "md:col-span-2" : ""}>
                      <a href={asset!.url} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar ${caption || alt || `imagem ${index + 1}`} (nova aba)`} className={`relative block aspect-video overflow-hidden transition-colors hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent) ${card}`}>
                        <Image src={asset!.url!} alt={alt ?? caption ?? `Tela do projeto ${name}`} fill sizes={wide ? "(min-width: 1280px) 1152px, 100vw" : "(min-width: 768px) 50vw, 100vw"} className="object-cover object-top" />
                      </a>
                      {caption && <figcaption className="mt-3 text-sm leading-relaxed text-(--ink-75)">{caption}</figcaption>}
                    </figure>
                  );
                })}
              </div>
            </section>
          )}

          {results.length > 0 && (
            <Chapter id="resultados" title="Resultados">
              <dl className="grid gap-8 sm:grid-cols-2">
                {results.map(({ metric, value, description: detail }) => (
                  <div key={metric}>
                    <dt className="font-semibold">{metric}</dt>
                    <dd className="mt-2"><span className="block text-4xl font-semibold text-(--accent)">{value}</span>{detail && <span className="mt-2 block text-(--ink-80)">{detail}</span>}</dd>
                  </div>
                ))}
              </dl>
            </Chapter>
          )}
          {techStack.length > 0 && <Chapter id="tecnologias" title="Tecnologias utilizadas"><p className={lead}>{techStack.join(" · ")}</p></Chapter>}
          {services.length > 0 && <Chapter id="servicos" title="Serviços aplicados"><p className={lead}>{services.map(({ title }) => translate(title, locale)).join(" · ")}</p></Chapter>}
          {testimonial?.quote && (
            <figure className="border-t border-(--line) py-12 md:py-16">
              <blockquote className="max-w-4xl text-2xl leading-snug font-semibold text-balance md:text-3xl">{testimonial.quote}</blockquote>
              <figcaption className="mt-6 text-(--ink-80)">{[testimonial.authorName, testimonial.authorRole, testimonial.company].filter(Boolean).join(" · ")}</figcaption>
            </figure>
          )}
        </div>
      </div>

      <ClosingCta
        locale={locale}
        title="Como isso se conecta ao seu desafio?"
        text="Conte o contexto da sua operação para conversarmos sobre o escopo e os próximos passos de um projeto."
        button={project.contactLinkLabel || "Falar com a equipe"}
        secondary={{ href: "/projetos", label: "Ver mais projetos" }}
      />
    </>
  ), locale);
}
