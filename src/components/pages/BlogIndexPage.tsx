import type { Metadata } from "next";
import { categoryLabelsFor } from "@/components/blog/categories";
import { CardList } from "@/components/cards/CardList";
import type { CardData } from "@/components/cards/ContentCard";
import { PageHero } from "@/components/layout/PageHero";
import { blogDate, readingLabel, readingMinutes } from "@/lib/blog";
import type { SanityImage } from "@/lib/catalog/covers";
import { localizedPath, type Locale, type LocaleProps } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { pageMetadata } from "@/lib/page-metadata";
import { sanityFetch } from "@/lib/sanity/fetch";
import { allPostsQuery } from "@/lib/sanity/queries";

export const metadata: Metadata = pageMetadata({
  title: "Blog: dados, IA e tecnologia para empresas",
  description: "Artigos sobre dados, inteligência artificial e automação para quem decide: o que vale automatizar, como medir e como interpretar os resultados.",
  path: "/blog",
});

const listLabels = {
  pt: { all: "Todos", filter: "Filtrar artigos por assunto", link: "Ler artigo completo", one: "artigo", many: "artigos" },
  en: { all: "All", filter: "Filter articles by topic", link: "Read full article", one: "article", many: "articles" },
};

interface SanityPost {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt?: string;
  body?: unknown[];
  excerpt: string;
  categories?: string[];
  coverImage?: SanityImage;
  author?: { name: string };
}

function toCard({ slug, title, excerpt, categories, coverImage, author, publishedAt, body }: SanityPost, locale: Locale): CardData {
  const minutes = readingMinutes(body);
  const details = [author?.name, publishedAt && blogDate(publishedAt, locale), minutes > 0 && readingLabel(minutes, locale)];
  return {
    slug: slug.current,
    href: localizedPath(`/blog/${slug.current}`, locale),
    title,
    text: excerpt,
    cover: coverImage?.asset?.url ? { url: coverImage.asset.url, alt: coverImage.alt ?? title } : undefined,
    tags: categories ?? [],
    notes: [details.filter(Boolean).join(" · ")],
  };
}

export default async function BlogPage({ locale = "pt" }: LocaleProps) {
  const posts = await sanityFetch<SanityPost[]>({
    query: allPostsQuery,
    params: { locale },
    tags: ["posts"],
  });

  return (
    <>
      <PageHero
        locale={locale}
        formation="lines"
        eyebrow="Conteúdo & insights"
        title="Tecnologia aplicada ao seu negócio"
        text="Artigos sobre dados, IA, desenvolvimento e inovação, escritos por quem constrói soluções reais."
      />
      {posts?.length ? (
        <CardList items={posts.map((post) => toCard(post, locale))} labels={{ ...listLabels[locale], tags: categoryLabelsFor(locale) }} />
      ) : (
        <p className="container-rc py-24 text-lg text-(--ink-80)">{translate("Os primeiros artigos estão sendo preparados.", locale)}</p>
      )}
    </>
  );
}
