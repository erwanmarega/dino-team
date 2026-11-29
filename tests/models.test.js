import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { products } from '../src/data/products.js'

const publicDir = join(__dirname, '..', 'public')

function parseGlb(buf) {
  const magic = buf.toString('ascii', 0, 4)
  const version = buf.readUInt32LE(4)
  const length = buf.readUInt32LE(8)
  const jsonLen = buf.readUInt32LE(12)
  const chunkType = buf.readUInt32LE(16)
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen))
  return { magic, version, length, chunkType, json }
}

describe.each(products.filter((p) => p.model).map((p) => [p.model, p]))('model %s', (model) => {
  const path = join(publicDir, model)

  it('is served from /models/ and exists', () => {
    expect(model).toMatch(/^\/models\/[\w-]+\.glb$/)
    expect(statSync(path).size).toBeGreaterThan(20)
  })

  it('is a valid self-contained GLB 2.0', () => {
    const buf = readFileSync(path)
    const g = parseGlb(buf)
    expect(g.magic).toBe('glTF')
    expect(g.version).toBe(2)
    expect(g.length).toBe(buf.length)
    expect(g.chunkType).toBe(0x4e4f534a) // 'JSON'
    expect(g.json.asset.version).toBe('2.0')
    expect(g.json.meshes.length).toBeGreaterThanOrEqual(1)
  })

  it('needs no decoder and no external resource', () => {
    const { json } = parseGlb(readFileSync(path))
    expect(json.extensionsRequired ?? []).toEqual([])
    const used = json.extensionsUsed ?? []
    for (const ext of ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu']) {
      expect(used).not.toContain(ext)
    }
    for (const r of [...(json.buffers ?? []), ...(json.images ?? [])]) {
      if (r.uri !== undefined) expect(r.uri).toMatch(/^data:/)
    }
  })
})

describe('products models', () => {
  it('every product declares a model', () => {
    for (const p of products) expect(p.model).toBeTruthy()
  })
  it('models are unique', () => {
    const m = products.map((p) => p.model)
    expect(new Set(m).size).toBe(m.length)
  })
})
