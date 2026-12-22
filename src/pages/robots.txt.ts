// robots.txt: mientras el sitio sea una propuesta (tienda.publicar = false), las páginas llevan «noindex».
// Aquí se permite rastrear todo para que Google pueda leer ese «noindex» (también en /propuestas).
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', site)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
