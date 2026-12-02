import { describe, expect, it } from 'vitest'
import { questions } from '../src/data/faq'
import { categories, partners } from '../src/data/partners'
import { hasPlaceholders, legal, legalUpdated } from '../src/data/legal'

describe('faq', () => {
  it('has a theme, a question and answer blocks for every entry', () => {
    expect(questions.length).toBeGreaterThan(0)
    for (const entry of questions) {
      expect(entry.theme).toBeTruthy()
      expect(entry.q).toBeTruthy()
      expect(Array.isArray(entry.a)).toBe(true)
      expect(entry.a.length).toBeGreaterThan(0)
    }
  })

  it('only holds non-empty paragraphs or bullet lists, no placeholders', () => {
    for (const { a } of questions) {
      for (const block of a) {
        const items = Array.isArray(block) ? block : [block]
        expect(items.length).toBeGreaterThan(0)
        for (const text of items) {
          expect(typeof text).toBe('string')
          expect(text.trim()).not.toBe('')
          expect(text).not.toMatch(/\[.*\]/)
        }
      }
    }
  })

  it('has unique questions', () => {
    const qs = questions.map((entry) => entry.q)
    expect(new Set(qs).size).toBe(qs.length)
  })
})

describe('partners', () => {
  it('has unique category ids with label and examples', () => {
    const ids = categories.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const c of categories) {
      expect(c.label).toBeTruthy()
      expect(c.examples).toBeTruthy()
    }
  })

  it('assigns every partner to an existing category', () => {
    const ids = new Set(categories.map((c) => c.id))
    for (const p of partners) {
      expect(ids.has(p.category)).toBe(true)
    }
  })

  it('has unique partner numbers', () => {
    const nums = partners.map((p) => p.num)
    expect(new Set(nums).size).toBe(nums.length)
  })
})

describe('legal', () => {
  it('flags bracketed placeholders only', () => {
    expect(hasPlaceholders([{ heading: 'a', paragraphs: ['Assureur : [ASSUREUR].'] }])).toBe(true)
    expect(hasPlaceholders([{ heading: 'a', paragraphs: ['Rien à compléter.'] }])).toBe(false)
  })

  it('has filled publisher details and an update date', () => {
    const text = legal['mentions-legales'].flatMap((s) => s.paragraphs).join(' ')
    expect(text).toContain('107 708 968 00014')
    expect(text).not.toMatch(/\[SIRET\]|\[ADRESSE\]/)
    expect(legalUpdated).toBeTruthy()
  })
})
