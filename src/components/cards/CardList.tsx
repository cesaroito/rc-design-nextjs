"use client";

import { useState } from "react";
import { filterChip } from "@/components/ui/styles";
import { ContentCard, type CardData } from "./ContentCard";

// Textos já no idioma da página, para não enviar o dicionário ao navegador.
export interface CardListLabels {
  all: string;
  filter: string;
  link: string;
  one: string;
  many: string;
  tags: Record<string, string>;
}

export function CardList({ items, labels }: { items: CardData[]; labels: CardListLabels }) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const tags = [...new Set(items.flatMap((item) => item.tags))];
  const visible = activeTag ? items.filter((item) => item.tags.includes(activeTag)) : items;

  return (
    <div className="container-rc py-12 md:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={activeTag === null} onClick={() => setActiveTag(null)} className={filterChip(activeTag === null)}>
            {labels.all}
          </button>
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={activeTag === tag} onClick={() => setActiveTag(tag)} className={filterChip(activeTag === tag)}>
              {labels.tags[tag] ?? tag}
            </button>
          ))}
        </div>
        <p role="status" className="font-mono text-sm text-(--ink-75)">{visible.length} {visible.length === 1 ? labels.one : labels.many}</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2">
        {visible.map((item, index) => {
          // Um cartão largo abre a lista; o último também é largo quando sobraria um espaço vazio.
          const featured = index === 0 || (visible.length % 2 === 0 && index === visible.length - 1);
          return (
            <li key={item.slug} className={featured ? "md:col-span-2" : ""}>
              <ContentCard item={item} linkLabel={labels.link} featured={featured} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
