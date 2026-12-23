import { ROUND_MS, type Scores } from './game'
import { isKanto } from './roster'

const key = isKanto ? 'pokepause:kanto:v1' : 'pokepause:animals:v1'

function isScores(data: unknown): data is Scores {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  return Object.entries(data).every(([day, result]) =>
    /^\d+$/.test(day) && result !== null && typeof result === 'object' &&
    typeof result.solved === 'boolean' && Number.isInteger(result.elapsedMs) &&
    result.elapsedMs >= 0 && result.elapsedMs <= ROUND_MS
  )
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
