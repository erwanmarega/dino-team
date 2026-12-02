// Production server: serves dist/ (SPA fallback), applies security headers and mounts /api/contact.
import http from 'node:http'
import { createReadStream, existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { brotliCompress, constants as zlibConstants, gzip } from 'node:zlib'
import defaultContactHandler from './api/contact.js'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const MAX_BODY_BYTES = 10 * 1024
const MIN_COMPRESS_BYTES = 1024
const MAX_COMPRESS_BYTES = 5 * 1024 * 1024
const brotli = promisify(brotliCompress)
const gzipAsync = promisify(gzip)
// Compressed bodies, keyed by file, mtime and encoding: each file is compressed once.
const compressedCache = new Map()

export const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=63072000',
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.webmanifest': 'application/manifest+json',
  '.map': 'application/json',
  '.md': 'text/markdown',
}
const TEXT_TYPES = new Set(['.html', '.js', '.mjs', '.css', '.json', '.txt', '.xml', '.map', '.md'])
const COMPRESSIBLE = new Set([...TEXT_TYPES, '.svg', '.webmanifest', '.gltf'])

function contentType(ext) {
  const type = TYPES[ext] || 'application/octet-stream'
  return TEXT_TYPES.has(ext) || type.startsWith('text/') ? `${type}; charset=utf-8` : type
}

function sendJson(res, status, data, extra = {}) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extra,
  })
  res.end(body)
}

// Reads the body as UTF-8 text; resolves null when the size limit is exceeded.
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        chunks.length = 0
        req.removeAllListeners('data')
        resolve(null)
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
    req.on('close', () => {
      if (!req.complete) reject(new Error('aborted'))
    })
  })
}

// Closes the connection once the 413 is sent, so the rest of the upload is not read.
function payloadTooLarge(req, res) {
  res.on('finish', () => req.destroy())
  sendJson(res, 413, { ok: false, error: 'payload_too_large' }, {
    'Cache-Control': 'no-store',
    Connection: 'close',
  })
}

async function handleContact(req, res, contactHandler) {
  try {
    if (req.method === 'POST') {
      if (Number(req.headers['content-length']) > MAX_BODY_BYTES) return payloadTooLarge(req, res)
      const body = await readBody(req)
      if (body === null) return payloadTooLarge(req, res)
      req.body = body
    }
    res.status = (code) => {
      res.statusCode = code
      return res
    }
    res.json = (data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(data))
      return res
    }
    await contactHandler(req, res)
  } catch (err) {
    console.error('contact handler failed:', err?.name || 'Error')
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'server_error' })
    else res.destroy()
  }
}

// Maps a URL pathname to a file inside distDir, or null if it is unsafe or invalid.
function resolveStatic(distDir, pathname) {
  const decoded = decodeURIComponent(pathname)
  if (decoded.includes('\0')) return { bad: true }
  if (decoded.split(/[\\/]/).some((seg) => seg.startsWith('.'))) return { file: null }
  const file = path.resolve(distDir, '.' + decoded)
  return { file: file.startsWith(distDir + path.sep) ? file : null }
}

async function findFile(file) {
  if (!file) return null
  try {
    const info = await stat(file)
    return info.isFile() ? info : null
  } catch {
    return null
  }
}

// True when Accept-Encoding lists the coding without q=0.
function accepts(header, coding) {
  return header.split(',').some((part) => {
    const [name, ...params] = part.trim().toLowerCase().split(';')
    if (name.trim() !== coding) return false
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
    return !q || Number(q.slice(2)) > 0
  })
}

function pickEncoding(req, ext, size) {
  if (!COMPRESSIBLE.has(ext) || size <= MIN_COMPRESS_BYTES || size > MAX_COMPRESS_BYTES) return null
  const accept = String(req.headers['accept-encoding'] || '')
  if (accepts(accept, 'br')) return 'br'
  return accepts(accept, 'gzip') ? 'gzip' : null
}

function compressed(file, info, encoding) {
  const key = `${file}:${info.mtimeMs}:${encoding}`
  let entry = compressedCache.get(key)
  if (!entry) {
    entry = readFile(file).then((data) =>
      encoding === 'br'
        ? brotli(data, {
            params: {
              [zlibConstants.BROTLI_PARAM_QUALITY]: 9,
              [zlibConstants.BROTLI_PARAM_SIZE_HINT]: data.length,
            },
          })
        : gzipAsync(data, { level: 9 }),
    )
    entry.catch(() => compressedCache.delete(key))
    compressedCache.set(key, entry)
  }
  return entry
}

async function sendFile(req, res, file, info, { status = 200, urlPath = '' } = {}) {
  const ext = path.extname(file).toLowerCase()
  const isHtml = ext === '.html'
  const headers = { 'Content-Type': contentType(ext) }
  if (isHtml) headers['Cache-Control'] = 'no-cache'
  else if (urlPath.startsWith('/assets/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable'
  else headers['Cache-Control'] = 'public, max-age=3600'

  if (status === 200) {
    headers.ETag = `W/"${info.size}-${info.mtimeMs}"`
    const inm = req.headers['if-none-match']
    if (inm && inm.split(',').some((tag) => tag.trim() === headers.ETag)) {
      res.writeHead(304, headers)
      return res.end()
    }
  }

  if (COMPRESSIBLE.has(ext)) headers.Vary = 'Accept-Encoding'
  const encoding = pickEncoding(req, ext, info.size)
  if (encoding) {
    const body = await compressed(file, info, encoding)
    headers['Content-Encoding'] = encoding
    headers['Content-Length'] = body.length
    res.writeHead(status, headers)
    return res.end(req.method === 'HEAD' ? undefined : body)
  }

  headers['Content-Length'] = info.size
  res.writeHead(status, headers)
  if (req.method === 'HEAD') return res.end()
  const stream = createReadStream(file)
  stream.on('error', () => res.destroy())
  stream.pipe(res)
}

async function handleStatic(req, res, distDir, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Length': 0 })
    return res.end()
  }
  let target
  try {
    target = resolveStatic(distDir, pathname)
  } catch {
    target = { bad: true }
  }
  if (target.bad) {
    res.writeHead(400, { 'Content-Length': 0 })
    return res.end()
  }
  const info = await findFile(target.file)
  if (info) return sendFile(req, res, target.file, info, { urlPath: pathname })
  const index = path.join(distDir, 'index.html')
  await sendFile(req, res, index, await stat(index))
}

async function handleNotFound(req, res, distDir) {
  const page = path.join(distDir, '404.html')
  const info = await findFile(page)
  if (!info) return sendJson(res, 404, { ok: false, error: 'not_found' })
  await sendFile(req, res, page, info, { status: 404 })
}

export function createServer({
  distDir = path.join(ROOT, 'dist'),
  contactHandler = defaultContactHandler,
} = {}) {
  const root = path.resolve(distDir)
  // Check request/header timeouts every 5 s (default 30 s) to cut slow clients sooner.
  const server = http.createServer({ connectionsCheckingInterval: 5000 }, async (req, res) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value)
    try {
      const { pathname } = new URL(req.url, 'http://localhost')
      if (pathname === '/api/contact') await handleContact(req, res, contactHandler)
      else if (pathname === '/api' || pathname.startsWith('/api/')) await handleNotFound(req, res, root)
      else await handleStatic(req, res, root, pathname)
    } catch (err) {
      console.error('request failed:', err?.name || 'Error')
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'server_error' })
      else res.destroy()
    }
  })
  server.headersTimeout = 10_000
  server.requestTimeout = 15_000
  server.keepAliveTimeout = 65_000
  server.on('clientError', (err, socket) => {
    if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n')
  })
  return server
}

function main() {
  const distDir = path.join(ROOT, 'dist')
  if (!existsSync(path.join(distDir, 'index.html'))) {
    console.error('dist/index.html not found: run "npm run build" before starting the server.')
    process.exit(1)
  }
  const port = Number(process.env.PORT) || 3000
  const server = createServer({ distDir })
  server.listen(port, '0.0.0.0', () => console.log(`DinoTeam server listening on port ${port}`))

  const shutdown = () => {
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(1), 5000).unref()
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
