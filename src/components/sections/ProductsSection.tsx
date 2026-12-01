import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

import { productAnchor, productLinkProps, type CatalogProduct } from "@/lib/catalog/products";

interface ProductsSectionProps {
  products: CatalogProduct[];
}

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

function ProductCard({
  product,
}: {
  product: CatalogProduct;
}) {
  const status = product.status ? statusConfig[product.status] : undefined;

  return (
    <div className="group relative bg-white border border-[rgba(0,112,140,0.12)] rounded-2xl p-8 hover:border-[#00708C] hover:shadow-2xl transition-all duration-300 flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          {product.availability && <p className="text-sm text-[#00708C] mb-3">{product.availability}</p>}
          {!product.availability && status && <Badge variant={status.variant} className="mb-3">
            {status.label}
          </Badge>}
          <h3 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-2xl">
            {product.title}
          </h3>
        </div>
        {product.targetAudience && product.targetAudience.length > 0 && (
          <div className="flex flex-col gap-1 shrink-0">
            {product.targetAudience.slice(0, 2).map((a) => (
              <span
                key={a}
                className="text-xs px-2.5 py-1 rounded-full bg-[rgba(0,112,140,0.06)] text-[#00708C] font-medium font-(family-name:--font-dm-sans)"
              >
                {audienceLabels[a] ?? a}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tagline */}
      <p className="text-[rgba(1,44,64,0.65)] leading-relaxed font-(family-name:--font-dm-sans) mb-6">
        {product.tagline}
      </p>

      {/* Features */}
      {product.features && product.features.length > 0 && (
        <ul className="flex flex-col gap-3 mb-8 flex-1">
          {product.features.map((feature) => (
            <li key={feature.title} className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#87DEB3] shrink-0 mt-0.5" />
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

      {/* CTAs */}
      <div className="flex flex-wrap gap-3 mt-auto">
        {product.liveUrl ? (
          <a
            {...productLinkProps(product.liveUrl)}
            className="flex-1 min-w-32 flex items-center justify-center gap-2 py-3 px-5 bg-linear-to-br from-[#00708C] to-[#012C40] text-white text-sm font-semibold rounded-xl hover:scale-105 hover:shadow-xl transition-all font-(family-name:--font-dm-sans)"
          >
            {product.liveLinkLabel || "Acessar produto"}
            <ArrowRight className="w-4 h-4" />
          </a>
        ) : null}
        {product.appStoreUrl ? (
          <a href={product.appStoreUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-32 flex items-center justify-center gap-2 py-3 px-5 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">
            App Store <ArrowRight className="w-4 h-4" />
          </a>
        ) : null}
        {product.googlePlayUrl ? (
          <a href={product.googlePlayUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-32 flex items-center justify-center gap-2 py-3 px-5 bg-[#012C40] text-white text-sm font-semibold rounded-xl hover:bg-[#00708C] transition-colors">
            Google Play <ArrowRight className="w-4 h-4" />
          </a>
        ) : null}
        <Link
          href={`/produtos#${productAnchor(product.slug.current)}`}
          className="flex-1 min-w-32 flex items-center justify-center gap-2 py-3 px-5 border-2 border-[rgba(0,112,140,0.2)] text-[#012C40] text-sm font-semibold rounded-xl hover:border-[#00708C] hover:bg-[#f8fafb] transition-all font-(family-name:--font-dm-sans)"
        >
          Ver detalhes
        </Link>
      </div>
    </div>
  );
}

export function ProductsSection({ products }: ProductsSectionProps) {

  return (
    <section className="px-4 md:px-6 py-16 md:py-20 border-b border-[rgba(0,112,140,0.08)] bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-xs font-semibold text-[#00708C] uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Produtos da Rino
          </div>
          <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-4">
            Tecnologia para diferentes desafios
          </h2>
          <p className="text-[rgba(1,44,64,0.6)] max-w-xl mx-auto font-(family-name:--font-dm-sans)">
            Conheça os produtos da Rino e veja o que cada um faz, para quem foi criado e como acessá-lo.
          </p>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold text-[#012C40] mb-3">Já existe uma solução para o que você procura?</h3>
          <Link href="/produtos" className="inline-flex text-[#00708C] font-semibold underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">Explorar produtos</Link>
        </div>
        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
