// Shared WordPress post lookup for the blog page and the URL guard.
// Plain JS. A short timeout and an in-memory cache keep a slow CMS from hanging the page.

const WORDPRESS_POSTS_API = "https://cms.swishtag.com/wp-json/wp/v2/posts";
const RANK_MATH_HEAD_API = "https://cms.swishtag.com/wp-json/rankmath/v1/getHead";
const TIMEOUT_MS = 4000;
const INDEX_TIMEOUT_MS = 8000;
const HIT_TTL_MS = 5 * 60 * 1000;
const MISS_TTL_MS = 60 * 1000;
const INDEX_TTL_MS = 5 * 60 * 1000;
const RANK_MATH_RETRY_MS = 5 * 60 * 1000;
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const statusCache = new Map();
const postCache = new Map();
const listingCache = new Map();
let postIndexCache = null;
let rankMathHeadDisabledUntil = 0;

function remember(store, key, value, ttl) {
  store.delete(key);
  store.set(key, { expires: Date.now() + ttl, value });
  while (store.size > 200) {
    const oldest = store.keys().next().value;
    store.delete(oldest);
  }
}

function read(store, key) {
  const hit = store.get(key);
  if (!hit) return null;
  if (hit.expires <= Date.now()) {
    store.delete(key);
    return null;
  }
  return hit.value;
}

function decodeEntities(value) {
  return String(value || "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function stripTags(value) {
  return decodeEntities(String(value || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function hasShortcodeNoise(value) {
  return /\b(?:vc_row|vc_column|vc_column_text|full_screen_row_position)\b/i.test(value || "");
}

export function trimDescription(value, maxLength = 155) {
  const text = stripTags(value);
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength + 1);
  const sentenceEnd = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (sentenceEnd >= 80) return slice.slice(0, sentenceEnd + 1).trim();
  const dotted = slice.lastIndexOf(".");
  if (dotted >= 80 && dotted <= maxLength) return slice.slice(0, dotted + 1).trim();
  return slice.slice(0, maxLength).replace(/\s+\S*$/, "").replace(/[,:;]+$/, "").trim();
}

function rankMathField(post, keys) {
  for (const key of keys) {
    const value = post?.[key] ?? post?.meta?.[key] ?? post?.rank_math?.[key] ?? post?.rankMath?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function parseHeadTags(headHtml) {
  const html = String(headHtml || "");
  const pick = (pattern) => {
    const match = html.match(pattern);
    return match ? decodeEntities(match[1]).trim() : "";
  };
  return {
    title: pick(/<title[^>]*>([\s\S]*?)<\/title>/i),
    description: pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i)
      || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i),
    canonical: pick(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i)
      || pick(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["'][^>]*>/i),
    ogTitle: pick(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["'][^>]*>/i)
      || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:title["'][^>]*>/i),
    ogDescription: pick(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["'][^>]*>/i)
      || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:description["'][^>]*>/i),
    ogImage: pick(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["'][^>]*>/i)
      || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:image["'][^>]*>/i),
    ogImageAlt: pick(/<meta[^>]+property=["']og:image:alt["'][^>]+content=["']([^"']*)["'][^>]*>/i)
      || pick(/<meta[^>]+content=["']([^"']*)["'][^>]+property=["']og:image:alt["'][^>]*>/i),
  };
}

function normalizeCanonical(value, publicSlug) {
  const fallback = `https://swishtag.com/${publicSlug}/`;
  if (!value) return fallback;
  try {
    const url = new URL(value, "https://swishtag.com/");
    const host = url.hostname.replace(/^www\./, "");
    if (host === "swishtag.com" || host === "cms.swishtag.com" || host.startsWith("dei.")) {
      const path = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
      return `https://swishtag.com${path === "//" ? "/" : path}`;
    }
  } catch {}
  return fallback;
}

function descriptionSource(post, seo = {}) {
  const rankMath = seo.description || rankMathField(post, ["rank_math_description", "rankMathDescription", "description"]);
  const yoast = post?.yoast_head_json?.description || post?.yoast_head_json?.og_description || "";
  const excerpt = stripTags(post?.excerpt?.rendered || "");
  if (rankMath && !hasShortcodeNoise(rankMath)) return stripTags(rankMath);
  if (yoast && !hasShortcodeNoise(yoast)) return stripTags(yoast);
  if (excerpt.length > 24 && !hasShortcodeNoise(excerpt)) return excerpt;
  return stripTags(post?.content?.rendered || "");
}

function normalizeMediaUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.hostname === "swishtag.com" || url.hostname === "www.swishtag.com" || url.hostname.startsWith("dei.")) {
      url.protocol = "https:";
      url.hostname = "cms.swishtag.com";
      return url.href;
    }
    return url.href;
  } catch {
    return value;
  }
}

function rewriteTag(tag) {
  let next = tag;
  const dataSrc = next.match(/\sdata-src=["']([^"']+)["']/i);
  const src = next.match(/\ssrc=["']([^"']*)["']/i);
  if (dataSrc && (!src || src[1].startsWith("data:"))) {
    const url = normalizeMediaUrl(dataSrc[1]);
    if (src) next = next.replace(src[0], ` src="${url}"`);
    else next = next.replace(/<img/i, `<img src="${url}"`);
  } else if (src && src[1]) {
    next = next.replace(src[0], ` src="${normalizeMediaUrl(src[1])}"`);
  }
  const srcset = next.match(/\ssrcset=["']([^"']+)["']/i);
  if (srcset) {
    const rewritten = srcset[1].split(",").map((part) => {
      const bits = part.trim().split(/\s+/);
      if (bits[0]) bits[0] = normalizeMediaUrl(bits[0]);
      return bits.join(" ");
    }).join(", ");
    next = next.replace(srcset[0], ` srcset="${rewritten}"`);
  }
  return next;
}

function sanitizeArticleHtml(html) {
  let output = String(html || "").replace(/<!--[\s\S]*?-->/g, " ");
  const shortcode = /\[(?:\/)?(?:vc_[\w-]+|mk_[\w-]+|et_pb_[\w-]+|fusion_[\w-]+|nectar_[\w-]+|caption|gallery|embed|audio|video|playlist|contact-form-7|gravityform|wp_caption)(?:[^\]]*)?\]/gi;
  for (let pass = 0; pass < 3; pass += 1) output = output.replace(shortcode, " ");
  output = output
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<div[^>]*id=["']ez-toc-container["'][\s\S]*?<\/div>/gi, "");
  output = output.replace(/<img\b[^>]*>/gi, rewriteTag);
  let section = 0;
  output = output.replace(/<h2\b([^>]*)>/gi, (full, attrs) => {
    section += 1;
    if (/\sid\s*=/.test(attrs)) return full;
    return `<h2${attrs} id="section-${section}">`;
  });
  return output;
}

function headingList(html) {
  const headings = [];
  const pattern = /<h2\b[^>]*\sid=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h2>/gi;
  let match = pattern.exec(html);
  while (match && headings.length < 8) {
    const text = stripTags(match[2]);
    if (text) headings.push({ id: match[1], text });
    match = pattern.exec(html);
  }
  return headings;
}

function categoryName(post) {
  const terms = post?._embedded?.["wp:term"] || [];
  const category = terms.flat().find((term) => term && term.taxonomy === "category" && term.slug !== "uncategorized");
  if (category?.name) return stripTags(category.name);
  return "Insights";
}

function formatDate(value) {
  const date = new Date(value || "");
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date);
}

function readTime(post) {
  const words = stripTags(post?.content?.rendered || "").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

function featuredMedia(post) {
  return post?._embedded?.["wp:featuredmedia"]?.[0] || null;
}

function featuredImage(post) {
  const media = featuredMedia(post);
  const sizes = media?.media_details?.sizes || {};
  return normalizeMediaUrl(sizes.large?.source_url || sizes.medium_large?.source_url || sizes.full?.source_url || media?.source_url || "");
}

function featuredImageAlt(post, fallback = "") {
  const media = featuredMedia(post);
  return stripTags(media?.alt_text || media?.title?.rendered || fallback);
}

async function fetchJson(url, timeout = TIMEOUT_MS) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!response.ok) {
    const error = new Error(`WordPress returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function fetchRankMathHead(slug) {
  if (Date.now() < rankMathHeadDisabledUntil) return null;
  const candidates = [
    `https://cms.swishtag.com/${slug}/`,
    `https://swishtag.com/${slug}/`,
  ];
  for (const pageUrl of candidates) {
    try {
      const url = new URL(RANK_MATH_HEAD_API);
      url.searchParams.set("url", pageUrl);
      const payload = await fetchJson(url);
      const head = payload?.head || payload?.data?.head || "";
      if (payload?.success === false || !head) continue;
      return parseHeadTags(head);
    } catch (error) {
      if (error?.status === 404) {
        rankMathHeadDisabledUntil = Date.now() + RANK_MATH_RETRY_MS;
        return null;
      }
    }
  }
  return null;
}

async function fetchPostRecord(slug, fields) {
  const url = new URL(WORDPRESS_POSTS_API);
  url.searchParams.set("slug", slug);
  url.searchParams.set("per_page", "1");
  if (fields) url.searchParams.set("_fields", fields);
  else url.searchParams.set("_embed", "author,wp:featuredmedia,wp:term");
  const posts = await fetchJson(url);
  return Array.isArray(posts) && posts.length > 0 ? posts[0] : null;
}

function slugCandidates(slug) {
  const key = String(slug || "").trim().toLowerCase();
  if (!key || key.length > 200 || !SAFE_SLUG.test(key)) return [];
  const candidates = [key];
  if (key.endsWith("-2026")) candidates.push(key.replace(/-2026$/, ""));
  return candidates;
}

export async function blogSlugStatus(slug) {
  const candidates = slugCandidates(slug);
  if (!candidates.length) return 404;
  const key = candidates[0];
  const cached = read(statusCache, key);
  if (cached) return cached;
  try {
    for (const candidate of candidates) {
      const post = await fetchPostRecord(candidate, "id,slug");
      if (post) {
        remember(statusCache, key, 200, HIT_TTL_MS);
        return 200;
      }
    }
    remember(statusCache, key, 404, MISS_TTL_MS);
    return 404;
  } catch {
    return 503;
  }
}

function preparePost(post, publicSlug, seo = null) {
  const headline = stripTags(post?.title?.rendered);
  const source = descriptionSource(post, seo || {});
  const html = sanitizeArticleHtml(post?.content?.rendered || "");
  const authorName = stripTags(post?._embedded?.author?.[0]?.name || "");
  const seoTitle = stripTags(seo?.title || rankMathField(post, ["rank_math_title", "rankMathTitle"]));
  const imageAlt = stripTags(seo?.ogImageAlt || featuredImageAlt(post, headline));
  const canonical = normalizeCanonical(seo?.canonical || rankMathField(post, ["rank_math_canonical_url", "canonical"]), publicSlug);
  return {
    slug: publicSlug,
    headline,
    title: seoTitle || (headline ? `${headline} | Swishtag` : "Insight | Swishtag"),
    description: trimDescription(source, 155),
    dek: trimDescription(stripTags(post?.excerpt?.rendered || "") || source, 220),
    canonical,
    image: normalizeMediaUrl(seo?.ogImage) || featuredImage(post),
    imageAlt: imageAlt || headline,
    ogTitle: stripTags(seo?.ogTitle || seoTitle || headline),
    ogDescription: trimDescription(seo?.ogDescription || source, 155),
    html,
    headings: headingList(html),
    category: categoryName(post),
    dateLabel: formatDate(post?.date_gmt ? `${post.date_gmt}Z` : post?.date),
    readTime: readTime(post),
    dateGmt: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(post?.date_gmt || "") ? `${post.date_gmt}Z` : null,
    modifiedGmt: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(post?.modified_gmt || "") ? `${post.modified_gmt}Z` : null,
    authorName,
    rankMathAvailable: Boolean(seo?.title || seo?.description),
  };
}

function listingCard(post) {
  const headline = stripTags(post?.title?.rendered);
  const excerpt = trimDescription(descriptionSource(post), 185);
  return {
    slug: post.slug,
    href: `/${post.slug}/`,
    title: headline,
    excerpt,
    image: featuredImage(post),
    imageAlt: featuredImageAlt(post, headline),
    category: categoryName(post),
    dateLabel: formatDate(post?.date_gmt ? `${post.date_gmt}Z` : post?.date),
    dateLabelLong: formatDate(post?.date_gmt ? `${post.date_gmt}Z` : post?.date),
    readTime: readTime(post),
  };
}

export async function loadPublishedPostIndex() {
  if (postIndexCache && postIndexCache.expires > Date.now()) return postIndexCache.posts;
  const posts = [];
  let page = 1;
  let totalPages = 1;
  do {
    const url = new URL(WORDPRESS_POSTS_API);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));
    url.searchParams.set("status", "publish");
    url.searchParams.set("_fields", "slug,modified_gmt,date_gmt,status");
    const response = await fetch(url, { signal: AbortSignal.timeout(INDEX_TIMEOUT_MS) });
    if (!response.ok) throw new Error(`WordPress returned ${response.status}`);
    const batch = await response.json();
    totalPages = Number(response.headers.get("X-WP-TotalPages") || page);
    for (const post of Array.isArray(batch) ? batch : []) {
      if (!post?.slug || !SAFE_SLUG.test(post.slug)) continue;
      posts.push({
        slug: post.slug,
        dateGmt: post.date_gmt ? `${post.date_gmt}Z` : null,
        modifiedGmt: post.modified_gmt ? `${post.modified_gmt}Z` : null,
      });
    }
    page += 1;
  } while (page <= totalPages);
  postIndexCache = { expires: Date.now() + INDEX_TTL_MS, posts };
  return posts;
}

export async function loadBlogListing({ page = 1, perPage = 12 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const key = `${safePage}:${perPage}`;
  const cached = read(listingCache, key);
  if (cached) return cached;
  try {
    const url = new URL(WORDPRESS_POSTS_API);
    url.searchParams.set("per_page", String(perPage));
    url.searchParams.set("page", String(safePage));
    url.searchParams.set("orderby", "date");
    url.searchParams.set("order", "desc");
    url.searchParams.set("_embed", "author,wp:featuredmedia,wp:term");
    const response = await fetch(url, { signal: AbortSignal.timeout(INDEX_TIMEOUT_MS) });
    if (!response.ok) {
      if (response.status === 400 && safePage > 1) {
        const empty = { status: 200, posts: [], totalPages: safePage - 1, page: safePage };
        remember(listingCache, key, empty, MISS_TTL_MS);
        return empty;
      }
      throw new Error(`WordPress returned ${response.status}`);
    }
    const records = await response.json();
    const value = {
      status: 200,
      posts: (Array.isArray(records) ? records : []).map(listingCard),
      totalPages: Number(response.headers.get("X-WP-TotalPages") || safePage),
      page: safePage,
    };
    remember(listingCache, key, value, HIT_TTL_MS);
    return value;
  } catch {
    return { status: 503, posts: [], totalPages: 1, page: safePage };
  }
}

export async function loadBlogPost(slug) {
  const candidates = slugCandidates(slug);
  if (!candidates.length) return { status: 404, post: null };
  const key = candidates[0];
  const cached = read(postCache, key);
  if (cached) return cached;
  try {
    for (const candidate of candidates) {
      const record = await fetchPostRecord(candidate);
      if (record) {
        const seo = await fetchRankMathHead(candidate);
        const value = { status: 200, post: preparePost(record, key, seo) };
        remember(postCache, key, value, HIT_TTL_MS);
        remember(statusCache, key, 200, HIT_TTL_MS);
        return value;
      }
    }
    const missing = { status: 404, post: null };
    remember(postCache, key, missing, MISS_TTL_MS);
    remember(statusCache, key, 404, MISS_TTL_MS);
    return missing;
  } catch {
    return { status: 503, post: null };
  }
}
