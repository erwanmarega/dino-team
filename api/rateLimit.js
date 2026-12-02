// In-memory rate limiting for the contact form. State is lost on restart/redeploy.
import { isIP } from 'node:net'

const CLIENT_MAX = 5
const CLIENT_WINDOW_MS = 15 * 60 * 1000
const GLOBAL_MAX = 50
const GLOBAL_WINDOW_MS = 24 * 60 * 60 * 1000
const MAX_KEYS = 10_000

// Expands a valid IPv6 address into its 8 groups, as numbers.
function ipv6Groups(address) {
  // A trailing dotted IPv4 part stands for the last two groups.
  const hex = address.replace(/\d+\.\d+\.\d+\.\d+$/, (ipv4) => {
    const [a, b, c, d] = ipv4.split('.').map(Number)
    return `${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`
  })
  const [head, tail] = hex.split('::').map((part) => (part ? part.split(':') : []))
  const groups = tail ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail] : head
  return groups.map((group) => parseInt(group, 16))
}

// IPv4 as is, IPv4-mapped IPv6 as its IPv4, other IPv6 grouped by /64.
function normalizeIp(ip) {
  if (isIP(ip) === 4) return ip
  const groups = ipv6Groups(ip.split('%')[0])
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 0xff, groups[7] >> 8, groups[7] & 0xff].join('.')
  }
  return `${groups.slice(0, 4).map((g) => g.toString(16)).join(':')}::/64`
}

// x-real-ip is set by Railway's edge. X-Forwarded-For is client-controlled: never used.
export function clientKey(req) {
  for (const ip of [req.headers['x-real-ip'], req.socket?.remoteAddress]) {
    if (typeof ip === 'string' && isIP(ip)) return normalizeIp(ip)
  }
  return 'unknown'
}

function retryAfterSeconds(ms) {
  return Math.max(1, Math.ceil(ms / 1000))
}

// Sliding windows over the timestamps of accepted requests: rejected ones are not recorded.
// Both methods return 0 when accepted, otherwise the number of seconds to wait.
export function createRateLimiter({
  now = () => Date.now(),
  clientMax = CLIENT_MAX,
  clientWindowMs = CLIENT_WINDOW_MS,
  globalMax = GLOBAL_MAX,
  globalWindowMs = GLOBAL_WINDOW_MS,
  maxKeys = MAX_KEYS,
} = {}) {
  // Client key -> timestamps, ordered from least to most recently accepted.
  const clients = new Map()
  let sends = []
  let globalLogged = false
  let lastPurge = now()

  const recent = (times, windowMs, time) => times.filter((t) => time - t < windowMs)

  function purge(time) {
    for (const [key, times] of clients) {
      if (time - times.at(-1) >= clientWindowMs) clients.delete(key)
    }
    lastPurge = time
  }

  // Evicts the least recently active client that is not blocked, so that a flood
  // of new keys cannot reset a blocked one. Returns false if all are blocked.
  function makeRoom(time) {
    purge(time)
    if (clients.size < maxKeys) return true
    for (const [key, times] of clients) {
      if (recent(times, clientWindowMs, time).length < clientMax) return clients.delete(key)
    }
    return false
  }

  return {
    hitClient(key) {
      const time = now()
      if (time - lastPurge >= clientWindowMs) purge(time)
      const times = recent(clients.get(key) ?? [], clientWindowMs, time)
      if (times.length >= clientMax) return retryAfterSeconds(times[0] + clientWindowMs - time)
      // Table full of blocked clients: refuse new ones until an entry expires.
      if (!clients.has(key) && clients.size >= maxKeys && !makeRoom(time)) {
        return retryAfterSeconds(clientWindowMs)
      }
      clients.delete(key)
      clients.set(key, [...times, time])
      return 0
    },

    hitGlobal() {
      const time = now()
      sends = recent(sends, globalWindowMs, time)
      if (sends.length >= globalMax) {
        // Logged once each time the cap is reached, without any visitor data.
        if (!globalLogged) console.error('Contact form: global send limit reached')
        globalLogged = true
        return retryAfterSeconds(sends[0] + globalWindowMs - time)
      }
      globalLogged = false
      sends.push(time)
      return 0
    },

    // Gives back a send slot. Slots are interchangeable, so dropping the latest is enough.
    releaseGlobal() {
      sends.pop()
    },

    size: () => clients.size,
  }
}
