import { ViewTransition, type ReactNode } from "react";
import { PortableText, type PortableTextBlock } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CircleCheck, Info, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react";
import { categoryLabelsFor } from "@/components/blog/categories";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { card, displayHeading, eyebrow, lead, linkCard, sectionHeading, textLink } from "@/components/ui/styles";
import { blogDate, readingLabel, readingMinutes } from "@/lib/blog";
import type { LocaleProps } from "@/lib/i18n/routes";
import { localizeView } from "@/lib/i18n/view";

interface Author {
  name: string;
  role?: string;
  bio?: string;
  linkedIn?: string;
  photo?: { asset: { url: string }; alt?: string };
}

interface RelatedPost {
  _id: string;
  title: string;
  slug: { current: string };
  excerpt: string;
  coverImage?: { asset: { url: string }; alt?: string };
}

interface Post {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt?: string;
  excerpt: string;
  categories?: string[];
  coverImage?: { asset: { url: string }; alt?: string };
  author?: Author;
  body?: unknown[];
  relatedPosts?: RelatedPost[];
}

interface BlogPostContentProps {
  post: Post;
}

const calloutIcons: Record<string, LucideIcon> = { info: Info, warning: TriangleAlert, tip: Lightbulb, success: CircleCheck };

// Componentes customizados do Portable Text
const portableTextComponents = {
  types: {
    image: ({
      value,
    }: {
      value: { asset?: { url?: string }; alt?: string; caption?: string };
    }) => {
      if (!value.asset?.url) return null;

      return (
        <figure className="my-8">
          <Image
            src={value.asset.url}
            alt={value.alt ?? ""}
            width={1600}
            height={900}
            sizes="(min-width: 1024px) 768px, 100vw"
            className="w-full h-auto rounded-xl border border-(--line)"
          />
          {value.caption && (
            <figcaption className="text-center text-sm text-(--ink-75) mt-2">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
    callout: ({ value }: { value: { type: string; text: string } }) => {
      const Icon = calloutIcons[value.type] ?? Info;
      return (
        <aside className={`my-8 flex items-start gap-4 p-5 ${card}`}>
          <Icon className="mt-1 size-5 shrink-0 text-(--accent)" aria-hidden="true" />
          <p className="leading-relaxed">{value.text}</p>
        </aside>
      );
    },
    codeBlock: ({
      value,
    }: {
      value: { language?: string; filename?: string; code: string };
    }) => (
      <div className="my-6 rounded-xl overflow-hidden border border-(--line)">
        {value.filename && (
          <div className="bg-[#012C40] px-4 py-2 flex items-center justify-between">
            <span className="text-xs text-white/75 font-mono">
              {value.filename}
            </span>
            {value.language && (
              <span className="text-xs text-[#87DEB3] font-mono">
                {value.language}
              </span>
            )}
          </div>
        )}
        <pre className="bg-[#012C40]/95 p-4 overflow-x-auto">
          <code className="text-sm text-white/90 font-mono">{value.code}</code>
        </pre>
      </div>
    ),
  },
  block: {
    h2: ({ children }: { children?: ReactNode }) => (
      <h2 className="font-semibold text-(--ink) text-2xl mt-10 mb-4">
        {children}
      </h2>
    ),
    h3: ({ children }: { children?: ReactNode }) => (
      <h3 className="font-semibold text-(--ink) text-xl mt-8 mb-3">
        {children}
      </h3>
    ),
    normal: ({ children }: { children?: ReactNode }) => (
      <p className="text-(--ink-80) text-lg leading-relaxed mb-5">
        {children}
      </p>
    ),
    blockquote: ({ children }: { children?: ReactNode }) => (
      <blockquote className="border-l-4 border-(--accent) pl-5 my-6 italic text-(--ink-80)">
        {children}
      </blockquote>
    ),
  },
  marks: {
    strong: ({ children }: { children?: ReactNode }) => (
      <strong className="font-semibold text-(--ink)">{children}</strong>
    ),
    em: ({ children }: { children?: ReactNode }) => (
      <em className="italic">{children}</em>
    ),
    link: ({
      value,
      children,
    }: {
      value?: { href?: string };
      children?: ReactNode;
    }) => {
      const href = value?.href;

      if (!href) return <>{children}</>;

      const isExternal =
        href.startsWith("http://") || href.startsWith("https://");

      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-(--accent) underline underline-offset-2 hover:text-(--ink) transition-colors"
        >
          {children}
        </a>
      );
    },
  },
  list: {
    bullet: ({ children }: { children?: ReactNode }) => (
      <ul className="list-disc list-inside space-y-2 mb-4 text-(--ink-80) text-lg">
        {children}
      </ul>
    ),
    number: ({ children }: { children?: ReactNode }) => (
      <ol className="list-decimal list-inside space-y-2 mb-4 text-(--ink-80) text-lg">
        {children}
      </ol>
    ),
  },
};

export function BlogPostContent({ post, locale = "pt" }: BlogPostContentProps & LocaleProps) {
  const { author, coverImage } = post;
  // O Sanity devolve null nos campos vazios.
  const categories = post.categories ?? [];
  const body = post.body ?? [];
  const relatedPosts = post.relatedPosts ?? [];
  const labels = categoryLabelsFor(locale);
  const minutes = readingMinutes(body);
  const details = [author?.role, post.publishedAt && blogDate(post.publishedAt, locale), minutes > 0 && readingLabel(minutes, locale)];

  return localizeView((
    <>
      <article className="container-rc py-10 md:py-14">
        <header className="mx-auto max-w-4xl">
          <Link href="/blog" className={`mb-8 ${textLink}`}><ArrowLeft className="size-4" aria-hidden="true" /> Voltar ao blog</Link>
          {categories.length > 0 && <p className={`mb-4 ${eyebrow}`}>{categories.map((category) => labels[category] ?? category).join(" · ")}</p>}
          <h1 className={`mb-6 ${displayHeading}`}>{post.title}</h1>
          <p className={lead}>{post.excerpt}</p>
          <div className="mt-8 flex items-center gap-4">
            {author?.photo?.asset?.url && (
              <Image src={author.photo.asset.url} alt={author.photo.alt ?? author.name} width={56} height={56} className="size-14 rounded-xl object-cover" />
            )}
            <div>
              {author && <p className="font-semibold">{author.name}</p>}
              <p className="text-sm text-(--ink-75)">{details.filter(Boolean).join(" · ")}</p>
            </div>
          </div>
        </header>

        {coverImage?.asset?.url && (
          <ViewTransition name={`cover-${post.slug.current}`} share="morph" default="none">
            <Image
              src={coverImage.asset.url}
              alt={coverImage.alt ?? post.title}
              width={1600}
              height={900}
              priority
              sizes="(min-width: 1280px) 1152px, 100vw"
              className="mt-12 h-auto w-full rounded-2xl border border-(--line)"
            />
          </ViewTransition>
        )}

        <div className="mx-auto max-w-3xl pt-12">
          {body.length > 0
            ? <PortableText value={body as PortableTextBlock[]} components={portableTextComponents} />
            : <p className="text-(--ink-75)">Conteúdo em breve.</p>}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="container-rc py-12 md:py-16" aria-labelledby="related-title">
          <h2 id="related-title" className={`mb-8 ${sectionHeading}`}>Artigos relacionados</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {relatedPosts.map((related) => (
              <Link key={related._id} href={`/blog/${related.slug.current}`} className={`p-6 md:p-8 ${linkCard}`}>
                <h3 className="mb-3 text-xl font-semibold">{related.title}</h3>
                <p className="leading-relaxed text-(--ink-80)">{related.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ClosingCta locale={locale} title="Gostou do conteúdo?" text="Fale com a gente sobre o seu projeto." button="Falar com a equipe" />
    </>
  ), locale);
}
