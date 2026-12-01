import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { getCatalog } from "@/lib/catalog/fetch";
import { productAnchor, productLinkProps, type CatalogProduct } from "@/lib/catalog/products";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = pageMetadata({
  title: "Produtos",
  description:
    "Conheça os produtos da Rino para empresas, cidades e pessoas.",
  path: "/produtos",
});

const statusConfig = {
  ready: { label: "Pronto para uso", variant: "mint" as const },
  beta: { label: "Beta", variant: "teal" as const },
  dev: { label: "Em desenvolvimento", variant: "default" as const },
};

const audienceLabels: Record<string, string> = {
  empresas: "Empresas privadas",
  governo: "Prefeituras / Gov",
  eventos: "Eventos",
  startups: "Startups",
};

function ProductHero({
  product,
  index,
}: {
  product: CatalogProduct;
  index: number;
}) {
  const showImageSlot = process.env.RINO_HOMOLOGACAO === "1";
  const status = product.status ? statusConfig[product.status] : undefined;
  const isEven = index % 2 === 0;
  const colors = isEven
    ? { from: "#00708C", to: "#012C40" }
    : { from: "#012C40", to: "#FF404C" };

  return (
    <section
      id={productAnchor(product.slug.current)}
      className={`scroll-mt-28 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-16 md:py-20 border-b border-[rgba(0,112,140,0.08)] ${
        !isEven ? "lg:[&>*:first-child]:order-2" : ""
      }`}
    >
      <div>
        {product.availability && <p className="text-sm text-[#00708C] mb-4">{product.availability}</p>}
        {!product.availability && status && <Badge variant={status.variant} className="mb-4">
          {status.label}
        </Badge>}

        <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-4">
          {product.title}
        </h2>

        <p className="text-lg text-[rgba(1,44,64,0.65)] leading-relaxed mb-6 font-(family-name:--font-dm-sans)">
          {product.tagline}
        </p>

        {product.description && product.description.length > 0 && (
          <div className="prose prose-sm max-w-none mb-8 text-[rgba(1,44,64,0.75)] prose-headings:text-[#012C40] prose-a:text-[#00708C] font-(family-name:--font-dm-sans)">
            <PortableText value={product.description} />
          </div>
        )}

        {product.targetAudience && product.targetAudience.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {product.targetAudience.map((audience) => (
              <span
                key={audience}
                className="text-xs px-3 py-1.5 rounded-full bg-[rgba(0,112,140,0.06)] border border-[rgba(0,112,140,0.12)] text-[#00708C] font-medium font-(family-name:--font-dm-sans)"
              >
                {audienceLabels[audience] ?? audience}
              </span>
            ))}
          </div>
        )}

        {product.features && product.features.length > 0 && (
          <ul className="space-y-3 mb-8">
            {product.features.map((feature) => (
              <li key={feature.title} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#87DEB3] shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-semibold text-[#012C40] font-(family-name:--font-dm-sans)">
                    {feature.title}
                  </span>
                  <span className="text-sm text-[rgba(1,44,64,0.6)] font-(family-name:--font-dm-sans)">
                    {" "}
                    — {feature.description}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-3">
          {product.liveUrl ? (
            <a
              {...productLinkProps(product.liveUrl)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-br from-[#00708C] to-[#012C40] text-white text-sm font-semibold rounded-xl hover:scale-105 hover:shadow-xl transition-all font-(family-name:--font-dm-sans)"
            >
              {product.liveLinkLabel || "Acessar produto"}
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : null}
          {product.appStoreUrl ? (
            <a href={product.appStoreUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">
              Baixar na App Store <ExternalLink className="w-4 h-4" />
            </a>
          ) : null}
          {product.googlePlayUrl ? (
            <a href={product.googlePlayUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">
              Baixar no Google Play <ExternalLink className="w-4 h-4" />
            </a>
          ) : null}
          {product.demoUrl && (
            <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[rgba(0,112,140,0.2)] text-[#012C40] text-sm font-semibold rounded-xl hover:border-[#00708C] transition-colors">
              Ver demonstração <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/contato"
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[rgba(0,112,140,0.2)] text-[#012C40] text-sm font-semibold rounded-xl hover:border-[#00708C] hover:bg-[#f8fafb] transition-all font-(family-name:--font-dm-sans)"
          >
            Falar com a equipe
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div
        className="relative w-full aspect-[4/3] max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${colors.from}20, ${colors.to}10)`,
        }}
      >
        {product.heroImage?.asset?.url ? (
          <Image
            src={product.heroImage.asset.url}
            alt={product.heroImage.alt ?? product.title}
            fill
            sizes="(min-width: 1024px) 28rem, 100vw"
            className="object-cover"
          />
        ) : (
          <div
            data-image-slot={`product.${product.slug.current}.heroImage`}
            aria-hidden={!showImageSlot}
            className={showImageSlot
              ? "w-full h-full border-2 border-dashed border-[#00708C]/40 rounded-3xl flex flex-col items-center justify-center gap-2 px-6 text-center text-[#012C40]"
              : "w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl"}
            style={{
              background: showImageSlot
                ? undefined
                : `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
            }}
          >
            {showImageSlot ? (
              <>
                <span className="font-semibold">Imagem de {product.title}</span>
                <span className="text-sm">Sanity · Imagem principal · 1600 × 1200 px</span>
              </>
            ) : (
              <span className="text-white font-bold text-5xl font-(family-name:--font-plus-jakarta)">
                {product.title.charAt(0)}
              </span>
            )}
          </div>
        )}
      </div>
      {product.screenshots?.some((shot) => shot.asset?.url) && (
        <div className="lg:col-span-2 lg:order-3">
          <h3 className="text-xl font-semibold text-[#012C40] mb-6">Conheça {product.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.screenshots.filter((shot) => shot.asset?.url).map((shot, shotIndex) => (
              <figure key={shot._key}>
                <a href={shot.asset!.url!} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] rounded-2xl overflow-hidden bg-[#f8fafb] border border-[rgba(0,112,140,0.12)] focus-visible:outline-2 focus-visible:outline-[#00708C]" aria-label={`Ampliar captura ${shotIndex + 1} de ${product.title} (abre em nova aba)`}>
                  <Image src={shot.asset!.url!} alt={shot.alt || `Captura ${shotIndex + 1} de ${product.title}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain" />
                </a>
                {shot.caption && <figcaption className="mt-2 text-sm text-[rgba(1,44,64,0.65)]">{shot.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default async function ProdutosPage() {
  const items = await getCatalog();

  return (
    <>
      <div className="px-4 md:px-6 py-12 md:py-16 border-b border-[rgba(0,112,140,0.08)] bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-[#00708C] uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Produtos da Rino
          </div>
          <h1 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-5xl leading-tight mb-4">
            Produtos digitais para diferentes desafios
          </h1>
          <p className="text-[rgba(1,44,64,0.65)] text-lg max-w-2xl font-(family-name:--font-dm-sans)">
            Conheça nossas soluções para empresas, cidades e pessoas.
          </p>
        </div>
      </div>

      <div className="px-4 md:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          {items.map((product, index) => (
            <ProductHero key={product._id} product={product} index={index} />
          ))}
        </div>
      </div>

      <div className="px-4 md:px-6 py-16 bg-[#f8fafb] border-t border-[rgba(0,112,140,0.08)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-4">
            Quer avaliar qual produto encaixa melhor?
          </h2>
          <p className="text-[rgba(1,44,64,0.65)] text-lg mb-8 font-(family-name:--font-dm-sans)">
            A gente mostra o cenário ideal, o esforço de implantação e o caminho
            mais rápido para colocar a operação no ar.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contato"
              className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-br from-[#012C40] to-[#00708C] text-white text-sm font-semibold rounded-xl hover:scale-105 hover:shadow-xl transition-all font-(family-name:--font-dm-sans)"
            >
              Falar com a equipe
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/projetos"
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[rgba(0,112,140,0.2)] text-[#012C40] text-sm font-semibold rounded-xl hover:border-[#00708C] hover:bg-white transition-all font-(family-name:--font-dm-sans)"
            >
              Ver projetos relacionados
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
