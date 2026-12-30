import type { Env } from '../server/core';

export const onRequest: PagesFunction<Env> = async context => {
  const origin = new URL(context.request.url).origin;
  const urls = ['/', '/products'];
  try {
    const products = await context.env.DB.prepare('SELECT slug FROM products').all<{ slug: string }>();
    for (const row of products.results ?? []) urls.push(`/product/${row.slug}`);
    const pages = await context.env.DB.prepare('SELECT slug FROM pages WHERE is_published = 1').all<{ slug: string }>();
    for (const row of pages.results ?? []) urls.push(`/page/${row.slug}`);
  } catch { /* Serve the static URLs if the database is unavailable. */ }
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${origin}${u}</loc></url>`).join('')}</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } });
};
