import { ROUND_MS, type Scores } from './game'
import { rosterId } from './roster'

const key = `pokepause:${rosterId}:v1`
export const LEGACY_ROUND_MS = 15_000

function isResult(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { solved, elapsedMs, attempts } = value as Record<string, unknown>
  if (typeof solved !== 'boolean' || typeof elapsedMs !== 'number') return false
  if (!Number.isInteger(elapsedMs) || elapsedMs < 0) return false

  if (Object.hasOwn(value, 'attempts')) {
    return typeof attempts === 'number' && Number.isSafeInteger(attempts) &&
      attempts >= 0 && elapsedMs <= ROUND_MS
  }
  return elapsedMs <= LEGACY_ROUND_MS
}

function isScores(data: unknown): data is Scores {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  return Object.entries(data).every(([day, result]) => /^\d+$/.test(day) && isResult(result))
}

export function loadScores(): Scores {
  const stored = localStorage.getItem(key)
  if (stored === null) return {}
  const data: unknown = JSON.parse(stored)
  if (!isScores(data)) throw new SyntaxError('Invalid daily results')
  return data
}

export function saveScores(scores: Scores) {
  localStorage.setItem(key, JSON.stringify(scores))
}
