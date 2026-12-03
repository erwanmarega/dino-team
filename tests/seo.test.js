import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import fs from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { createServer } from '../server.js'
import { escapeHtml, jsonLd } from '../seo-html.js'
import { routeSeo, SITE_ORIGIN } from '../src/config/seo.js'
import { shopOpen } from '../src/config/site.js'
import { questions } from '../src/data/faq.js'

const read = (file) => fs.readFile(new URL(`../${file}`, import.meta.url), 'utf8')
const pages = Object.values(routeSeo(shopOpen))

let distDir
let server
let port

function send(rawPath, { method = 'GET', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: rawPath, headers, agent: false })
    req.on('response', (res) => {
      const parts = []
      res.on('data', (c) => parts.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts) }))
    })
    req.on('error', reject)
    req.end()
  })
}

const html = async (rawPath) => (await send(rawPath)).body.toString('utf8')
const structuredData = (page) =>
  [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
const count = (page, needle) => page.split(needle).length - 1

beforeAll(async () => {
  distDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dino-seo-'))
  await fs.writeFile(path.join(distDir, 'index.html'), await read('index.html'))
  server = createServer({ distDir })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  port = server.address().port
})

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
  await fs.rm(distDir, { recursive: true, force: true })
})

describe('sitemap and robots', () => {
  it('lists exactly the indexable routes', async () => {
    const locs = [...(await read('public/sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(locs).toEqual(pages.filter((p) => !p.noindex).map((p) => SITE_ORIGIN + p.path))
  })

  it('is referenced by robots.txt', async () => {
    expect(await read('public/robots.txt')).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
  })
})

describe('index.html defaults', () => {
  it('match the home page meta', async () => {
    const template = await read('index.html')
    const { title, description } = routeSeo(shopOpen).coaching
    expect(template).toContain(`<title>${title}</title>`)
    expect(count(template, `content="${description}"`)).toBe(2)
  })
})

describe('server-side meta', () => {
  for (const page of pages) {
    it(`injects the tags of ${page.path} exactly once`, async () => {
      const res = await send(page.path)
      const body = res.body.toString('utf8')
      expect(res.status).toBe(200)
      expect(body).toContain(`<title>${escapeHtml(page.title)}</title>`)
      expect(body).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${page.path}" />`)
      expect(body).toContain(`property="og:url" content="${SITE_ORIGIN}${page.path}"`)
      expect(body).toContain(`name="robots" content="${page.noindex ? 'noindex' : 'index, follow'}"`)
      for (const tag of ['<title>', 'name="description"', 'property="og:title"', 'property="og:description"']) {
        expect(count(body, tag)).toBe(1)
      }
      expect(body).toContain(`property="og:image" content="${SITE_ORIGIN}/og-image.jpg"`)
    })
  }

  it('marks unknown URLs and missing files as 404 noindex, without canonical', async () => {
    for (const url of ['/nope', '/nope/', '/missing.png', '/assets/missing.js', '//faq']) {
      const res = await send(url)
      expect(res.status).toBe(404)
      expect(res.headers.etag).toBeUndefined()
      expect(res.body.toString('utf8')).toContain('name="robots" content="noindex"')
      expect(res.body.toString('utf8')).not.toContain('rel="canonical"')
    }
  })

  it('has a distinct ETag and compressed body per route, with 304 and HEAD', async () => {
    const headers = { 'accept-encoding': 'br' }
    const home = await send('/', { headers })
    const faq = await send('/faq', { headers })
    expect(home.headers.etag).not.toBe(faq.headers.etag)
    expect(zlib.brotliDecompressSync(faq.body).toString('utf8')).toBe(await html('/faq'))
    expect(zlib.brotliDecompressSync(home.body).toString('utf8')).toBe(await html('/'))

    const cached = await send('/faq', { headers: { 'if-none-match': faq.headers.etag } })
    expect(cached.status).toBe(304)
    const other = await send('/faq', { headers: { 'if-none-match': home.headers.etag } })
    expect(other.status).toBe(200)

    const head = await send('/faq', { method: 'HEAD', headers })
    expect(head.status).toBe(200)
    expect(head.headers['content-length']).toBe(String(faq.body.length))
    expect(head.body.length).toBe(0)
  })
})

describe('structured data', () => {
  it('describes the business', async () => {
    const [business, ...rest] = structuredData(await html('/'))
    expect(rest).toEqual([])
    expect(business['@type']).toBe('LocalBusiness')
    expect(business.telephone).toBe('+33770808608')
    expect(business.areaServed.map((a) => a.name)).toEqual(['Seine-et-Marne', 'Hauts-de-Seine', 'Val-de-Marne'])
    expect(business.sameAs.every(Boolean)).toBe(true)
  })

  it('adds the FAQ on /faq', async () => {
    const data = structuredData(await html('/faq'))
    const faq = data.find((d) => d['@type'] === 'FAQPage')
    expect(faq.mainEntity.map((e) => e.name)).toEqual(questions.map((e) => e.q))
  })

  it('escapes values', () => {
    expect(jsonLd({ a: '</script>' })).not.toContain('</script><')
    expect(jsonLd({ a: '</script>' })).toContain('\\u003c/script>')
    expect(escapeHtml(`"<&'>`)).toBe('&quot;&lt;&amp;&#39;&gt;')
  })
})

describe('redirects', () => {
  const www = (url, host = 'www.dinoteam.fr') => send(url, { headers: { host } })

  it('sends www to the apex, keeping path and query', async () => {
    for (const host of ['www.dinoteam.fr', 'WWW.DinoTeam.fr:443', 'www.dinoteam.fr.']) {
      const res = await www('/faq?a=1&b=2', host)
      expect(res.status).toBe(301)
      expect(res.headers.location).toBe(`${SITE_ORIGIN}/faq?a=1&b=2`)
    }
  })

  it('cannot be turned into an open redirect', async () => {
    for (const url of ['//evil.com/x', '/\\evil.com/x', '///evil.com/x']) {
      expect((await www(url)).headers.location).toBe(`${SITE_ORIGIN}/evil.com/x`)
    }
    expect((await www('http://evil.com/x')).headers.location).toBe(`${SITE_ORIGIN}/`)
  })

  it('leaves other hosts alone', async () => {
    for (const host of ['dinoteam.fr', 'app.up.railway.app', 'healthcheck.railway.app', 'localhost', 'www.evil.com']) {
      expect((await www('/', host)).status).toBe(200)
    }
  })

  it('canonicalises index.html, trailing slashes and capitals', async () => {
    const cases = {
      '/index.html': '/',
      '/INDEX.html?a=1': '/?a=1',
      '/faq/': '/faq',
      '/FAQ?a=1': '/faq?a=1',
      '//': '/',
    }
    for (const [from, to] of Object.entries(cases)) {
      const res = await send(from)
      expect(res.status).toBe(301)
      expect(res.headers.location).toBe(to)
    }
  })
})

describe('edge cases', () => {
  it('keeps the closed shop out of search engines', () => {
    expect(routeSeo(false).boutique.noindex).toBe(true)
    expect(routeSeo(true).boutique.noindex).toBeUndefined()
  })

  it('serves a gzip body of the injected page', async () => {
    const res = await send('/faq', { headers: { 'accept-encoding': 'gzip' } })
    expect(res.headers['content-encoding']).toBe('gzip')
    expect(zlib.gunzipSync(res.body).toString('utf8')).toBe(await html('/faq'))
  })

  it('redirects a percent-encoded index.html', async () => {
    const res = await send('/index%2ehtml')
    expect(res.status).toBe(301)
    expect(res.headers.location).toBe('/')
  })

  it('answers HEAD on an unknown URL with 404 and no body', async () => {
    const res = await send('/nope', { method: 'HEAD' })
    expect(res.status).toBe(404)
    expect(res.body.length).toBe(0)
  })

  // Vitest resolves imports that plain Node rejects (e.g. missing extensions).
  it('can be imported by Node without Vite', () => {
    const url = new URL('../server.js', import.meta.url).href
    expect(() =>
      execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(url)})`]),
    ).not.toThrow()
  })
})
