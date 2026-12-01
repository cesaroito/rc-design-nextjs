import { commercialDescription, pageMetadata } from "@/lib/page-metadata";
import { HeroSection } from "@/components/sections/HeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { HowWeStartSection } from "@/components/sections/HowWeStartSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { CTASection } from "@/components/sections/CTASection";
import { sanityFetch } from "@/lib/sanity/fetch";
import { projectBySlugQuery, siteSettingsQuery } from "@/lib/sanity/queries";
import { getCatalog } from "@/lib/catalog/fetch";

export const metadata = pageMetadata({
  title: "Software sob medida, dados e automação para empresas",
  description: commercialDescription,
  path: "/",
});

interface SanityProject {
  _id: string;
  title: string;
  slug: { current: string };
  client?: string;
  tagline: string;
  brandColor?: string;
  tags?: string[];
  heroImage?: {
    asset: { url: string };
    alt?: string;
  };
}

export default async function HomePage() {
  const [project, products, settings] = await Promise.all([
    sanityFetch<SanityProject | null>({
      query: projectBySlugQuery,
      params: { slug: "deolhoemvoce" },
      tags: ["projects"],
      previewDrafts: true,
    }),
    getCatalog(),
    sanityFetch<{ contact?: { email?: string; whatsapp?: string; whatsappMessage?: string } } | null>({
      query: siteSettingsQuery,
      tags: ["settings"],
    }),
  ]);

  return (
    <>
      <HeroSection project={project ?? undefined} />
      <ServicesSection />
      <HowWeStartSection />
      <ProductsSection products={products} />
      <CTASection contact={settings?.contact} />
    </>
  );
}
