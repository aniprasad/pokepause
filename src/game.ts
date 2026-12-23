export const ROUND_MS = 15_000
export const DAY_MS = 86_400_000

export type Result = { solved: boolean; elapsedMs: number }
export type Scores = Partial<Record<number, Result>>

export function utcDay(now = Date.now()) {
  return Math.floor(now / DAY_MS)
}

function normalize(name: string) {
  return name.normalize('NFD').toLowerCase()
    .replace(/[\p{M}\p{P}\s]/gu, '')
    .replace(/^nidoran(?:♀|female)$/, 'nidoranf')
    .replace(/^nidoran(?:♂|male)$/, 'nidoranm')
}

// After the first mismatch, the remaining letters must agree exactly.
function withinOneEdit(a: string, b: string): boolean {
  if (a.length > b.length) return withinOneEdit(b, a)
  if (b.length - a.length > 1) return false

  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (i === a.length) return true
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1)
  if (a.slice(i + 1) === b.slice(i + 1)) return true
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
}

export function matchesGuess(guess: string, answer: string, roster: readonly string[]) {
  const typed = normalize(guess)
  const target = normalize(answer)
  if (!typed) return false
  if (typed === target) return true
  if (!withinOneEdit(typed, target)) return false

  return !roster.some((name) => {
    const other = normalize(name)
    return other !== target && withinOneEdit(typed, other)
  })
}

export function streak(scores: Scores, day: number) {
  let cursor = scores[day] ? day : day - 1
  let count = 0
  while (scores[cursor--]?.solved) count++
  return count
}

export function shareText(day: number, result: Result) {
  const date = new Date(day * DAY_MS).toISOString().slice(0, 10)
  const summary = result.solved ? `Solved in ${(result.elapsedMs / 1000).toFixed(1)}s!` : 'Stumped today!'
  return `PokéPause · Daily silhouette · ${date}\n${summary}`
}
