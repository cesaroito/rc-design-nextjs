import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/lib/sanity/fetch";
import { client } from "@/lib/sanity/client";
import { allProductsQuery } from "@/lib/sanity/queries";
import { resolveCatalog, type CatalogProduct } from "./products";

export const getCatalog = cache(async () => {
  const previewDrafts = process.env.NODE_ENV === "development"
    && process.env.RINO_HOMOLOGACAO === "1"
    && process.env.RINO_PREVIEW_DRAFTS === "1";

  if (previewDrafts) {
    const token = process.env.SANITY_API_TOKEN?.trim();
    if (!token) throw new Error("A prévia local do catálogo precisa de SANITY_API_TOKEN no servidor.");
    const previewClient = client.withConfig({ token, useCdn: false, perspective: "drafts" });
    return resolveCatalog(await previewClient.fetch<CatalogProduct[]>(
      allProductsQuery, {}, { cache: "no-store" },
    ));
  }

  return resolveCatalog(await sanityFetch<CatalogProduct[]>({
    query: allProductsQuery, tags: ["products"],
  }));
});
