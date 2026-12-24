import { describe, expect, it } from 'vitest'
import { utcDay } from './game'
import { legacyPuzzleFor, puzzleFor, puzzleNames, starters } from './roster'

it('pairs every Gen I–VI puzzle with its own bundled illustration', () => {
  const pictures = import.meta.glob('../public/pokemon/*.webp')
  const puzzles = puzzleNames.map((_, day) => puzzleFor(day))
  expect(puzzles).toHaveLength(721)
  expect(new Set(puzzles.map(puzzle => puzzle.dex)).size).toBe(721)
  expect(starters.map(puzzle => puzzle.name)).toEqual(['Bulbasaur', 'Charmander', 'Squirtle'])
  for (const { dex, art } of puzzles) {
    const path = `pokemon/${String(dex).padStart(4, '0')}.webp`
    expect(art).toBe(`${import.meta.env.BASE_URL}${path}`)
    expect(pictures[`../public/${path}`], path).toBeDefined()
  }
})

describe('daily shuffled bag', () => {
  const count = puzzleNames.length

  it('returns the same daily puzzle across calls and timezones for a UTC day', () => {
    const day = utcDay(Date.parse('2026-12-23T00:00:00Z'))
    const fromUtcMinus5 = utcDay(Date.parse('2026-12-22T19:00:00-05:00'))
    const fromUtcPlus9 = utcDay(Date.parse('2026-12-23T09:00:00+09:00'))

    expect(fromUtcMinus5).toBe(day)
    expect(fromUtcPlus9).toBe(day)
    expect(puzzleFor(fromUtcMinus5)).toEqual(puzzleFor(day))
    expect(puzzleFor(fromUtcPlus9)).toEqual(puzzleFor(day))
    expect(puzzleFor(day, 0)).toEqual(puzzleFor(day))
  })

  it('draws every roster entry once per cycle and reshuffles subsequent cycles', () => {
    const baseCycle = Math.floor(utcDay(Date.UTC(2026, 11, 23)) / count)
    const first = Array.from({ length: count }, (_, slot) => puzzleFor(baseCycle * count + slot).name)
    const second = Array.from({ length: count }, (_, slot) => puzzleFor((baseCycle + 1) * count + slot).name)
    const legacy = Array.from({ length: count }, (_, slot) => legacyPuzzleFor(baseCycle * count + slot).name)

    expect(new Set(first).size).toBe(count)
    expect(new Set(second).size).toBe(count)
    expect(second).not.toEqual(first)
    expect(first).not.toEqual(legacy)
  })

  it('never repeats across cycle boundaries including epoch and negative days', () => {
    for (let cycle = -5; cycle < 1500; cycle++) {
      const lastOfPrev = puzzleFor(cycle * count - 1).name
      const firstOfNext = puzzleFor(cycle * count).name
      expect(firstOfNext).not.toBe(lastOfPrev)
    }
  })

  it('preserves legacyPuzzleFor as old sequential roster order modulo count', () => {
    const day = utcDay(Date.UTC(2026, 11, 23))
    expect(legacyPuzzleFor(day).name).toBe(puzzleNames[day % count])
    expect(legacyPuzzleFor(day + count)).toEqual(legacyPuzzleFor(day))
    expect(legacyPuzzleFor(-1).name).toBe(puzzleNames[count - 1])
  })

  it('gives a stable shuffled practice cycle covering all species without leaking tomorrow first', () => {
    const baseCycle = Math.floor(utcDay(Date.UTC(2026, 11, 23)) / count)
    const days = [
      utcDay(Date.UTC(2026, 11, 23)),
      baseCycle * count - 1, // cycle boundary
      baseCycle * count,
    ]

    for (const day of days) {
      const fromZero = Array.from({ length: count }, (_, i) => puzzleFor(day, i).name)
      const fromOne = Array.from({ length: count }, (_, i) => puzzleFor(day, i + 1).name)

      expect(fromZero[0]).toBe(puzzleFor(day).name)
      expect(new Set(fromZero).size).toBe(count)
      expect(new Set(fromOne).size).toBe(count)
      expect(fromOne[count - 1]).toBe(puzzleFor(day).name)
      expect(puzzleFor(day, 1)).toEqual(puzzleFor(day, 1))
      expect(puzzleFor(day, 1).name).not.toBe(puzzleFor(day + 1).name)
    }

    const firstDayPractice = Array.from({ length: count }, (_, i) => puzzleFor(days[0], i).name)
    const nextDayPractice = Array.from({ length: count }, (_, i) => puzzleFor(days[0] + 1, i).name)
    expect(nextDayPractice).not.toEqual(firstDayPractice)
  })
})
