import "server-only";
import { client } from "./client";
import type { QueryParams } from "next-sanity";

export async function sanityFetch<T>({
  query,
  params = {},
  tags,
  previewDrafts = false,
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
  previewDrafts?: boolean;
}): Promise<T> {
  if (previewDrafts && process.env.NODE_ENV === "development" && process.env.RINO_HOMOLOGACAO === "1" && process.env.RINO_PREVIEW_DRAFTS === "1") {
    const token = process.env.SANITY_API_TOKEN?.trim();
    if (!token) throw new Error("A prévia local precisa de SANITY_API_TOKEN no servidor.");
    return client.withConfig({ token, useCdn: false, perspective: "drafts" }).fetch<T>(query, params, { cache: "no-store" });
  }
  return client.fetch<T>(query, params, {
    next: {
      tags: [...new Set(["sanity", ...(tags ?? [])])],
    },
  });
}
