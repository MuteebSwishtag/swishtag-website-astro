import { STATIC_SITEMAP_PATHS } from '../data/sitemap-urls.js';
import { loadPublishedPostIndex } from '../../integrations/blog-post-cache.mjs';

export const prerender = false;

const SITE = 'https://swishtag.com';
const STATIC_LASTMOD = '2026-12-22T00:00:00.000Z';
const NOINDEX_PREFIXES = ['/themes/', '/websites/', '/admin/', '/contact/thank-you/'];

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isoLastmod(value) {
  if (!value) return STATIC_LASTMOD;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return STATIC_LASTMOD;
  return date.toISOString();
}

function isIndexablePath(path) {
  if (!path || path === '/websites' || path === '/themes') return false;
  return !NOINDEX_PREFIXES.some((prefix) => path === prefix.slice(0, -1) || path.startsWith(prefix));
}

function urlEntry(loc, lastmod, priority) {
  return [
    '<url>',
    `<loc>${xmlEscape(loc)}</loc>`,
    `<lastmod>${xmlEscape(isoLastmod(lastmod))}</lastmod>`,
    priority ? `<priority>${priority}</priority>` : '',
    '</url>',
  ].filter(Boolean).join('');
}

export async function GET() {
  const urls = [];
  for (const entry of STATIC_SITEMAP_PATHS) {
    if (!isIndexablePath(entry.path)) continue;
    urls.push(urlEntry(`${SITE}${entry.path}`, STATIC_LASTMOD, entry.priority));
  }

  try {
    const posts = await loadPublishedPostIndex();
    for (const post of posts) {
      const path = `/${post.slug}/`;
      if (!isIndexablePath(path)) continue;
      urls.push(urlEntry(`${SITE}${path}`, post.modifiedGmt || post.dateGmt, '0.6'));
    }
  } catch {
    // Keep the static URL set if the CMS is unavailable.
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
