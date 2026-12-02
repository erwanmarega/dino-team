import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createContactHandler } from '../api/contact.js'
import { clientKey, createRateLimiter } from '../api/rateLimit.js'

const WINDOW_MS = 15 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

let time
let limiter
let handler
let fetchMock
let errorSpy

beforeEach(() => {
  time = Date.now()
  limiter = createRateLimiter({ now: () => time })
  handler = createContactHandler({ limiter })
  fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('RESEND_API_KEY', 'test-key')
  vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.com')
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const request = ({ ip, remoteAddress, headers, method = 'POST', body } = {}) => ({
  method,
  headers: { 'content-type': 'application/json', ...(ip && { 'x-real-ip': ip }), ...headers },
  socket: { remoteAddress },
  body: body ?? {
    name: 'Alice',
    email: 'alice@example.com',
    message: 'Hello',
    startedAt: Date.now() - 10_000,
  },
})

async function run(options) {
  const res = {
    headers: {},
    setHeader(name, value) {
      res.headers[name] = value
    },
    status(code) {
      res.statusCode = code
      return res
    },
    json(data) {
      res.payload = data
      return res
    },
  }
  await handler(request(options), res)
  return res
}

async function repeat(count, options) {
  const statuses = []
  for (let i = 0; i < count; i++) statuses.push((await run(options)).statusCode)
  return statuses
}

describe('per-client limit', () => {
  const ip = '203.0.113.1'

  it('rejects the 6th request with 429, Retry-After and no-store', async () => {
    expect(await repeat(5, { ip })).toEqual([200, 200, 200, 200, 200])
    const res = await run({ ip })
    expect(res.statusCode).toBe(429)
    expect(res.payload).toEqual({ ok: false, error: 'rate_limited' })
    expect(res.headers['Retry-After']).toBe('900')
    expect(res.headers['Cache-Control']).toBe('no-store')
    expect(fetchMock).toHaveBeenCalledTimes(5)
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('counts invalid JSON requests but not other methods or content types', async () => {
    await repeat(10, { ip, method: 'GET' })
    expect(await repeat(10, { ip, headers: { 'content-type': 'text/plain' } })).toEqual(Array(10).fill(415))
    expect(await repeat(5, { ip, body: { name: '' } })).toEqual(Array(5).fill(400))
    expect((await run({ ip })).statusCode).toBe(429)
  })

  it('expires the window without rejected requests extending it', async () => {
    await repeat(5, { ip })
    time += WINDOW_MS - 1500
    const res = await run({ ip })
    expect(res.statusCode).toBe(429)
    expect(res.headers['Retry-After']).toBe('2')
    time += 1500
    expect((await run({ ip })).statusCode).toBe(200)
  })

  it('keeps clients separate', async () => {
    await repeat(6, { ip })
    expect((await run({ ip: '203.0.113.2' })).statusCode).toBe(200)
  })

  it('groups IPv6 addresses by /64', async () => {
    await repeat(5, { ip: '2001:db8:1:2::1' })
    expect((await run({ ip: '2001:0DB8:0001:0002:ffff:ffff:ffff:ffff' })).statusCode).toBe(429)
    expect((await run({ ip: '2001:db8:1:3::1' })).statusCode).toBe(200)
  })
})

describe('client key', () => {
  const key = (options) => clientKey(request(options))

  it('normalizes IPv6 and IPv4-mapped addresses', () => {
    expect(key({ ip: '2001:db8::1' })).toBe('2001:db8:0:0::/64')
    expect(key({ ip: '::1' })).toBe('0:0:0:0::/64')
    expect(key({ ip: '1::' })).toBe('1:0:0:0::/64')
    expect(key({ ip: 'fe80::1%eth0' })).toBe('fe80:0:0:0::/64')
    expect(key({ ip: '::ffff:192.0.2.7' })).toBe('192.0.2.7')
    expect(key({ ip: '::ffff:c000:207' })).toBe('192.0.2.7')
  })

  it('falls back to the socket address, then to a shared key', () => {
    for (const ip of ['nope', '1.2.3.4, 5.6.7.8', '999.1.1.1']) {
      expect(key({ ip, remoteAddress: '198.51.100.4' })).toBe('198.51.100.4')
      expect(key({ ip })).toBe('unknown')
    }
  })

  it('ignores X-Forwarded-For', () => {
    const headers = { 'x-forwarded-for': '203.0.113.9' }
    expect(key({ headers, remoteAddress: '198.51.100.4' })).toBe('198.51.100.4')
  })
})

describe('global cap', () => {
  let count = 0
  const fresh = () => ({ ip: `10.0.${Math.floor(++count / 250)}.${count % 250}` })

  async function fill() {
    for (let i = 0; i < 50; i++) expect((await run(fresh())).statusCode).toBe(200)
  }

  it('stops sending after 50 attempts in 24 h and logs once without PII', async () => {
    await fill()
    const res = await run(fresh())
    await run(fresh())
    expect(res.statusCode).toBe(429)
    expect(res.payload).toEqual({ ok: false, error: 'rate_limited' })
    expect(res.headers['Retry-After']).toBe('86400')
    expect(res.headers['Cache-Control']).toBe('no-store')
    expect(fetchMock).toHaveBeenCalledTimes(50)
    expect(errorSpy.mock.calls).toEqual([['Contact form: global send limit reached']])
    time += DAY_MS
    expect((await run(fresh())).statusCode).toBe(200)
  })

  it('gives the slot back when Resend refuses the e-mail', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) })
    for (let i = 0; i < 60; i++) expect((await run(fresh())).statusCode).toBe(502)
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({}) })
    await fill()
  })

  it('keeps the slot when the outcome is unknown', async () => {
    fetchMock.mockRejectedValue(new Error('timeout'))
    for (let i = 0; i < 50; i++) expect((await run(fresh())).statusCode).toBe(502)
    expect((await run(fresh())).statusCode).toBe(429)
  })

  it('does not count invalid, honeypot or badly timed requests', async () => {
    const base = { name: 'Alice', email: 'alice@example.com', message: 'Hello' }
    for (let i = 0; i < 30; i++) {
      await run({ ...fresh(), body: { name: '' } })
      await run({ ...fresh(), body: { ...base, website: 'spam' } })
      await run({ ...fresh(), body: { ...base, startedAt: Date.now() } })
    }
    await fill()
  })
})

describe('bounded memory', () => {
  const small = () => createRateLimiter({ now: () => time, clientMax: 2, maxKeys: 3 })

  it('purges expired entries', () => {
    const l = small()
    l.hitClient('a')
    l.hitClient('b')
    time += WINDOW_MS
    l.hitClient('c')
    expect(l.size()).toBe(1)
  })

  it('caps tracked keys without resetting a blocked client', () => {
    const l = small()
    l.hitClient('blocked')
    l.hitClient('blocked')
    for (let i = 0; i < 100; i++) expect(l.hitClient(`flood-${i}`)).toBe(0)
    expect(l.size()).toBe(3)
    expect(l.hitClient('blocked')).toBeGreaterThan(0)
  })

  it('refuses new keys when every tracked client is blocked', () => {
    const l = small()
    for (const k of ['a', 'b', 'c', 'a', 'b', 'c']) l.hitClient(k)
    expect(l.hitClient('d')).toBeGreaterThan(0)
    expect(l.size()).toBe(3)
    time += WINDOW_MS
    expect(l.hitClient('d')).toBe(0)
  })
})
