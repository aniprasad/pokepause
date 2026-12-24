import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ROUND_MS, streak } from './game'
import { loadScores, saveScores } from './progress'
import { rosterId } from './roster'

const storageKey = `pokepause:${rosterId}:v1`

function createStorage() {
  const store = new Map<string, string>()
  return {
    store,
    storage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v) },
    },
  }
}

describe('progress storage', () => {
  let store: Map<string, string>

  beforeEach(() => {
    const mock = createStorage()
    store = mock.store
    vi.stubGlobal('localStorage', mock.storage)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns an empty object when nothing is saved', () => {
    expect(loadScores()).toEqual({})
    expect(store.size).toBe(0)
  })

  it('round-trips legacy and new scores together without rewriting legacy records or adding keys', () => {
    const legacyRaw = JSON.stringify({
      100: { solved: true, elapsedMs: 0 },
      101: { solved: true, elapsedMs: 15_000 },
    })
    store.set(storageKey, legacyRaw)

    const loadedLegacy = loadScores()
    expect(loadedLegacy).toEqual({
      100: { solved: true, elapsedMs: 0 },
      101: { solved: true, elapsedMs: 15_000 },
    })
    expect('attempts' in loadedLegacy[100]!).toBe(false)
    expect('attempts' in loadedLegacy[101]!).toBe(false)
    expect(store.get(storageKey)).toBe(legacyRaw)

    const combined = {
      ...loadedLegacy,
      102: { solved: true, elapsedMs: 24_500, attempts: 3 },
      103: { solved: false, elapsedMs: ROUND_MS, attempts: 0 },
    }
    saveScores(combined)

    expect([...store.keys()]).toEqual([storageKey])
    const reloaded = loadScores()
    expect(reloaded).toEqual(combined)
    expect('attempts' in reloaded[100]!).toBe(false)
    expect('attempts' in reloaded[101]!).toBe(false)
    expect(streak(reloaded, 102)).toBe(3)
    expect(streak(reloaded, 103)).toBe(0)
  })

  it.each([
    ['null', null],
    ['negative', -1],
    ['fractional', 1.5],
    ['string', '2'],
    ['boolean', true],
    ['unsafe integer', Number.MAX_SAFE_INTEGER + 1],
    ['object', {}],
  ])('rejects malformed attempts (%s) with SyntaxError and preserves stored data', (_, attempts) => {
    const raw = JSON.stringify({ 100: { solved: true, elapsedMs: 5_000, attempts } })
    store.set(storageKey, raw)

    expect(() => loadScores()).toThrow(SyntaxError)
    expect(store.get(storageKey)).toBe(raw)
    expect([...store.keys()]).toEqual([storageKey])
  })

  it.each([
    ['corrupt JSON', '{not-json'],
    ['non-object store', '[]'],
    ['non-numeric day key', JSON.stringify({ day1: { solved: true, elapsedMs: 1_000 } })],
    ['array result', JSON.stringify({ 100: [] })],
    ['negative elapsedMs', JSON.stringify({ 100: { solved: true, elapsedMs: -1, attempts: 1 } })],
    ['fractional elapsedMs', JSON.stringify({ 100: { solved: true, elapsedMs: 12.5, attempts: 1 } })],
    ['elapsedMs above ROUND_MS', JSON.stringify({ 100: { solved: true, elapsedMs: ROUND_MS + 1, attempts: 1 } })],
    ['legacy elapsedMs above 15000', JSON.stringify({ 100: { solved: true, elapsedMs: 15_001 } })],
  ])('throws SyntaxError on invalid store (%s) without replacing it', (_, raw) => {
    store.set(storageKey, raw)

    expect(() => loadScores()).toThrow(SyntaxError)
    expect(store.get(storageKey)).toBe(raw)
    expect([...store.keys()]).toEqual([storageKey])
  })

})
