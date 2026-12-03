import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs/promises'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { createServer, SECURITY_HEADERS } from '../server.js'

const INDEX_HTML = '<!doctype html><html><body>INDEX PAGE</body></html>'
const NOT_FOUND_HTML = '<!doctype html><html><body>NOT FOUND PAGE</body></html>'
const BIG_JS = `console.log("${'a'.repeat(3000)}")\n`
const TINY_JS = 'console.log("tiny")\n'
const OUTSIDE = 'OUTSIDE SECRET'
const DOTFILE = 'DOTFILE SECRET'

let baseDir
let distDir
let noNotFoundDir
let server
let port
let bareServer
let barePort
const handler = vi.fn()

function listen(srv) {
  return new Promise((resolve) => {
    srv.listen(0, '127.0.0.1', () => resolve(srv.address().port))
  })
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Sends the raw path (no URL normalization) and never decompresses automatically.
function send(targetPort, { method = 'GET', path: rawPath = '/', headers = {}, chunks = null, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: targetPort, method, path: rawPath, headers, agent: false })
    let done = false
    req.on('response', (res) => {
      const parts = []
      res.on('data', (c) => parts.push(c))
      res.on('end', () => {
        done = true
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts) })
      })
      res.on('error', reject)
    })
    // The server may close the socket early (413): ignore write errors once answered.
    req.on('error', (err) => {
      if (!done) setTimeout(() => !done && reject(err), 200)
    })
    ;(async () => {
      if (chunks) {
        for (const chunk of chunks) {
          req.write(chunk)
          await sleep(10)
        }
        req.end()
      } else {
        req.end(body)
      }
    })()
  })
}

const get = (rawPath, headers) => send(port, { path: rawPath, headers })
const text = (res) => res.body.toString('utf8')

function expectSecurityHeaders(res) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    expect(res.headers[name.toLowerCase()]).toBe(value)
  }
}

beforeAll(async () => {
  baseDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dino-server-'))
  distDir = path.join(baseDir, 'dist')
  noNotFoundDir = path.join(baseDir, 'dist-no-404')
  await fs.mkdir(path.join(distDir, 'assets'), { recursive: true })
  await fs.mkdir(path.join(distDir, 'models'))
  await fs.mkdir(path.join(distDir, 'subdir'))
  await fs.writeFile(path.join(distDir, 'index.html'), INDEX_HTML)
  await fs.writeFile(path.join(distDir, '404.html'), NOT_FOUND_HTML)
  await fs.writeFile(path.join(distDir, 'assets', 'app-abc123.js'), BIG_JS)
  await fs.writeFile(path.join(distDir, 'assets', 'tiny.js'), TINY_JS)
  await fs.writeFile(path.join(distDir, 'robots.txt'), 'User-agent: *\n')
  await fs.writeFile(path.join(distDir, 'models', 'x.glb'), Buffer.from([1, 2, 3, 4]))
  await fs.writeFile(path.join(distDir, '.secret'), DOTFILE)
  await fs.writeFile(path.join(baseDir, 'outside.txt'), OUTSIDE)
  await fs.mkdir(noNotFoundDir)
  await fs.writeFile(path.join(noNotFoundDir, 'index.html'), INDEX_HTML)

  server = createServer({ distDir, contactHandler: handler })
  port = await listen(server)
  bareServer = createServer({ distDir: noNotFoundDir, contactHandler: handler })
  barePort = await listen(bareServer)
})

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
  await new Promise((resolve) => bareServer.close(resolve))
  server.closeAllConnections?.()
  await fs.rm(baseDir, { recursive: true, force: true })
})

beforeEach(() => {
  handler.mockReset()
  handler.mockImplementation((req, res) => {
    res.status(200).json({ ok: true, method: req.method, body: req.body })
  })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('security headers', () => {
  const contactPost = () =>
    send(port, { method: 'POST', path: '/api/contact', headers: { 'content-type': 'application/json' }, body: '{}' })

  const cases = {
    'index': () => get('/'),
    'static asset': () => get('/assets/app-abc123.js'),
    'SPA fallback': () => get('/some/route'),
    'contact response': contactPost,
    'unknown api 404': () => get('/api/unknown'),
    '405': () => send(port, { method: 'POST', path: '/' }),
    '400': () => get('/%00'),
    '413': () =>
      send(port, { method: 'POST', path: '/api/contact', headers: { 'content-length': '20000' }, body: 'x' }),
  }

  for (const [name, run] of Object.entries(cases)) {
    it(`sets all security headers on ${name}`, async () => {
      expectSecurityHeaders(await run())
    })
  }
})

describe('SPA fallback', () => {
  for (const [route, status] of [['/', 200], ['/some/route', 404], ['/faq?x=1', 200]]) {
    it(`serves index.html with ${status} for ${route}`, async () => {
      const res = await get(route)
      expect(res.status).toBe(status)
      expect(text(res)).toBe(INDEX_HTML)
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8')
      expect(res.headers['cache-control']).toBe('no-cache')
    })
  }
})

describe('static files', () => {
  it('serves js with its content type, immutable cache and content-length', async () => {
    const res = await get('/assets/tiny.js')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('text/javascript; charset=utf-8')
    expect(res.headers['cache-control']).toBe('public, max-age=31536000, immutable')
    expect(res.headers['content-length']).toBe(String(Buffer.byteLength(TINY_JS)))
    expect(text(res)).toBe(TINY_JS)
  })

  it('serves txt with a one hour cache outside /assets', async () => {
    const res = await get('/robots.txt')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('text/plain; charset=utf-8')
    expect(res.headers['cache-control']).toBe('public, max-age=3600')
    expect(res.headers['content-length']).toBe('14')
  })

  it('serves glb as model/gltf-binary without compression', async () => {
    const res = await get('/models/x.glb', { 'accept-encoding': 'br, gzip' })
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('model/gltf-binary')
    expect(res.headers['content-encoding']).toBeUndefined()
    expect(res.headers['content-length']).toBe('4')
    expect(res.body).toEqual(Buffer.from([1, 2, 3, 4]))
  })
})

describe('compression', () => {
  it('uses brotli when br is accepted', async () => {
    const res = await get('/assets/app-abc123.js', { 'accept-encoding': 'br, gzip' })
    expect(res.status).toBe(200)
    expect(res.headers['content-encoding']).toBe('br')
    expect(res.headers.vary).toBe('Accept-Encoding')
    expect(res.headers['content-length']).toBe(String(res.body.length))
    expect(zlib.brotliDecompressSync(res.body).toString('utf8')).toBe(BIG_JS)
  })

  it('uses gzip when only gzip is accepted', async () => {
    const res = await get('/assets/app-abc123.js', { 'accept-encoding': 'gzip' })
    expect(res.headers['content-encoding']).toBe('gzip')
    expect(res.headers.vary).toBe('Accept-Encoding')
    expect(zlib.gunzipSync(res.body).toString('utf8')).toBe(BIG_JS)
  })

  it('honours q=0 for br and falls back to gzip', async () => {
    const res = await get('/assets/app-abc123.js', { 'accept-encoding': 'br;q=0, gzip' })
    expect(res.headers['content-encoding']).toBe('gzip')
  })

  it('does not compress when every coding is refused', async () => {
    const res = await get('/assets/app-abc123.js', { 'accept-encoding': 'br;q=0, gzip;q=0' })
    expect(res.headers['content-encoding']).toBeUndefined()
    expect(text(res)).toBe(BIG_JS)
  })

  it('serves identical bytes on repeated requests (cached compression)', async () => {
    const first = await get('/assets/app-abc123.js', { 'accept-encoding': 'br' })
    const second = await get('/assets/app-abc123.js', { 'accept-encoding': 'br' })
    expect(second.body.equals(first.body)).toBe(true)
  })

  it('does not compress without Accept-Encoding but still sends Vary', async () => {
    const res = await get('/assets/app-abc123.js')
    expect(res.headers['content-encoding']).toBeUndefined()
    expect(res.headers.vary).toBe('Accept-Encoding')
    expect(res.headers['content-length']).toBe(String(Buffer.byteLength(BIG_JS)))
    expect(text(res)).toBe(BIG_JS)
  })

  it('does not compress files under 1 KB', async () => {
    const res = await get('/assets/tiny.js', { 'accept-encoding': 'br, gzip' })
    expect(res.headers['content-encoding']).toBeUndefined()
    expect(text(res)).toBe(TINY_JS)
  })
})

describe('conditional requests and HEAD', () => {
  it('answers 304 with an empty body when If-None-Match matches', async () => {
    const first = await get('/assets/tiny.js')
    const etag = first.headers.etag
    expect(etag).toBeTruthy()
    const res = await get('/assets/tiny.js', { 'if-none-match': etag })
    expect(res.status).toBe(304)
    expect(res.body.length).toBe(0)
  })

  it('answers 200 when If-None-Match does not match', async () => {
    const res = await get('/assets/tiny.js', { 'if-none-match': 'W/"nope"' })
    expect(res.status).toBe(200)
    expect(text(res)).toBe(TINY_JS)
  })

  it('answers HEAD with headers and an empty body', async () => {
    const res = await send(port, { method: 'HEAD', path: '/assets/tiny.js' })
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('text/javascript; charset=utf-8')
    expect(res.headers['content-length']).toBe(String(Buffer.byteLength(TINY_JS)))
    expect(res.body.length).toBe(0)
  })

  it('answers HEAD on a compressible file with an empty body', async () => {
    const res = await send(port, { method: 'HEAD', path: '/assets/app-abc123.js', headers: { 'accept-encoding': 'gzip' } })
    expect(res.status).toBe(200)
    expect(res.headers['content-encoding']).toBe('gzip')
    expect(res.body.length).toBe(0)
  })
})

describe('methods on static routes', () => {
  for (const method of ['POST', 'PUT', 'DELETE']) {
    it(`rejects ${method} with 405 and Allow header`, async () => {
      const res = await send(port, { method, path: '/robots.txt' })
      expect(res.status).toBe(405)
      expect(res.headers.allow).toBe('GET, HEAD')
      expect(res.body.length).toBe(0)
    })
  }
})

describe('unsafe paths', () => {
  const unsafe = [
    '/../outside.txt',
    '/%2e%2e/outside.txt',
    '/..%2foutside.txt',
    '/assets/..%2f..%2foutside.txt',
    '/assets/%2e%2e%2f%2e%2e%2foutside.txt',
    '/..%5coutside.txt',
    '/.secret',
    '/%2esecret',
  ]
  for (const raw of unsafe) {
    it(`never leaks files for ${raw}`, async () => {
      const res = await get(raw)
      expect(res.status).toBe(404)
      expect(text(res)).toBe(INDEX_HTML)
      expect(text(res)).not.toContain('SECRET')
    })
  }

  it('rejects a NUL byte with 400', async () => {
    const res = await get('/%00')
    expect(res.status).toBe(400)
    expect(res.body.length).toBe(0)
  })

  it('rejects malformed percent-encoding with 400', async () => {
    const res = await get('/%E0%A4%A')
    expect(res.status).toBe(400)
  })

  for (const raw of ['/assets', '/assets/', '/subdir', '/subdir/']) {
    it(`serves index.html instead of a listing for ${raw}`, async () => {
      const res = await get(raw)
      expect(res.status).toBe(404)
      expect(text(res)).toBe(INDEX_HTML)
    })
  }
})

describe('unknown api routes', () => {
  for (const raw of ['/api', '/api/', '/api/nope']) {
    it(`returns the 404 page for ${raw}`, async () => {
      const res = await get(raw)
      expect(res.status).toBe(404)
      expect(text(res)).toBe(NOT_FOUND_HTML)
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8')
    })
  }

  it('returns a JSON 404 when 404.html is missing', async () => {
    const res = await send(barePort, { path: '/api/nope' })
    expect(res.status).toBe(404)
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8')
    expect(JSON.parse(text(res))).toEqual({ ok: false, error: 'not_found' })
  })
})

describe('/api/contact adapter', () => {
  const post = (extra = {}) => send(port, { method: 'POST', path: '/api/contact', ...extra })

  it('passes the JSON body as a UTF-8 string, including multi-byte chars', async () => {
    const payload = JSON.stringify({ name: 'Éloïse', message: 'café ☕' })
    const res = await post({ headers: { 'content-type': 'application/json' }, body: payload })
    expect(res.status).toBe(200)
    expect(handler).toHaveBeenCalledTimes(1)
    const req = handler.mock.calls[0][0]
    expect(typeof req.body).toBe('string')
    expect(req.body).toBe(payload)
    expect(req.method).toBe('POST')
    expect(JSON.parse(text(res)).body).toBe(payload)
  })

  it('decodes multi-byte chars split across chunks', async () => {
    const buf = Buffer.from('{"m":"é"}', 'utf8')
    const cut = buf.indexOf(0xc3) + 1
    await post({ chunks: [buf.subarray(0, cut), buf.subarray(cut)] })
    expect(handler.mock.calls[0][0].body).toBe('{"m":"é"}')
  })

  it('ignores the query string', async () => {
    const res = await post({ path: '/api/contact?x=1', body: '{}' })
    expect(res.status).toBe(200)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('calls the handler for GET without reading a body', async () => {
    const res = await send(port, { path: '/api/contact' })
    expect(res.status).toBe(200)
    expect(handler).toHaveBeenCalledTimes(1)
    const req = handler.mock.calls[0][0]
    expect(req.method).toBe('GET')
    expect(req.body).toBeUndefined()
  })

  it('answers 413 for a chunked body above 10 KB without calling the handler', async () => {
    const chunk = 'a'.repeat(4096)
    const res = await post({ chunks: [chunk, chunk, chunk, chunk] })
    expect(res.status).toBe(413)
    expect(res.headers['cache-control']).toBe('no-store')
    expect(JSON.parse(text(res))).toEqual({ ok: false, error: 'payload_too_large' })
    expect(handler).not.toHaveBeenCalled()
  })

  it('answers 413 immediately when content-length exceeds 10240', async () => {
    const res = await post({ headers: { 'content-length': '10241' }, body: 'x' })
    expect(res.status).toBe(413)
    expect(JSON.parse(text(res)).error).toBe('payload_too_large')
    expect(handler).not.toHaveBeenCalled()
  })

  it('accepts a body of exactly 10240 bytes', async () => {
    const body = 'a'.repeat(10240)
    const res = await post({ body })
    expect(res.status).toBe(200)
    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].body.length).toBe(10240)
  })

  it('answers 413 for 10241 bytes sent chunked', async () => {
    const res = await post({ chunks: ['a'.repeat(10240), 'a'] })
    expect(res.status).toBe(413)
    expect(handler).not.toHaveBeenCalled()
  })

  it('answers 500 when the handler throws and keeps serving', async () => {
    handler.mockImplementationOnce(() => {
      throw new Error('boom')
    })
    const res = await post({ body: '{}' })
    expect(res.status).toBe(500)
    expect(JSON.parse(text(res))).toEqual({ ok: false, error: 'server_error' })
    expectSecurityHeaders(res)
    const next = await get('/')
    expect(next.status).toBe(200)
  })

  it('answers 500 when the handler rejects asynchronously', async () => {
    handler.mockImplementationOnce(async () => {
      throw new Error('async boom')
    })
    const res = await post({ body: '{}' })
    expect(res.status).toBe(500)
    expect(JSON.parse(text(res)).error).toBe('server_error')
  })

  it('survives a client aborting mid-body', async () => {
    await new Promise((resolve) => {
      const req = http.request({
        host: '127.0.0.1',
        port,
        method: 'POST',
        path: '/api/contact',
        headers: { 'content-length': '100' },
        agent: false,
      })
      req.on('error', () => {})
      req.on('close', resolve)
      req.write('partial')
      setTimeout(() => req.destroy(), 50)
    })
    await sleep(50)
    expect(handler).not.toHaveBeenCalled()
    const next = await get('/')
    expect(next.status).toBe(200)
    expect(text(next)).toBe(INDEX_HTML)
  })
})
