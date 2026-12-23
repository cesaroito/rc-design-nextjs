import { sanityFetch } from '@/lib/sanity/fetch';
export const dynamic = "force-dynamic";
const escapeXml = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
export async function GET() {
  const posts = await sanityFetch<{slug:string; updated:string; english:boolean; noIndex?:boolean; enNoIndex?:boolean}[]>({
    query: `*[_type == "post" && defined(slug.current)]{"slug":slug.current,"updated":_updatedAt,"english":en.enabled == true && defined(en.title) && defined(en.excerpt) && count(en.body)>0,"noIndex":seo.noIndex,"enNoIndex":en.seo.noIndex}`,
    tags: ['posts'],
  });
  const origin='https://rcdesign.com.br';
  const urls=(posts??[]).flatMap(post=>{
    const pt=origin+'/blog/'+encodeURIComponent(post.slug);
    const en=origin+'/en/blog/'+encodeURIComponent(post.slug);
    const languages=post.english&&!post.noIndex&&!post.enNoIndex?`<xhtml:link rel="alternate" hreflang="pt-BR" href="${escapeXml(pt)}"/><xhtml:link rel="alternate" hreflang="en" href="${escapeXml(en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(pt)}"/>`:'';
    return [!post.noIndex?pt:null,post.english&&!post.enNoIndex?en:null].filter((url):url is string=>!!url).map(url=>`<url><loc>${escapeXml(url)}</loc><lastmod>${escapeXml(post.updated)}</lastmod>${languages}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, s-maxage=60, stale-while-revalidate=60'}});
}
