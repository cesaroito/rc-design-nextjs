import { localizedPath, type Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { siteOrigin } from "@/lib/site";

const organizationId = `${siteOrigin}/#organization`;
const websiteId = `${siteOrigin}/#website`;
const urlOf = (path: string, locale: Locale) => `${siteOrigin}${localizedPath(path, locale)}`;
const languageOf = (locale: Locale) => (locale === "en" ? "en" : "pt-BR");

// Dados estruturados: descrevem a página para os buscadores.
function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

interface OrganizationJsonLdProps {
  legalName?: string;
  logoUrl?: string;
  email?: string;
  social?: { linkedin?: string; github?: string; instagram?: string };
}

export function OrganizationJsonLd({ legalName, logoUrl, email, social }: OrganizationJsonLdProps) {
  const sameAs = [social?.linkedin, social?.github, social?.instagram].filter(Boolean);
  return (
    <JsonLd
      data={{
        "@type": "Organization",
        "@id": organizationId,
        name: "Rino",
        alternateName: legalName,
        url: siteOrigin,
        logo: logoUrl,
        email,
        address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
        ...(sameAs.length > 0 && { sameAs }),
      }}
    />
  );
}

export const WebSiteJsonLd = ({ description }: { description: string }) => (
  <JsonLd data={{ "@type": "WebSite", "@id": websiteId, name: "Rino", url: siteOrigin, description, inLanguage: ["pt-BR", "en"], publisher: { "@id": organizationId } }} />
);

interface PageJsonLdProps {
  locale: Locale;
  path: string;
  title: string;
}

// Caminho da página até a seção a que ela pertence.
export function BreadcrumbJsonLd({ locale, path, title, section }: PageJsonLdProps & { section: { path: string; title: string } }) {
  const steps = [{ path: "/", title: "Início" }, section, { path, title }];
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: steps.map((step, index) => ({ "@type": "ListItem", position: index + 1, name: translate(step.title, locale), item: urlOf(step.path, locale) })),
      }}
    />
  );
}

interface ArticleJsonLdProps extends PageJsonLdProps {
  description: string;
  image?: string;
  publishedAt?: string;
  author?: string;
}

export const ArticleJsonLd = ({ locale, path, title, description, image, publishedAt, author }: ArticleJsonLdProps) => (
  <JsonLd
    data={{
      "@type": "BlogPosting",
      headline: title,
      description,
      image,
      datePublished: publishedAt,
      author: author ? { "@type": "Person", name: author } : { "@id": organizationId },
      publisher: { "@id": organizationId },
      mainEntityOfPage: urlOf(path, locale),
      inLanguage: languageOf(locale),
    }}
  />
);

export const CaseJsonLd = ({ locale, path, title, description, image }: PageJsonLdProps & { description: string; image?: string }) => (
  <JsonLd
    data={{
      "@type": "CreativeWork",
      name: translate(title, locale),
      description: translate(description, locale),
      image,
      url: urlOf(path, locale),
      creator: { "@id": organizationId },
      inLanguage: languageOf(locale),
    }}
  />
);

export function ServicesJsonLd({ locale, services }: { locale: Locale; services: { id: string; title: string; delivery: string }[] }) {
  return (
    <JsonLd
      data={{
        "@type": "ItemList",
        itemListElement: services.map(({ id, title, delivery }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Service",
            name: translate(title, locale),
            description: translate(delivery, locale),
            url: `${urlOf("/servicos", locale)}#${id}`,
            areaServed: "BR",
            provider: { "@id": organizationId },
          },
        })),
      }}
    />
  );
}
