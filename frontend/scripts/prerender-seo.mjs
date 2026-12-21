import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import blogPosts from '../src/data/blogData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const SITE_URL = 'https://tokenly.codes';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function replaceMetaBlock(template, { title, description, keywords, canonicalUrl, imageUrl, ogType = 'website', schema = null, date = null, author = 'Tokenly', tags = [] }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeKeywords = escapeHtml(keywords);
  const safeUrl = escapeHtml(canonicalUrl);
  const safeImage = escapeHtml(imageUrl);

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${safeDescription}" />`);
  html = html.replace(/<meta\s+name="keywords"[\s\S]*?\/>/i, `<meta name="keywords" content="${safeKeywords}" />`);
  html = html.replace(/<meta\s+name="author"[\s\S]*?\/>/i, `<meta name="author" content="${escapeHtml(author)}" />`);
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/>/i, `<link rel="canonical" href="${safeUrl}" />`);

  html = html.replace(/<meta\s+property="og:type"[\s\S]*?\/>/i, `<meta property="og:type" content="${ogType}" />`);
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, `<meta property="og:title" content="${safeTitle}" />`);
  html = html.replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, `<meta property="og:description" content="${safeDescription}" />`);
  html = html.replace(/<meta\s+property="og:url"[\s\S]*?\/>/i, `<meta property="og:url" content="${safeUrl}" />`);
  html = html.replace(/<meta\s+property="og:image"[\s\S]*?\/>/i, `<meta property="og:image" content="${safeImage}" />`);

  html = html.replace(/<meta\s+name="twitter:title"[\s\S]*?\/>/i, `<meta name="twitter:title" content="${safeTitle}" />`);
  html = html.replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/i, `<meta name="twitter:description" content="${safeDescription}" />`);
  html = html.replace(/<meta\s+name="twitter:image"[\s\S]*?\/>/i, `<meta name="twitter:image" content="${safeImage}" />`);

  const extraTags = [];
  if (ogType === 'article' && date) {
    extraTags.push(`<meta property="article:published_time" content="${escapeHtml(date)}" />`);
  }
  if (ogType === 'article' && author) {
    extraTags.push(`<meta property="article:author" content="${escapeHtml(author)}" />`);
  }
  for (const tag of tags) {
    extraTags.push(`<meta property="article:tag" content="${escapeHtml(tag)}" />`);
  }
  if (schema) {
    extraTags.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }

  if (extraTags.length > 0) {
    html = html.replace('</head>', `  ${extraTags.join('\n  ')}\n</head>`);
  }

  return html;
}

async function writeRouteHtml(routePath, html) {
  const cleanRoute = routePath.replace(/^\/+/, '');
  const outDir = path.join(DIST_DIR, cleanRoute);
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = await fs.readFile(templatePath, 'utf8');

  const staticRoutes = [
    {
      path: 'blog',
      title: 'Blog – Developer Guides on JWT, OAuth, PASETO & Open Source Auth | Tokenly',
      description:
        'Read in-depth engineering guides on free open source authentication, JWT, PASETO, OAuth 2.0, magic links, Email OTP, and multi-tenant auth architecture.',
      keywords:
        'auth blog, open source auth, free auth platform, jwt guide, paseto vs jwt, oauth2 tutorial, multi-tenant authentication',
      imageUrl: DEFAULT_OG_IMAGE,
      schema: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Tokenly Blog',
        url: `${SITE_URL}/blog`,
        publisher: {
          '@type': 'Organization',
          name: 'Tokenly',
          url: SITE_URL,
          logo: `${SITE_URL}/favicon.png`,
        },
      },
    },
    {
      path: 'docs',
      title: 'Documentation – REST API, Auth Modes & Self-Hosting Guide | Tokenly',
      description:
        'Official Tokenly documentation: configure JWT, PASETO, Redis Sessions, OAuth 2.0, Magic Links, Email OTP, API Keys, and self-host in minutes.',
      keywords:
        'tokenly docs, authentication api documentation, self-hosted auth docs, jwt rest api, paseto documentation',
      imageUrl: DEFAULT_OG_IMAGE,
    },
    {
      path: 'contact',
      title: 'Contact Tokenly – Support & Open Source Community',
      description:
        'Get in touch with the Tokenly maintainers for open source contributions, self-hosting questions, or enterprise support.',
      keywords: 'contact tokenly, open source auth support',
      imageUrl: DEFAULT_OG_IMAGE,
    },
  ];

  for (const route of staticRoutes) {
    const html = replaceMetaBlock(template, {
      ...route,
      canonicalUrl: `${SITE_URL}/${route.path}`,
      ogType: 'website',
    });
    await writeRouteHtml(route.path, html);
  }

  for (const post of blogPosts) {
    const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
    const imageUrl = post.coverImage ? `${SITE_URL}${post.coverImage}` : DEFAULT_OG_IMAGE;
    const authorName = post.author?.name || 'Tokenly';

    const schema = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        image: [imageUrl],
        datePublished: post.date,
        dateModified: post.date,
        url: canonicalUrl,
        author: { '@type': 'Person', name: authorName },
        publisher: {
          '@type': 'Organization',
          name: 'Tokenly',
          url: SITE_URL,
          logo: `${SITE_URL}/favicon.png`,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        keywords: (post.tags || []).join(', '),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      },
    ];

    const html = replaceMetaBlock(template, {
      title: `${post.title} | Tokenly`,
      description: post.description,
      keywords: (post.tags || []).join(', '),
      canonicalUrl,
      imageUrl,
      ogType: 'article',
      schema,
      date: post.date,
      author: authorName,
      tags: post.tags || [],
    });

    await writeRouteHtml(`blog/${post.slug}`, html);
  }

  console.log(`[prerender-seo] Generated static SEO HTML for ${staticRoutes.length} core pages and ${blogPosts.length} blog posts.`);
}

main().catch((err) => {
  console.error('[prerender-seo] Failed:', err);
  process.exit(1);
});

