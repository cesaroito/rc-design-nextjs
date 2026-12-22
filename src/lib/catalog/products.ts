import type { PortableTextBlock } from "@portabletext/react";

export interface CatalogProduct {
  _id: string;
  title: string;
  slug: { current: string };
  tagline: string;
  description?: PortableTextBlock[];
  status?: "ready" | "dev" | "beta" | null;
  availability?: string;
  targetAudience?: string[];
  features?: { title: string; description: string }[];
  liveUrl?: string;
  liveLinkLabel?: string;
  demoUrl?: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  heroImage?: { asset: { url: string }; alt?: string };
  screenshots?: { _key: string; asset?: { url?: string }; alt?: string; caption?: string }[];
}

const fallbackProducts: CatalogProduct[] = [
  {
    "_id": "fallback-arcadepulse",
    "title": "Arcade Pulse",
    "slug": {
      "current": "arcadepulse"
    },
    "tagline": "Jogos de navegador para eventos corporativos, feiras e ativações de marca.",
    "availability": "Catálogo web; eventos corporativos sob proposta.",
    "description": [
      {
        "_key": "description",
        "_type": "block",
        "style": "normal",
        "markDefs": [],
        "children": [
          {
            "_key": "text",
            "_type": "span",
            "marks": [],
            "text": "O Arcade Pulse é o estúdio de jogos da Rino Desenvolvimento. Para feiras, convenções e ações de marca, a proposta de evento assistido usa o Data Runner como jogo de referência e pode incluir preparação, ensaio técnico, suporte remoto e um resumo após a atividade. O público participa pelo navegador, no formato de acesso definido para o evento. Se a ação exigir competição, identidade visual personalizada ou integração com outros sistemas, esses itens são avaliados na proposta."
          }
        ]
      }
    ],
    "liveLinkLabel": "Solicitar proposta para meu evento",
    "liveUrl": "https://rcdesign.com.br/contato"
  },
  {
    "_id": "fallback-cuidodevoce",
    "title": "Cuido de Você",
    "slug": {
      "current": "cuidodevoce"
    },
    "tagline": "Atendimento municipal pelo WhatsApp, com acompanhamento em painel web.",
    "availability": "Demonstração; integrações e implantação sujeitas a validação.",
    "description": [
      {
        "_key": "description",
        "_type": "block",
        "style": "normal",
        "markDefs": [],
        "children": [
          {
            "_key": "text",
            "_type": "span",
            "marks": [],
            "text": "O Cuido de Você foi desenvolvido para prefeituras que precisam organizar solicitações e retornos ao cidadão. Na demonstração, o WhatsApp representa o canal de conversa e o painel web mostra à equipe municipal a situação de cada pedido. Um dos percursos apresentados é a oferta de uma vaga de consulta que voltou à agenda. O fluxo organiza os avisos e as confirmações; a equipe municipal define as regras e resolve exceções que exigem análise humana."
          }
        ]
      }
    ],
    "liveLinkLabel": "Conhecer o projeto",
    "liveUrl": "https://rcdesign.com.br/projetos/cuidodevoce"
  }
];

// Entradas publicadas prevalecem pelo slug, sem apagar os produtos legados.
export function resolveCatalog(published: readonly CatalogProduct[] | null | undefined): CatalogProduct[] {
  const items = new Map<string, CatalogProduct>();
  for (const product of published ?? []) {
    const slug = product.slug?.current?.trim();
    if (!slug || !product.title?.trim() || items.has(slug)) continue;
    items.set(slug, product);
  }
  for (const product of fallbackProducts) {
    if (!items.has(product.slug.current)) items.set(product.slug.current, product);
  }
  return [...items.values()];
}

export function productAnchor(slug: string) {
  return `produto-${slug}`;
}

// Verdadeiro só para endereços fora do site da Rino.
export function isExternalUrl(href: string) {
  return "target" in productLinkProps(href);
}

// Mantém os destinos do próprio site na mesma origem, inclusive na homologação.
export function productLinkProps(href: string) {
  if (href.startsWith("/") && !href.startsWith("//")) return { href };
  try {
    const url = new URL(href);
    if (url.protocol === "https:" && ["rcdesign.com.br", "www.rcdesign.com.br"].includes(url.hostname)) {
      return { href: `${url.pathname}${url.search}${url.hash}` };
    }
  } catch {
    // Preserva destinos não absolutos fornecidos pelo CMS.
  }
  return { href, target: "_blank", rel: "noopener noreferrer" };
}
