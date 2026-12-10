import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://rodion.pro');
  const collections = await Promise.all([
    getCollection('blog-ru', ({ data }) => !data.draft),
    getCollection('blog-en', ({ data }) => !data.draft),
  ]);
  const entries = collections.flatMap((posts, index) => posts.map((post) => {
    const lang = index === 0 ? 'ru' : 'en';
    const location = new URL(`/${lang}/blog/${encodeURIComponent(post.slug)}`, origin).href;
    return `<url><loc>${escapeXml(location)}</loc></url>`;
  }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
