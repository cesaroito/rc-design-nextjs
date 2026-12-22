import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { linkCard } from "@/components/ui/styles";

export interface CardData {
  slug: string;
  href: string;
  title: string;
  text: string;
  cover?: { url: string; alt: string };
  tags: string[];
  notes: string[];
}

export interface ContentCardProps {
  item: CardData;
  linkLabel: string;
  heading?: "h2" | "h3";
  featured?: boolean;
}

// A capa tem o mesmo nome de transição na página de destino, e o navegador anima de uma para a outra.
export function ContentCard({ item: { slug, href, title, text, cover, notes }, linkLabel, heading: Heading = "h2", featured = false }: ContentCardProps) {
  return (
    <Link href={href} className={`${linkCard} ${featured ? "lg:grid lg:grid-cols-[1.7fr_1fr] lg:items-center" : "h-full"}`}>
      {cover && (
        <ViewTransition name={`cover-${slug}`} share="morph" default="none">
          <div className="relative aspect-video overflow-hidden bg-(--surface-alt)">
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes={featured ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
        </ViewTransition>
      )}
      <div className="p-6 md:p-8">
        <Heading className="mb-3 text-2xl font-semibold text-balance text-(--ink)">{title}</Heading>
        <p className="leading-relaxed text-(--ink-80)">{text}</p>
        {notes.map((note) => <p key={note} className="mt-3 text-sm text-(--ink-75)">{note}</p>)}
        <p className="mt-5 inline-flex items-center gap-2 font-semibold text-(--accent)">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}
