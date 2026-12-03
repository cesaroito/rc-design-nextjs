import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  const configuredSecret = process.env.SANITY_REVALIDATE_SECRET;

  if (!configuredSecret || !secret || secret !== configuredSecret) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  if (
    !body || typeof body !== "object" || Array.isArray(body) ||
    ("_type" in body && typeof body._type !== "string")
  ) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  try {
    const documentType = "_type" in body ? body._type as string : undefined;

    const tagMap: Record<string, string[]> = {
      project: ["sanity", "projects"],
      service: ["sanity", "services"],
      product: ["sanity", "products"],
      post: ["sanity", "posts"],
      teamMember: ["sanity", "team"],
      testimonial: ["sanity", "testimonials"],
      siteSettings: ["sanity", "settings"],
    };

    const tags = documentType
      ? (tagMap[documentType] ?? ["sanity"])
      : ["sanity"];

    // Next.js 16 — segundo argumento obrigatório
    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }

    if (!documentType || documentType === "post") {
      revalidatePath("/blog");
      revalidatePath("/en/blog");
      revalidatePath("/blog-sitemap.xml");
      revalidatePath("/(en)/en/blog/[slug]", "page");
      revalidatePath("/(pt)/(site)/blog/[slug]", "page");
    }

    return NextResponse.json({
      revalidated: true,
      tags,
      documentType,
      now: Date.now(),
    });
  } catch (err) {
    console.error("[revalidate] Error:", err);
    return NextResponse.json(
      { message: "Error revalidating" },
      { status: 500 },
    );
  }
}
