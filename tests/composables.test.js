import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cancelAll, play, wait } from '../src/composables/animate.js'

const fakeAnim = (finished) => ({ finished, cancel: vi.fn() })

describe('animate', () => {
  it('wait resolves after the delay', async () => {
    vi.useFakeTimers()
    let done = false
    const p = wait(100).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(99)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await p
    expect(done).toBe(true)
    vi.useRealTimers()
  })

  it('play returns false without an element', async () => {
    expect(await play(null, [], {}, new Set())).toBe(false)
  })

  it('play registers the animation, fills forwards and resolves true', async () => {
    const anim = fakeAnim(Promise.resolve())
    const el = { animate: vi.fn(() => anim) }
    const bucket = new Set()
    expect(await play(el, [{}], { duration: 5 }, bucket)).toBe(true)
    expect(el.animate).toHaveBeenCalledWith([{}], { fill: 'forwards', duration: 5 })
    expect(bucket.has(anim)).toBe(true)
  })

  it('play lets options override fill', async () => {
    const el = { animate: vi.fn(() => fakeAnim(Promise.resolve())) }
    await play(el, [], { fill: 'none' }, new Set())
    expect(el.animate.mock.calls[0][1].fill).toBe('none')
  })

  it('play resolves false when the animation is cancelled', async () => {
    const el = { animate: () => fakeAnim(Promise.reject(new Error('AbortError'))) }
    expect(await play(el, [], {}, new Set())).toBe(false)
  })

  it('cancelAll cancels everything and empties the bucket', () => {
    const a = fakeAnim(), b = fakeAnim()
    const bucket = new Set([a, b])
    cancelAll(bucket)
    expect(a.cancel).toHaveBeenCalledOnce()
    expect(b.cancel).toHaveBeenCalledOnce()
    expect(bucket.size).toBe(0)
  })
})

describe('modelViewer loader', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.doUnmock('@google/model-viewer')
  })

  it('memoises the import and configures decoder locations once', async () => {
    const El = {}
    const factory = vi.fn(() => ({ ModelViewerElement: El }))
    vi.doMock('@google/model-viewer', factory)
    const { loadModelViewer } = await import('../src/composables/modelViewer.js')
    const p1 = loadModelViewer()
    const p2 = loadModelViewer()
    expect(p1).toBe(p2)
    await p1
    await loadModelViewer()
    expect(factory).toHaveBeenCalledTimes(1)
    expect(El.dracoDecoderLocation).toBe('/models/_unused/draco/')
    expect(El.ktx2TranscoderLocation).toBe('/models/_unused/ktx2/')
    expect(El.lottieLoaderLocation).toBe('/models/_unused/lottie.js')
  })

  it('tolerates a module without ModelViewerElement', async () => {
    vi.doMock('@google/model-viewer', () => ({ ModelViewerElement: undefined }))
    const { loadModelViewer } = await import('../src/composables/modelViewer.js')
    await expect(loadModelViewer()).resolves.toBeUndefined()
  })

  it('rejects on failure, then retries on the next call', async () => {
    let calls = 0
    vi.doMock('@google/model-viewer', () => {
      calls++
      if (calls === 1) throw new Error('network')
      return { ModelViewerElement: {} }
    })
    const { loadModelViewer, warmModelViewer } = await import('../src/composables/modelViewer.js')
    await expect(loadModelViewer()).rejects.toThrow()
    await expect(loadModelViewer()).resolves.toBeUndefined()
    expect(() => warmModelViewer()).not.toThrow()
  })

  it('warmModelViewer never throws or leaves an unhandled rejection on failure', async () => {
    vi.doMock('@google/model-viewer', () => {
      throw new Error('boom')
    })
    const { warmModelViewer } = await import('../src/composables/modelViewer.js')
    expect(() => warmModelViewer()).not.toThrow()
    await wait(10)
  })
})
