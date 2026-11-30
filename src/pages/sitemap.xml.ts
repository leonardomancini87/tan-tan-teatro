// Voci fisse in ../data/sitemap-base.xml; le edizioni del laboratorio si aggiungono da sole.
import base from '../data/sitemap-base.xml?raw';
import { getLabEditions } from '../lib/laboratorio';

export async function GET() {
  const urls = (await getLabEditions())
    .map(({ slug }) => `  <url>\n    <loc>https://www.tantanteatro.it/laboratorio/${slug}</loc>\n  </url>\n`)
    .join('');
  return new Response(base.replace('</urlset>', `${urls}</urlset>`), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
