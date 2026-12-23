import type { Locale } from "@/lib/i18n/routes";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { sanityFetch } from "@/lib/sanity/fetch";
import { postBySlugQuery, postSlugsQuery } from "@/lib/sanity/queries";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/JsonLd";
import { BlogPostContent } from "@/components/sections/BlogPostContent";

interface Props {
  locale?: Locale;
  params: Promise<{ slug: string }>;
}

interface SanityPost {
  _id: string;
  englishAvailable?: boolean;
  title: string;
  slug: { current: string };
  publishedAt?: string;
  excerpt: string;
  categories?: string[];
  coverImage?: { asset: { url: string }; alt?: string };
  author?: {
    name: string;
    role?: string;
    bio?: string;
    linkedIn?: string;
    photo?: { asset: { url: string }; alt?: string };
  };
  body?: unknown[];
  relatedPosts?: {
    _id: string;
    title: string;
    slug: { current: string };
    excerpt: string;
    coverImage?: { asset: { url: string }; alt?: string };
  }[];
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    noIndex?: boolean;
    ogImage?: { asset?: { url?: string }; alt?: string };
  };
}

export async function generateStaticParams(locale: Locale = "pt") {
  const slugs = await sanityFetch<{ slug: string }[]>({
    query: postSlugsQuery,
    params: { locale },
    tags: ["posts"],
  });

  return (slugs ?? []).map((item) => ({
    slug: typeof item.slug === "string" ? item.slug : item.slug,
  }));
}

export async function generateMetadata({ params, locale = "pt" }: Props): Promise<Metadata> {
  const { slug } = await params;

  const post = await sanityFetch<SanityPost>({
    query: postBySlugQuery,
    params: { slug, locale },
    tags: ["posts"],
  });

  if (!post) return { title: locale === "en" ? "Article not found" : "Post não encontrado", robots: {index:false,follow:false} };

  const metadata = pageMetadata({
    title: post.seo?.metaTitle ?? post.title,
    description: post.seo?.metaDescription ?? post.excerpt,
    path: `/blog/${encodeURIComponent(slug)}`,
    image: post.seo?.ogImage ?? post.coverImage,
    noIndex: post.seo?.noIndex,
    type: "article",
  });
  if (!post.englishAvailable) metadata.alternates = { canonical: `/blog/${encodeURIComponent(slug)}` };
  return locale === "en" ? localizedMetadata(metadata, `/blog/${encodeURIComponent(slug)}`, locale) : metadata;
}

export default async function BlogPostPage({ params, locale = "pt" }: Props) {
  const { slug } = await params;

  const post = await sanityFetch<SanityPost>({
    query: postBySlugQuery,
    params: { slug, locale },
    tags: ["posts"],
  });

  if (!post) {
    if (locale === "en") {
      const original = await sanityFetch<SanityPost>({ query: postBySlugQuery, params: {slug, locale:"pt"}, tags:["posts"] });
      if (original) redirect("/en/blog");
    }
    notFound();
  }

  const page = { locale, path: `/blog/${encodeURIComponent(slug)}`, title: post.title };
  return (
    <>
      <ArticleJsonLd {...page} description={post.excerpt} image={post.coverImage?.asset?.url} publishedAt={post.publishedAt} author={post.author?.name} />
      <BreadcrumbJsonLd {...page} section={{ path: "/blog", title: "Blog" }} />
      <BlogPostContent post={post} locale={locale} />
    </>
  );
}
