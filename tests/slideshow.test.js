import { createRenderer, defineComponent, h } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAutoplay, useSlideshow } from '../src/composables/useSlideshow.js'

// The test environment is node (no jsdom): mount with a no-op custom renderer.
const node = () => ({})
const { createApp } = createRenderer({
  patchProp: () => {},
  insert: () => {},
  remove: () => {},
  createElement: node,
  createText: node,
  createComment: node,
  setText: () => {},
  setElementText: () => {},
  parentNode: () => null,
  nextSibling: () => null,
})

let doc
function stubEnv({ reduced = false, hidden = false, matchMedia = true } = {}) {
  const listeners = new Set()
  doc = {
    hidden,
    listeners,
    addEventListener: vi.fn((type, fn) => type === 'visibilitychange' && listeners.add(fn)),
    removeEventListener: vi.fn((type, fn) => type === 'visibilitychange' && listeners.delete(fn)),
    setHidden(value) {
      doc.hidden = value
      for (const fn of [...listeners]) fn()
    },
  }
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', matchMedia ? { matchMedia: vi.fn(() => ({ matches: reduced })) } : {})
}

function mountSlideshow(count, options) {
  let api
  const app = createApp(
    defineComponent({
      setup() {
        api = useSlideshow(count, options)
        return () => h('div')
      },
    }),
  )
  app.mount({})
  return { api, app }
}

const tick = (ms) => vi.advanceTimersByTimeAsync(ms)

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('createAutoplay', () => {
  it('ticks every interval after start', async () => {
    const fn = vi.fn()
    createAutoplay(fn, 100).start()
    await tick(99)
    expect(fn).not.toHaveBeenCalled()
    await tick(1)
    expect(fn).toHaveBeenCalledTimes(1)
    await tick(200)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('does not tick before start', async () => {
    const fn = vi.fn()
    createAutoplay(fn, 100)
    await tick(500)
    expect(fn).not.toHaveBeenCalled()
  })

  it('pause stops ticking and start restarts it', async () => {
    const fn = vi.fn()
    const a = createAutoplay(fn, 100)
    a.start()
    a.pause()
    await tick(500)
    expect(fn).not.toHaveBeenCalled()
    a.start()
    await tick(100)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('calling start twice does not double the tick rate', async () => {
    const fn = vi.fn()
    const a = createAutoplay(fn, 100)
    a.start()
    a.start()
    await tick(100)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('stop is permanent: start is ignored afterwards', async () => {
    const fn = vi.fn()
    const a = createAutoplay(fn, 100)
    a.start()
    a.stop()
    a.start()
    await tick(500)
    expect(fn).not.toHaveBeenCalled()
  })
})

describe('useSlideshow', () => {
  it('starts at 0 and advances every interval', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    expect(api.active.value).toBe(0)
    await tick(999)
    expect(api.active.value).toBe(0)
    await tick(1)
    expect(api.active.value).toBe(1)
    await tick(1000)
    expect(api.active.value).toBe(2)
  })

  it('wraps from the last slide back to 0', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    await tick(3000)
    expect(api.active.value).toBe(0)
  })

  it('uses a 6000 ms default interval', async () => {
    stubEnv()
    const { api } = mountSlideshow(2)
    await tick(5999)
    expect(api.active.value).toBe(0)
    await tick(1)
    expect(api.active.value).toBe(1)
  })

  it('pause stops advancing and resume restarts it', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    api.pause()
    await tick(5000)
    expect(api.active.value).toBe(0)
    api.resume()
    await tick(1000)
    expect(api.active.value).toBe(1)
  })

  it('goTo sets active and stops autoplay for good', async () => {
    stubEnv()
    const { api } = mountSlideshow(4, { interval: 1000 })
    api.goTo(2)
    expect(api.active.value).toBe(2)
    await tick(5000)
    expect(api.active.value).toBe(2)
    api.resume()
    await tick(5000)
    expect(api.active.value).toBe(2)
  })

  it('goTo ignores out-of-range indexes and keeps autoplay running', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    api.goTo(-1)
    api.goTo(3)
    expect(api.active.value).toBe(0)
    await tick(1000)
    expect(api.active.value).toBe(1)
  })

  it('does not autoplay with prefers-reduced-motion: reduce', async () => {
    stubEnv({ reduced: true })
    const { api } = mountSlideshow(3, { interval: 1000 })
    await tick(5000)
    expect(api.active.value).toBe(0)
    api.resume()
    await tick(5000)
    expect(api.active.value).toBe(0)
    expect(doc.addEventListener).not.toHaveBeenCalled()
  })

  it('queries the reduced-motion media feature', () => {
    stubEnv()
    mountSlideshow(3)
    expect(globalThis.window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  it('still autoplays and does not crash without window.matchMedia', async () => {
    stubEnv({ matchMedia: false })
    const { api } = mountSlideshow(2, { interval: 1000 })
    await tick(1000)
    expect(api.active.value).toBe(1)
  })

  it.each([0, 1])('does not autoplay with count %i', async (count) => {
    stubEnv()
    const { api } = mountSlideshow(count, { interval: 1000 })
    await tick(5000)
    expect(api.active.value).toBe(0)
    api.resume()
    await tick(5000)
    expect(api.active.value).toBe(0)
  })

  it('pauses while the document is hidden and resumes when visible', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    doc.setHidden(true)
    await tick(5000)
    expect(api.active.value).toBe(0)
    doc.setHidden(false)
    await tick(1000)
    expect(api.active.value).toBe(1)
  })

  it('does not autoplay on mount when the document is already hidden', async () => {
    stubEnv({ hidden: true })
    const { api } = mountSlideshow(3, { interval: 1000 })
    await tick(5000)
    expect(api.active.value).toBe(0)
    doc.setHidden(false)
    await tick(1000)
    expect(api.active.value).toBe(1)
  })

  it('does not resume on visibility if the user paused (hover/focus)', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    api.pause()
    doc.setHidden(true)
    doc.setHidden(false)
    await tick(5000)
    expect(api.active.value).toBe(0)
  })

  it('does not resume on visibility after goTo stopped autoplay', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    api.goTo(1)
    doc.setHidden(true)
    doc.setHidden(false)
    await tick(5000)
    expect(api.active.value).toBe(1)
  })

  it('resume does not restart while the document is hidden', async () => {
    stubEnv()
    const { api } = mountSlideshow(3, { interval: 1000 })
    api.pause()
    doc.setHidden(true)
    api.resume()
    await tick(5000)
    expect(api.active.value).toBe(0)
  })

  it('stops advancing after unmount', async () => {
    stubEnv()
    const { api, app } = mountSlideshow(3, { interval: 1000 })
    await tick(1000)
    expect(api.active.value).toBe(1)
    app.unmount()
    await tick(5000)
    expect(api.active.value).toBe(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('removes the visibilitychange listener on unmount', () => {
    stubEnv()
    const { app } = mountSlideshow(3)
    expect(doc.listeners.size).toBe(1)
    app.unmount()
    expect(doc.removeEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
    expect(doc.listeners.size).toBe(0)
  })

  it('does not restart after unmount when visibility changes', async () => {
    stubEnv()
    const { api, app } = mountSlideshow(3, { interval: 1000 })
    app.unmount()
    doc.setHidden(true)
    doc.setHidden(false)
    await tick(5000)
    expect(api.active.value).toBe(0)
  })
})
