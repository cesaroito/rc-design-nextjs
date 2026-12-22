import type { CardData } from "@/components/cards/ContentCard";
import { coverOf, type SanityImage } from "@/lib/catalog/covers";
import { localizedPath, type Locale } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";

export interface CardSource {
  title: string;
  slug: { current: string };
  tagline: string;
  client?: string;
  tags?: string[];
  heroImage?: SanityImage;
  screenshots?: SanityImage[];
}

const clientNotes: Record<string, Record<Locale, string>> = {
  "moon-tracking": {
    pt: "Clientes: cidades de Bertioga e Santa Bárbara d'Oeste.",
    en: "Clients: the cities of Bertioga and Santa Bárbara d'Oeste, Brazil.",
  },
};
const simulatedNote = { pt: "Tela de demonstração, com dados de exemplo.", en: "Demo screen with sample data." };

export const projectCardLabel = { pt: "Ver o projeto", en: "View project" };

export function toProjectCard(project: CardSource, locale: Locale): CardData {
  const slug = project.slug.current;
  const cover = coverOf(slug, project);
  const clientNote = clientNotes[slug]?.[locale];
  return {
    slug,
    href: localizedPath(`/projetos/${slug}`, locale),
    // O título do Sanity vem no formato "Nome: descrição"; no cartão basta o nome.
    title: translate(project.title, locale).split(":")[0],
    text: translate(project.tagline, locale),
    cover: cover && { url: cover.url, alt: translate(cover.alt, locale) },
    tags: project.tags ?? [],
    notes: [clientNote, cover?.simulated ? simulatedNote[locale] : undefined].filter((note) => note !== undefined),
  };
}
