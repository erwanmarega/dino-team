// Server-side <head> rendering: per-route meta tags and JSON-LD, for crawlers that do not run JS.
import { OG_IMAGE, SITE_ORIGIN } from './src/config/seo.js'
import { site } from './src/config/site.js'
import { questions } from './src/data/faq.js'
import { fiches } from './src/data/offers.js'

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c])

// `<` is escaped so no value can close the script element.
export const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

function localBusiness() {
  const { socials } = site
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'DinoTeam',
    founder: { '@type': 'Person', name: `${site.coachFirstName} ${site.coachLastName}` },
    url: `${SITE_ORIGIN}/`,
    image: OG_IMAGE,
    // French national format (0X ...) to international
    telephone: site.phone.replace(/\s+/g, '').replace(/^0/, '+33'),
    email: site.email,
    areaServed: fiches[0].zone.map(({ name }) => ({ '@type': 'AdministrativeArea', name })),
    sameAs: Object.values(socials).filter(Boolean),
  }
}

function faqPage() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a.flat().join('\n') },
    })),
  }
}

// Tags of index.html that are replaced by the route's own values.
const REPLACED = [
  /[ \t]*<meta\s+(?:name|property)="(?:description|robots|og:title|og:description|og:url)"[^>]*>\n?/g,
  /[ \t]*<link\s+rel="canonical"[^>]*>\n?/g,
  /[ \t]*<title>[\s\S]*?<\/title>\n?/g,
]

// `page` is an entry of routeSeo() or notFoundSeo (which has no path).
export function renderHtml(template, page) {
  const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('name', 'description', page.description),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('name', 'robots', page.noindex ? 'noindex' : 'index, follow'),
  ]
  if (page.path) {
    const url = SITE_ORIGIN + page.path
    tags.push(`<link rel="canonical" href="${escapeHtml(url)}" />`, meta('property', 'og:url', url))
    tags.push(jsonLd(localBusiness()))
    if (page.path === '/faq') tags.push(jsonLd(faqPage()))
  }
  if (!template.includes('</head>')) return template
  const stripped = REPLACED.reduce((html, pattern) => html.replace(pattern, ''), template)
  return stripped.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`)
}
