import { groq } from "next-sanity";

// ── Fragmentos reutilizáveis ──────────────────────────────
const img = groq`
  asset->{ url, metadata { dimensions, lqip } },
  alt, caption, hotspot, crop
`;

const seo = groq`
  seo {
    metaTitle,
    metaDescription,
    noIndex,
    ogImage { asset->{ url } }
  }
`;

// ── Site Settings ─────────────────────────────────────────
export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0]{
    siteTitle,
    siteDescription,
    siteUrl,
    ogImage { ${img} },
    logo { ${img} },
    logoDark { ${img} },
    contact,
    social,
    gtmId,
    maintenanceMode
  }
`;

// ── Projects ──────────────────────────────────────────────
export const allProjectsQuery = groq`
  *[_type == "project"] | order(featured desc, publishedAt desc){
    _id, title, slug, client, tagline, featured,
    publishedAt, brandColor, tags, techStack, liveUrl, appStoreUrl, googlePlayUrl,
    heroImage { ${img} },
    services[]->{ _id, title, slug }
  }
`;

export const featuredProjectsQuery = groq`
  *[_type == "project" && featured == true]
  | order(publishedAt desc)[0...3]{
    _id, title, slug, client, tagline,
    brandColor, tags,
    heroImage { ${img} },
    services[]->{ _id, title, slug }
  }
`;

export const homeCasesQuery = groq`
  *[_type == "project" && slug.current in $slugs]{
    title, "slug": slug.current, tagline,
    screenshots[]{ alt, asset->{ url } }
  }
`;

export const projectBySlugQuery = groq`
  *[_type == "project" && slug.current == $slug][0]{
    _id, title, slug, client, tagline,
    brandColor, tags, techStack, liveUrl, appStoreUrl, googlePlayUrl,
    heroImage { ${img} },
    screenshots[]{ ${img} },
    challenge, solution, results, summary, solutionHeading, liveLinkLabel, contactLinkLabel,
    services[]->{ _id, title, slug, icon },
    testimonial->{
      quote, authorName, authorRole, company,
      authorPhoto { ${img} }
    },
    ${seo}
  }
`;

export const projectSlugsQuery = groq`
  *[_type == "project" && defined(slug.current)]{
    "slug": slug.current
  }
`;

export const projectSitemapQuery = groq`
  *[_type == "project" && defined(slug.current) && seo.noIndex != true]{
    "slug": slug.current,
    "updatedAt": _updatedAt
  }
`;

// ── Services ──────────────────────────────────────────────
export const allServicesQuery = groq`
  *[_type == "service"] | order(order asc){
    _id, title, slug, order, icon, tagline,
    description, benefits, techStack, faq,
    relatedProjects[]->{ _id, title, slug, heroImage { ${img} }, tags }
  }
`;

// ── Products ──────────────────────────────────────────────
export const allProductsQuery = groq`
  *[_type == "product"] | order(_createdAt asc){
    _id, title, slug, tagline, description, status, availability,
    targetAudience, features, liveUrl, liveLinkLabel, demoUrl, appStoreUrl, googlePlayUrl,
    heroImage { ${img} },
    screenshots[]{ _key, ${img} },
    ${seo}
  }
`;

// ── Blog Posts ────────────────────────────────────────────
const postFields = groq`
    _id, slug, publishedAt, categories,
    "englishAvailable": en.enabled == true && defined(en.title) && defined(en.excerpt) && count(en.body) > 0,
    "title": select($locale == "en" => en.title, title),
    "excerpt": select($locale == "en" => en.excerpt, excerpt),
    "coverImage": select($locale == "en" => coalesce(en.coverImage, coverImage), coverImage) { ${img} },
    author->{ name, role, bio, photo { ${img} }, linkedIn },
    "body": select($locale == "en" => en.body, body)[]{ ..., _type == "image" => { ${img} } },
    "seo": select($locale == "en" => en.seo, seo) { metaTitle, metaDescription, noIndex, ogImage { asset->{ url } } },
    "relatedPosts": relatedPosts[]->[_type == "post" && ($locale != "en" || en.enabled == true)]{
      _id, slug, "title": select($locale == "en" => en.title, title),
      "excerpt": select($locale == "en" => en.excerpt, excerpt)
    }
`;
const translatedPostFilter = groq`($locale != "en" || (en.enabled == true && defined(en.title) && defined(en.excerpt) && count(en.body) > 0))`;
export const allPostsQuery = groq`
  *[_type == "post" && ${translatedPostFilter}] | order(publishedAt desc){ ${postFields} }
`;
export const postBySlugQuery = groq`
  *[_type == "post" && slug.current == $slug && ${translatedPostFilter}][0]{ ${postFields} }
`;
export const postSlugsQuery = groq`
  *[_type == "post" && defined(slug.current) && ${translatedPostFilter}]{ "slug": slug.current }
`;

// ── Team & Testimonials ───────────────────────────────────
export const activeTeamQuery = groq`
  *[_type == "teamMember" && isActive == true] | order(name asc){
    _id, name, role, bio, expertise, linkedIn, github,
    photo { ${img} }
  }
`;

export const featuredTestimonialsQuery = groq`
  *[_type == "testimonial" && featured == true][0...6]{
    _id, quote, authorName, authorRole, company,
    authorPhoto { ${img} },
    project->{ title, slug }
  }
`;
