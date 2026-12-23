import { PortableText } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { PageHero } from "@/components/layout/PageHero";
import { card, eyebrow, lead, primaryButton, secondaryButton, sectionHeading, textLink } from "@/components/ui/styles";
import { coverOf } from "@/lib/catalog/covers";
import { getCatalog } from "@/lib/catalog/fetch";
import { productAnchor, productLinkProps, type CatalogProduct } from "@/lib/catalog/products";
import { englishCaseSlugs, type LocaleProps } from "@/lib/i18n/routes";
import { localizeView } from "@/lib/i18n/view";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Produtos digitais para empresas e prefeituras",
  description: "Produtos digitais da Rino para eventos corporativos, atendimento municipal, dados públicos e monitoramento de reputação. Veja telas e recursos.",
  path: "/produtos",
});

const statusLabels = { ready: "Pronto para uso", beta: "Beta", dev: "Em desenvolvimento" };
const audienceLabels: Record<string, string> = {
  empresas: "Empresas privadas",
  governo: "Prefeituras / Gov",
  eventos: "Eventos",
  startups: "Startups",
};

function Product({ product, reversed, locale = "pt" }: { product: CatalogProduct; reversed: boolean } & LocaleProps) {
  const slug = product.slug.current;
  const cover = coverOf(slug, product);
  const caseHref = englishCaseSlugs.includes(slug) ? `/projetos/${slug}` : undefined;
  const live = product.liveUrl ? productLinkProps(product.liveUrl) : undefined;
  const isCaseLink = live?.href === caseHref;
  const downloads = [
    { url: product.appStoreUrl, label: "Baixar na App Store" },
    { url: product.googlePlayUrl, label: "Baixar no Google Play" },
    { url: product.demoUrl, label: "Ver demonstração" },
  ].filter(({ url }) => url);

  return localizeView((
    <section id={productAnchor(slug)} className={`grid gap-8 border-b border-(--line) py-16 md:py-24 lg:items-center lg:gap-16 ${reversed ? "lg:grid-cols-[1fr_1.35fr]" : "lg:grid-cols-[1.35fr_1fr]"}`}>
      {cover && (
        <figure className={reversed ? "lg:order-2" : ""}>
          <div className={`relative aspect-video overflow-hidden ${card}`}>
            <Image src={cover.url} alt={cover.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-top" />
          </div>
          {cover.simulated && <figcaption className="mt-3 text-sm text-(--ink-75)">Tela de demonstração, com dados de exemplo.</figcaption>}
        </figure>
      )}
      <div>
        {!!product.targetAudience?.length && (
          <ul className={`mb-4 flex flex-wrap gap-x-5 gap-y-1 ${eyebrow}`}>
            {product.targetAudience.map((audience) => <li key={audience}>{audienceLabels[audience] ?? audience}</li>)}
          </ul>
        )}
        <h2 className={`mb-4 ${sectionHeading}`}>{product.title}</h2>
        <p className={`mb-5 ${lead}`}>{product.tagline}</p>
        {!!product.description?.length && <div className="prose mb-5 max-w-none text-(--ink-80)"><PortableText value={product.description} /></div>}
        {!!product.features?.length && (
          <ul className="mb-5 space-y-3">
            {product.features.map(({ title, description }) => <li key={title}><strong className="font-semibold">{title}</strong><span className="block text-(--ink-80)">{description}</span></li>)}
          </ul>
        )}
        {(product.availability || product.status) && <p className="mb-7 border-l-2 border-(--accent) pl-4 text-sm leading-relaxed text-(--ink-75)">{product.availability || statusLabels[product.status!]}</p>}
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          {live && (
            <a {...live} className={primaryButton}>
              {product.liveLinkLabel || "Acessar produto"} {"target" in live && <ArrowUpRight className="size-4" aria-hidden="true" />}
            </a>
          )}
          {downloads.map(({ url, label }) => <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={secondaryButton}>{label}</a>)}
          {caseHref && !isCaseLink && <Link href={caseHref} className={textLink}>Ver telas e história do projeto</Link>}
        </div>
      </div>
    </section>
  ), locale);
}

export default async function ProductsPage({ locale = "pt" }: LocaleProps) {
  const products = await getCatalog();
  return (
    <>
      <PageHero
        locale={locale}
        formation="cubes"
        eyebrow="Produtos da Rino"
        title="Produtos digitais para diferentes desafios"
        text="Conheça nossas soluções para empresas, cidades e pessoas."
      />
      <div className="container-rc">
        {products.map((product, index) => <Product key={product._id} product={product} reversed={index % 2 === 1} locale={locale} />)}
      </div>
      <ClosingCta
        locale={locale}
        title="Quer avaliar qual produto encaixa melhor?"
        text="A gente mostra o cenário ideal, o esforço de implantação e o caminho mais rápido para colocar a operação no ar."
        button="Falar com a equipe"
        secondary={{ href: "/projetos", label: "Ver projetos relacionados" }}
      />
    </>
  );
}
