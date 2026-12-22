export interface SanityImage {
  asset?: { url?: string };
  alt?: string;
  caption?: string;
}

interface CoverSource {
  heroImage?: SanityImage;
  screenshots?: SanityImage[];
}

// Posição, na galeria do Sanity, da tela que melhor representa cada projeto.
const coverIndex: Record<string, number> = {
  deolhoemvoce: 3,
  "moon-tracking": 1,
  cuidodevoce: 4,
  arcadepulse: 1,
  "block-surge": 3,
};

// Telas que mostram dados de exemplo. O aviso aparece junto da imagem.
const simulatedCovers = ["moon-tracking", "cuidodevoce"];

// Sem uma tela escolhida, usa a imagem principal do projeto.
export function coverOf(slug: string, { heroImage, screenshots }: CoverSource) {
  const image = screenshots?.[coverIndex[slug]] ?? heroImage;
  if (!image?.asset?.url) return undefined;
  return { url: image.asset.url, alt: image.alt ?? "", simulated: simulatedCovers.includes(slug) };
}

const featuredOrder = Object.keys(coverIndex);

// Mantém a mesma ordem da home; os demais projetos seguem a ordem do Sanity.
export function byFeaturedOrder<T extends { slug: { current: string } }>(projects: T[]) {
  const rank = ({ slug }: T) => (featuredOrder.indexOf(slug.current) + 1 || featuredOrder.length + 1);
  return [...projects].sort((a, b) => rank(a) - rank(b));
}
